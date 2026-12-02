import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { planCoopCore } from "@/lib/coop-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Plan an earned family reward (v0.830): { proposalId, date "YYYY-MM-DD",
 *  time "HH:MM" | null, addToCalendar }. Parents only. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;
  if (!(me.role === "ADMIN" || me.kind === "PARENT")) {
    return apiError("forbidden", "Only parents and admins can do that.");
  }
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return apiError("validation", "Expected a JSON body."); }
  const proposalId = typeof body.proposalId === "string" ? body.proposalId : "";
  const date = typeof body.date === "string" ? body.date : "";
  const time = typeof body.time === "string" && body.time ? body.time : null;
  if (!proposalId) return apiError("validation", "proposalId is required.");
  const r = await planCoopCore({ proposalId, date, time, addToCalendar: body.addToCalendar === true });
  if (r.error) return apiError("validation", r.error);
  return apiOk({ status: "ok" });
}
