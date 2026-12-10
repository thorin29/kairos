import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { answerMaxTest } from "@/lib/workouts/program-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The max test's results (v0.868). Body: { programId?, use: { poolExerciseId:
 * bool } } — true makes that lift's training max 90% of its best single,
 * false keeps it. Ends the max-test week.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as { programId?: unknown; use?: unknown } | null;
  if (!b || !b.use || typeof b.use !== "object") return apiError("validation", "Expected { use: { id: bool } }.");
  const use: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(b.use as Record<string, unknown>)) use[k] = v === true;
  const ok = await answerMaxTest(authed.device.person.id, typeof b.programId === "string" ? b.programId : null, use);
  if (!ok) return apiError("not_found", "No max test to answer.");
  return apiOk({ status: "ok" });
}
