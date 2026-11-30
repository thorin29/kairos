import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { maySteer, soundAlarm } from "@/lib/places/sos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Set off the alarm on someone's phone to find it (v0.825): { userId,
 * effects: ["siren","strobe","flash","vibrate"], stop? }. Parents (and admins)
 * for anyone; anyone for their own phone.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = ((await req.json().catch(() => null)) ?? {}) as { userId?: unknown; effects?: unknown; stop?: unknown };
  const target = typeof b.userId === "string" ? b.userId : "";
  if (!target) return apiError("validation", "userId is required.");
  if (!(await maySteer(authed.device.person.id, target))) return apiError("forbidden", "Only a parent can do that.");
  const effects = Array.isArray(b.effects) ? b.effects.filter((e): e is string => typeof e === "string") : [];
  await soundAlarm(target, effects, b.stop === true);
  return apiOk({ ok: true });
}
