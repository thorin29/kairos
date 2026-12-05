import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { proposeBuild } from "@/lib/workouts/build-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Build my plan (v0.846). POST { goals, goalie, days, minutes, sports,
 *  counts?, program? } → { program, programChoices, parts, leftOut, week,
 *  restDays }. Writes nothing. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = await req.json().catch(() => null);
  if (!b) return apiError("validation", "Expected a JSON body.");
  return apiOk(await proposeBuild(b));
}
