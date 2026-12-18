import "server-only";
import { prisma } from "@/lib/prisma";
import { metres } from "@/lib/places/geo";
import type { FenceZone } from "@/lib/places/zone-fence";

/**
 * Where each Home Assistant zone really is, learned from the points phones
 * report while inside it: the median position over the last 60 days. People
 * in a zone are drawn there, so a family at home stacks into one marker
 * instead of scattering with GPS wobble. Worked out at most hourly.
 */

const WINDOW_DAYS = 60;
const MIN_POINTS = 5;
const REFRESH_MS = 60 * 60_000;

/** radiusM: a zone placed in Admin has its own size (0.879.3). */
export type ZoneCenter = { lat: number; lng: number; radiusM?: number };

let cache: { at: number; centers: Map<string, ZoneCenter> } | null = null;

export async function zoneCenters(): Promise<Map<string, ZoneCenter>> {
  const now = Date.now();
  if (cache && now - cache.at < REFRESH_MS) return cache.centers;
  const since = new Date(now - WINDOW_DAYS * 24 * 60 * 60_000);
  const rows = (await prisma.$queryRaw`
    SELECT "zone",
           percentile_cont(0.5) WITHIN GROUP (ORDER BY "lat") AS lat,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY "lng") AS lng,
           count(*)::int AS n
    FROM "LocationPoint"
    WHERE "zone" IS NOT NULL AND "at" >= ${since}
      AND ("accuracyM" IS NULL OR "accuracyM" <= 100)
    GROUP BY "zone"`) as { zone: string; lat: number; lng: number; n: number }[];
  const centers = new Map<string, ZoneCenter>();
  for (const r of rows) {
    if (r.n >= MIN_POINTS) centers.set(r.zone, { lat: Number(r.lat), lng: Number(r.lng) });
  }
  // A zone placed in Admin (v0.819) is where it says.
  for (const z of await fenceZones()) centers.set(z.name, { lat: z.lat, lng: z.lng, radiusM: z.radiusM });
  cache = { at: now, centers };
  return centers;
}

let fenceCache: { at: number; zones: (FenceZone & { trackInside: boolean })[] } | null = null;

/** Zones placed in Admin → Family map → Zones (v0.819), cached a minute. */
export async function fenceZones(): Promise<(FenceZone & { trackInside: boolean })[]> {
  const now = Date.now();
  if (fenceCache && now - fenceCache.at < 60_000) return fenceCache.zones;
  const rows = (await prisma.placesZone.findMany({
    where: { lat: { not: null }, lng: { not: null }, radiusM: { not: null } },
    select: { name: true, lat: true, lng: true, radiusM: true, wifi: true, trackInside: true },
  })) as { name: string; lat: number; lng: number; radiusM: number; wifi: string | null; trackInside: boolean }[];
  fenceCache = {
    at: now,
    zones: rows.map((r) => ({ name: r.name, lat: r.lat, lng: r.lng, radiusM: r.radiusM, wifi: r.wifi, trackInside: r.trackInside })),
  };
  return fenceCache.zones;
}

/** After a zone is saved or deleted. */
export function bustZones(): void {
  fenceCache = null;
  cache = null;
}

/** How recent an app point must be for the app to count as the person's
 *  source (v0.819): Home Assistant's points are then kept but not acted on. */
export const APP_SOURCE_MS = 15 * 60_000;


/** How close a stop's middle must be to a zone's centre to count as in it
 *  when the phone didn't say so (v0.813.2). */
export const ZONE_NEAR_M = 50;

/**
 * The zone a stop is in when its points carried none (v0.813.2): Home
 * Assistant can be slow to report a zone, so a stop a few metres from the
 * house was an unnamed spot. Null when no zone's centre is that close.
 */
export function zoneNear(centers: Map<string, ZoneCenter>, p: ZoneCenter): string | null {
  let best: { zone: string; d: number } | null = null;
  for (const [zone, c] of centers) {
    const d = metres(p, c);
    // Within the zone's own size when it has one (0.879.3): a stop across the
    // street, inside a Home made bigger, was an unnamed spot because only
    // 50 m from the middle counted when the phone hadn't said "Home".
    const reach = Math.max(ZONE_NEAR_M, c.radiusM ?? 0);
    if (d <= reach && (!best || d < best.d)) best = { zone, d };
  }
  return best?.zone ?? null;
}

/** Zone names seen in the last 60 days (0.878.0): one read an hour, shared by
 *  notification settings, the zones editor and Family map settings, instead
 *  of reading two months of location points on every call. */
let recentZonesCache: { at: number; names: string[] } | null = null;
const RECENT_ZONES_MS = 60 * 60_000;

export async function recentZones(): Promise<string[]> {
  const now = Date.now();
  if (recentZonesCache && now - recentZonesCache.at < RECENT_ZONES_MS) return recentZonesCache.names;
  const rows = (await prisma.locationPoint.findMany({
    where: { zone: { not: null }, at: { gte: new Date(now - 60 * 24 * 60 * 60_000) } },
    distinct: ["zone"],
    select: { zone: true },
  })) as { zone: string | null }[];
  const names = rows.flatMap((r) => (r.zone ? [r.zone] : []));
  recentZonesCache = { at: now, names };
  return names;
}
