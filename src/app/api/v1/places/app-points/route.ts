import type { NextRequest } from "next/server";
import { checkDrives } from "@/lib/places/drives";
import { prisma } from "@/lib/prisma";
import { redoDaysFor } from "@/lib/places/visits";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { parseAppPoints } from "@/lib/places/app-points";
import { zoneFor } from "@/lib/places/zone-fence";
import { fenceZones } from "@/lib/places/zones";
import { checkPlaces } from "@/lib/places/notify";
import { checkSafety } from "@/lib/places/safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The Kairos app's everyday location sharing (v0.819): { points: [{ t, lat,
 * lng, acc?, speed?, course?, alt?, bat?, steps?, act?, wifi? }] }, sent in
 * batches (points that waited for signal are fine). Each is placed in a zone
 * from the zones set in Admin, stored for the signed-in person (who must be on
 * Family map) and the newest runs arrive/leave and safety checks. A resend
 * replaces. Returns { stored, zone } — the newest point's zone.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const userId = authed.device.person.id;
  const tracked = await prisma.placesPerson.findFirst({ where: { userId }, select: { userId: true } });
  if (!tracked) return apiError("forbidden", "You're not on Family map.");
  const points = parseAppPoints(await req.json().catch(() => null), Date.now());
  if (points.length === 0) return apiOk({ stored: 0, zone: null });

  const zones = await fenceZones();
  const before = (await prisma.locationPoint.findFirst({
    where: { userId, source: "app", at: { lt: points[0].at } },
    orderBy: { at: "desc" },
    select: { zone: true },
  })) as { zone: string | null } | null;
  let zone = before?.zone ?? null;
  let newest: (typeof points)[number] & { zone: string | null } = { ...points[0], zone };
  for (const p of points) {
    zone = zoneFor(p, zones, zone, p.wifi);
    const values = {
      lat: p.lat,
      lng: p.lng,
      accuracyM: p.accuracyM,
      speed: p.speed,
      courseDeg: p.courseDeg,
      altitudeM: p.altitudeM,
      battery: p.battery,
      zone,
      steps: p.steps,
      activity: p.activity,
      source: "app",
    };
    await prisma.locationPoint.upsert({
      where: { userId_at: { userId, at: p.at } },
      create: { userId, at: p.at, ...values },
      update: values,
    });
    newest = { ...p, zone };
  }

  // Sending again well after sharing was switched off: it's back on, even if
  // the phone's "on" never arrived (0.877.0).
  await prisma.placesPerson.updateMany({
    where: { userId, sharingOffAt: { lt: new Date(newest.at.getTime() - 10 * 60_000) } },
    data: { sharingOffAt: null },
  });
  // Late points for a day already saved: it's saved again (0.877.0).
  try {
    await redoDaysFor(userId, points.map((p) => p.at));
  } catch (e) {
    console.warn(`[places] redo days failed: ${(e as Error).message}`);
  }
  // Never fails the upload.
  try {
    await checkPlaces(userId, newest);
  } catch (e) {
    console.warn(`[places] notify check failed: ${(e as Error).message}`);
  }
  try {
    await checkSafety(userId, newest);
  } catch (e) {
    console.warn(`[places] safety check failed: ${(e as Error).message}`);
  }
  // Finished drives (v0.859).
  try {
    await checkDrives(userId);
  } catch (e) {
    console.warn(`[places] drive check failed: ${(e as Error).message}`);
  }
  return apiOk({ stored: points.length, zone: newest.zone });
}
