import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { sharingChanged } from "@/lib/places/safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Share my location turned on or off on this phone (v0.824): { on, reason?:
 * "off" | "permission" }. Off on a child's phone tells the parents at once.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as { on?: unknown; reason?: unknown } | null;
  if (!b || typeof b.on !== "boolean") return apiError("validation", "on is required.");
  const reason = b.reason === "permission" ? "permission" : "off";
  await sharingChanged(authed.device.person.id, b.on, reason);
  return apiOk({ ok: true });
}
