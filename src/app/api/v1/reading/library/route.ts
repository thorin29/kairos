import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { layoutPlan, lengthOf, libraryPlan, libraryPlans, perDayOf } from "@/lib/bible/plan-library";
import { startLibraryPlan } from "@/lib/bible/plan-library-start";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The plan library (0.887.0): { plans: [{ key, name, blurb, kind, fit,
 *  length, perDay }], canFamily }. `fit` is "both" (extend or stay),
 *  "weekly" or "monthly" (stay only). */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk({
    plans: libraryPlans().map((t) => ({
      key: t.key,
      name: t.name,
      blurb: t.blurb,
      kind: t.kind,
      fit: t.fit,
      length: lengthOf(t),
      perDay: perDayOf(t),
    })),
    canFamily: authed.device.person.role === "ADMIN",
  });
}

/** Start one: { key, scope: "mine"|"family", startISO, weekdays: [0..6],
 *  fit: "extend"|"stay", preview? }. Preview answers { endISO, perDay,
 *  days } and saves nothing. Family (a parent) becomes a draft to publish;
 *  mine becomes this person's plan from the start date. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("validation", "Expected a JSON body.");
  }
  const mine = body.scope !== "family";
  if (!mine && authed.device.person.role !== "ADMIN") return apiError("forbidden", "Only a parent can start a family plan.");
  const input = {
    key: typeof body.key === "string" ? body.key : "",
    startISO: typeof body.startISO === "string" ? body.startISO : "",
    weekdays: Array.isArray(body.weekdays) ? body.weekdays.filter((d): d is number => typeof d === "number" && d >= 0 && d <= 6) : [],
    fit: body.fit === "stay" ? ("stay" as const) : ("extend" as const),
  };
  const t = libraryPlan(input.key);
  if (!t) return apiError("validation", "That plan isn't in the library.");
  if (body.preview === true) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startISO)) return apiError("validation", "Pick a start date.");
    const extend = layoutPlan(t, input.startISO, input.weekdays, "extend");
    const stay = layoutPlan(t, input.startISO, input.weekdays, "stay");
    const asWritten = layoutPlan(t, input.startISO, [0, 1, 2, 3, 4, 5, 6], "extend");
    return apiOk({
      asWritten: { endISO: asWritten.endISO, perDay: asWritten.perDay },
      extend: { endISO: extend.endISO, perDay: extend.perDay },
      stay: { endISO: stay.endISO, perDay: stay.perDay },
    });
  }
  const r = await startLibraryPlan(mine ? authed.device.person.id : null, input);
  if (r.error) return apiError("validation", r.error);
  return apiOk({ endISO: r.endISO });
}
