import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requirePlacesViewer } from "@/lib/places/embed-session";
import { endSos, extendSos, maySteer, soundAlarm } from "@/lib/places/sos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The SOS card on Family map in the app's WebView (v0.825): { op: "extend",
 * userId, mode: "hour" | "found" } | { op: "found", userId } | { op:
 * "alarm", userId, effects, stop? }. Parents (and admins) only, or yourself.
 */
export async function POST(req: NextRequest) {
  const viewer = await requirePlacesViewer(req);
  if ("response" in viewer) return viewer.response;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const target = typeof b.userId === "string" ? b.userId : "";
  if (!target) return apiError("validation", "userId is required.");
  if (!(await maySteer(viewer.userId, target))) return apiError("forbidden", "Only a parent can do that.");
  if (b.op === "extend") return apiOk({ error: null, ...(await extendSos(target, b.mode === "found" ? "found" : "hour")) });
  if (b.op === "found") {
    await endSos(target, viewer.userId);
    return apiOk({ error: null });
  }
  if (b.op === "alarm") {
    const effects = Array.isArray(b.effects) ? b.effects.filter((e): e is string => typeof e === "string") : [];
    await soundAlarm(target, effects, b.stop === true);
    return apiOk({ error: null });
  }
  return apiError("validation", "Unknown op.");
}
