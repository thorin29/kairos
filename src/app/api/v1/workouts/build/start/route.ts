import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { startBuiltPlan } from "@/lib/workouts/build-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Build my plan (v0.846). POST the same body as /propose: writes rest days
 *  and each part on its days. Start the program first (programs/start with
 *  the proposal's program days); this only adds. `rebuild: true` (v0.851):
 *  saves the plan, clears everything but the program's days and warm-ups
 *  (ending a running program when none was picked), then adds. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = await req.json().catch(() => null);
  if (!b) return apiError("validation", "Expected a JSON body.");
  const r = await startBuiltPlan(authed.device.person.id, b, { rebuild: (b as Record<string, unknown>).rebuild === true });
  return r.ok ? apiOk({ status: "ok" }) : apiError("validation", r.error);
}
