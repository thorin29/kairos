import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { buildSetup } from "@/lib/workouts/build-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Build my plan (v0.846). GET → { sports: [7 counts, Sunday first],
 *  sportLine: "Hockey on Tue, Sat" | null } from the calendar. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await buildSetup(authed.device.person.id));
}
