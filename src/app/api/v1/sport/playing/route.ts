import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { setPlaying } from "@/lib/sport/playing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * "I'm playing" / "Not playing" on one game from a sport calendar (0.920.0):
 * `{ eventId, dateISO, playing, userId? }`. Your own, or anyone's for a parent.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;
  let body: Record<string, unknown>;
  try {
    body = ((await req.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return apiError("validation", "Expected a JSON body.");
  }
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const dateISO = typeof body.dateISO === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dateISO) ? body.dateISO : "";
  if (!eventId || !dateISO || typeof body.playing !== "boolean") return apiError("validation", "eventId, dateISO and playing are required.");
  const userId = typeof body.userId === "string" && body.userId ? body.userId : me.id;
  if (userId !== me.id && !(me.kind === "PARENT" || me.role === "ADMIN")) return apiError("forbidden", "Only for yourself.");
  const r = await setPlaying(eventId, userId, dateISO, body.playing);
  if (r.error) return apiError("validation", r.error);
  revalidatePath("/", "layout");
  return apiOk({ status: "ok" });
}
