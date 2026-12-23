import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { loadTracker, logReading } from "@/lib/bible/tracker-core";
import { todayISO } from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** "Log a reading" (0.886.0): { passage, date, clientId } this person read outside any
 *  plan. Counts toward their times read and totals; never moves a plan.
 *  Answers with their tracker. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("validation", "Expected a JSON body.");
  }
  const passage = typeof body.passage === "string" ? body.passage : "";
  const date = typeof body.date === "string" ? body.date : todayISO();
  if (date > todayISO()) return apiError("validation", "That day hasn't happened yet.");
  const me = authed.device.person.id;
  const r = await logReading(me, passage, date, typeof body.clientId === "string" ? body.clientId : undefined);
  if (r.error) return apiError("validation", r.error);
  return apiOk(await loadTracker(me, todayISO()));
}
