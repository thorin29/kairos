import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { hittSession, saveHitt } from "@/lib/workouts/hitt-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A USMC HITT session (v0.902). GET ?date=&plannedWorkoutId= returns
 * { session } (hitt-run.ts HittSession: the card for the household's gear,
 * the state, last time's lift sets, the gear) or 404.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const date = req.nextUrl.searchParams.get("date") ?? "";
  const id = req.nextUrl.searchParams.get("plannedWorkoutId") ?? "";
  if (!ISO.test(date) || !id) return apiError("validation", "date (YYYY-MM-DD) and plannedWorkoutId are required.");
  const session = await hittSession(authed.device.person.id, date, id);
  if (!session) return apiError("not_found", "No HITT session for that day.");
  return apiOk({ session });
}

/**
 * Save it as it goes. Body: { date, plannedWorkoutId, state: { ticks: [i],
 * lifts: { name: [{ weight, reps }] }, rounds: { "i": n } }, finish? } —
 * finish logs it as a HIIT session with the lifts' sets. Returns { session }.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const date = typeof b?.date === "string" && ISO.test(b.date) ? b.date : null;
  const id = typeof b?.plannedWorkoutId === "string" ? b.plannedWorkoutId : null;
  if (!date || !id) return apiError("validation", "date (YYYY-MM-DD) and plannedWorkoutId are required.");
  const session = await saveHitt(authed.device.person.id, date, id, b?.state, b?.finish === true);
  if (!session) return apiError("not_found", "No HITT session for that day.");
  return apiOk({ session });
}
