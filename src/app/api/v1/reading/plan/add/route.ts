import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { addReadingsCore, familyPlanFor, paceFrom, personalPlanOf } from "@/lib/bible/plan-edit-core";
import { passageSize } from "@/lib/bible/plan-edit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Add readings to the family plan (a parent) or this person's plan: as
 *  additional readings on the same days, or inserted into the plan (moving the
 *  rest later). `preview: true` returns the new days without saving. Since
 *  v0.816, `passages` + `pace` (+ `byVerses`) place them at a pace; the old
 *  `readings` (one per day) still works. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("validation", "Expected a JSON body.");
  }
  const mine = body.scope === "mine";
  if (!mine && authed.device.person.role !== "ADMIN") {
    return apiError("forbidden", "Only a parent can change the family plan.");
  }
  const startISO = typeof body.startISO === "string" ? body.startISO : "";
  const plan = mine ? await personalPlanOf(authed.device.person.id) : await familyPlanFor(startISO || null);
  if (!plan) return apiError("validation", "There's no plan to add to.");

  const readings = Array.isArray(body.readings)
    ? body.readings.filter((r): r is string => typeof r === "string")
    : [];
  // "add": additional readings on the same days; "push" (and the old "mix"):
  // inserted into the plan.
  const mode = body.mode === "add" ? "add" : "push";
  // v0.816: passages at a pace (2 a day, 1 on Sunday; or finish by a date),
  // optionally evened out by verses.
  const passages = Array.isArray(body.passages) ? body.passages.filter((r): r is string => typeof r === "string").slice(0, 400) : [];
  const pace = paceFrom(body.pace);
  if (body.pace !== undefined && !pace) return apiError("validation", "Pick a pace.");
  const paced = pace ? { passages, pace, byVerses: body.byVerses === true } : undefined;
  const res = await addReadingsCore(plan, { readings, startISO, mode, paced, preview: body.preview === true });
  if (res.error) return apiError("validation", res.error);
  return apiOk({
    planName: plan.name,
    oldEndISO: res.oldEndISO,
    endISO: res.endISO,
    rows: res.days.filter((d) => d.iso >= startISO).slice(0, 60),
    // v0.816: each added day's reading and its verses, for the review.
    added: (res.dated ?? []).slice(0, 400),
    // The plan's weekdays (a pace's starting days) and the pick's size.
    planWeekdays: res.planWeekdays,
    ...passageSize(passages),
  });
}
