import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { todayISO, toDateColumn } from "@/lib/dates";
import { LEAVE_MARGIN_M } from "@/lib/places/zone-fence";

/**
 * A zone was placed, moved or resized (v0.832): fix the past to match.
 *
 * Every point carries the zone it was in when it arrived, by the zone as it
 * stood then. A zone that was in the wrong spot left the real place's stops
 * unnamed and put stops near the wrong spot in the zone. So:
 *
 *   - points marked in this zone that are clearly outside it now (its size
 *     plus the same margin the app uses to leave a zone) lose the zone;
 *   - points in no zone that fall inside it now, with a sharp enough fix,
 *     gain it;
 *
 * then each finished day that changed is written again as visits (a few
 * days every five minutes, by the visits timer). Visits moved by hand stay.
 * Points on the zone's Wi-Fi aren't known after the fact, so only where they
 * were counts.
 */
const ENTER_MAX_ACC_M = 150;

export async function retagZone(z: { name: string; lat: number; lng: number; radiusM: number }): Promise<{ points: number; days: number }> {
  // Flat-earth distance in metres: plenty for a zone a few hundred metres across.
  const kx = 111_320 * Math.cos((z.lat * Math.PI) / 180);
  const ky = 110_540;
  const dist = Prisma.sql`sqrt(power((lng - ${z.lng}) * ${kx}, 2) + power((lat - ${z.lat}) * ${ky}, 2))`;
  const dLat = (z.radiusM + 10) / ky;
  const dLng = (z.radiusM + 10) / kx;

  const left = (await prisma.$queryRaw`
    UPDATE "LocationPoint" SET zone = NULL
    WHERE zone = ${z.name}
      AND ${dist} > ${z.radiusM} + GREATEST(${LEAVE_MARGIN_M}, LEAST(COALESCE("accuracyM", 0), 100))
    RETURNING "userId", at`) as { userId: string; at: Date }[];
  const entered = (await prisma.$queryRaw`
    UPDATE "LocationPoint" SET zone = ${z.name}
    WHERE zone IS NULL
      AND lat BETWEEN ${z.lat - dLat} AND ${z.lat + dLat}
      AND lng BETWEEN ${z.lng - dLng} AND ${z.lng + dLng}
      AND ("accuracyM" IS NULL OR "accuracyM" <= ${ENTER_MAX_ACC_M})
      AND ${dist} <= ${z.radiusM}
    RETURNING "userId", at`) as { userId: string; at: Date }[];

  // The finished days that changed, written again by the visits timer.
  const today = todayISO();
  const days = new Map<string, { userId: string; day: string }>();
  for (const r of [...left, ...entered]) {
    const day = todayISO(r.at);
    if (day < today) days.set(`${r.userId}:${day}`, { userId: r.userId, day });
  }
  const byUser = new Map<string, Date[]>();
  for (const d of days.values()) byUser.set(d.userId, [...(byUser.get(d.userId) ?? []), toDateColumn(d.day)]);
  for (const [userId, list] of byUser) {
    await prisma.placeSnapshot.deleteMany({ where: { userId, day: { in: list } } });
  }
  return { points: left.length + entered.length, days: days.size };
}
