import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { fenceZones } from "@/lib/places/zones";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The zones placed in Kairos, for Share my location (v0.820): the phone rests
 * its GPS inside a zone that isn't tracked inside, and wakes when it leaves
 * (its Wi-Fi drops, or steps and a fix outside the circle). Signed-in person
 * must be on Family map. → { zones: [{ name, lat, lng, radiusM, wifi, trackInside }] }
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const tracked = await prisma.placesPerson.findFirst({ where: { userId: authed.device.person.id }, select: { userId: true } });
  if (!tracked) return apiError("forbidden", "You're not on Family map.");
  const zones = await fenceZones();
  return apiOk({ zones });
}
