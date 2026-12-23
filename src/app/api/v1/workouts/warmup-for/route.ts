import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { setSportWarmupState } from "@/lib/workouts/warmup-run";
import { settleWorkoutTask } from "@/lib/workouts/mark";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A sport day's warm-up card (v0.671). Body: { date, state }: "done", "skip"
 *  or null. The whole answer each time, so safe to replay. A body with
 *  `forSport` (v0.662) is accepted and ignored: the planned Warm-up hasn't
 *  been handed to a sport since v0.744 (0.885.0 stopped saving it). */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const date = typeof b?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : null;
  if (!date) return apiError("validation", "date is required.");
  if (b && "state" in b) {
    const st = b.state === "done" || b.state === "skip" ? b.state : null;
    await setSportWarmupState(authed.device.person.id, date, st);
    await settleWorkoutTask(authed.device.person.id, date, { fromSkip: st !== "done" });
    return apiOk({ date, status: "saved" });
  }
  return apiOk({ date, status: "saved" });
}
