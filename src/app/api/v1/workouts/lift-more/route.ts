import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { addLiftMore } from "@/lib/workouts/extra-lifts-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Lift more (v0.903): add extra lifts to one day only. Body: { date, group,
 *  ids } — group CHEST, BACK, SHOULDERS, LEGS or ARMS; ids pool movement ids,
 *  in order. They show as a lifting entry ("More chest"), removable like any
 *  day extra; the same group again replaces its lifts. → { status, id }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const date = typeof b?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : null;
  if (!date) return apiError("validation", "date is required.");
  const r = await addLiftMore(authed.device.person.id, date, b?.group, b?.ids);
  if (!r.ok) return apiError("validation", r.error);
  return apiOk({ status: "ok", id: r.id });
}
