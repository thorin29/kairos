import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { buildSetup } from "@/lib/workouts/build-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Build my plan (v0.846). GET → { sports: [7 counts, Sunday first],
 *  sportLine: "Hockey on Tue, Sat" | null, current } from the calendar;
 *  current (v0.851): { program: { key, name, days } | null, days, counts,
 *  goalie } for rebuilding a running plan, or null with nothing planned. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await buildSetup(authed.device.person.id));
}
