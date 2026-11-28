import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { applyTrackFix, mayFixTrack, trackFixFor } from "@/lib/workouts/track-fix-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * A tracked walk with Start or Stop pressed late (v0.818). GET ?id= returns
 * { fix: { start: { fromISO, addMin, addM } | null, end: { toISO, cutMin,
 * cutM } | null } } — what Home Assistant's points suggest. POST { id,
 * start?: bool, end?: bool } takes it: the walk's start or end, minutes,
 * distance, route and cardio log change. The walker or a parent.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!(await mayFixTrack(authed.device.person.id, id))) return apiError("not_found", "That walk wasn't found.");
  const fix = await trackFixFor(id);
  return apiOk({
    fix: fix && (fix.start || fix.end) ? { start: fix.start ? { fromISO: fix.start.fromISO, addMin: fix.start.addMin, addM: fix.start.addM } : null, end: fix.end } : null,
  });
}

export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const body = ((await req.json().catch(() => null)) ?? {}) as { id?: unknown; start?: unknown; end?: unknown };
  const id = typeof body.id === "string" ? body.id : "";
  if (!(await mayFixTrack(authed.device.person.id, id))) return apiError("not_found", "That walk wasn't found.");
  const res = await applyTrackFix(id, { start: body.start === true, end: body.end === true });
  if (res.error) return apiError("validation", res.error);
  return apiOk({ status: "ok" });
}
