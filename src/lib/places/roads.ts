import "server-only";
import { prisma } from "@/lib/prisma";
import { metres } from "@/lib/places/geo";
import { snapLooksRight, type DayPoint } from "@/lib/places/day";
import { bump, canCall } from "@/lib/places/usage";
import { MAX_INTERMEDIATES, decodePolyline, isSparse, routeLooksRight, waypointRuns } from "@/lib/places/route-check";

/**
 * Finished drives drawn along roads. Drives with frequent reports are snapped
 * with the Roads API (snapToRoads with interpolation, so curves between
 * reports follow the road). Drives with long gaps between reports, where
 * snapping would cut corners, are routed with the Routes API through the
 * reports as waypoints. Either answer must fit the recorded points or the raw
 * points are drawn (off-road, a bad guess). Asked once per drive and cached 30
 * days. A drive still under way is drawn from the raw points.
 */

const MAX_PER_CALL = 100;
const KEEP_MS = 30 * 24 * 60 * 60_000;
const TIMEOUT_MS = 8_000;

export type TrackPath = { path: [number, number][]; snapped: boolean };

const raw = (pts: DayPoint[]): TrackPath => ({ path: pts.map((p) => [p.lat, p.lng]), snapped: false });

type SnapResponse = {
  snappedPoints?: { location?: { latitude?: number; longitude?: number }; originalIndex?: number }[];
};

async function snapChunk(
  key: string,
  pts: DayPoint[],
): Promise<{ path: [number, number][]; offsets: number[] } | null> {
  const path = pts.map((p) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`).join("|");
  try {
    const res = await fetch(
      `https://roads.googleapis.com/v1/snapToRoads?interpolate=true&path=${encodeURIComponent(path)}&key=${encodeURIComponent(key)}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" },
    );
    if (!res.ok) {
      console.warn(`[places] snapToRoads failed: HTTP ${res.status}`);
      return null;
    }
    const data = (await res.json()) as SnapResponse;
    const out: [number, number][] = [];
    const offsets: number[] = [];
    for (const s of data.snappedPoints ?? []) {
      const lat = s.location?.latitude;
      const lng = s.location?.longitude;
      if (lat == null || lng == null) continue;
      out.push([lat, lng]);
      if (s.originalIndex != null && pts[s.originalIndex]) {
        offsets.push(metres(pts[s.originalIndex], { lat, lng }));
      }
    }
    return { path: out, offsets };
  } catch (e) {
    console.warn(`[places] snapToRoads error: ${(e as Error).name}`);
    return null;
  }
}

type RoutesResponse = { routes?: { polyline?: { encodedPolyline?: string } }[] };

function waypoint(p: DayPoint) {
  const location: { latLng: { latitude: number; longitude: number }; heading?: number } = {
    latLng: { latitude: p.lat, longitude: p.lng },
  };
  if (p.courseDeg != null && p.speed != null && p.speed >= 3) location.heading = Math.round(p.courseDeg) % 360;
  return { location };
}

/** One Compute Routes call: origin, ≤10 pass-through stops, destination.
 *  Traffic-unaware and ≤10 intermediates keeps it in the Essentials tier. */
async function routeRun(key: string, pts: DayPoint[]): Promise<[number, number][] | null> {
  try {
    const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "routes.polyline.encodedPolyline",
      },
      body: JSON.stringify({
        origin: waypoint(pts[0]),
        destination: waypoint(pts[pts.length - 1]),
        intermediates: pts.slice(1, -1).map((p) => ({ ...waypoint(p), via: true })),
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_UNAWARE",
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[places] computeRoutes failed: HTTP ${res.status}`);
      return null;
    }
    const enc = ((await res.json()) as RoutesResponse).routes?.[0]?.polyline?.encodedPolyline;
    // No route at all (nowhere near a road): an answer, just not a usable one.
    return enc ? decodePolyline(enc) : [];
  } catch (e) {
    console.warn(`[places] computeRoutes error: ${(e as Error).name}`);
    return null;
  }
}

/** Waypoints this far apart when a stretch is asked again (0.879.5). */
const FINER_SPACING_M = 150;

/** One stretch routed through its points FINER_SPACING_M apart, in calls of
 *  at most 10 intermediates. null = couldn't ask; [] = no road. */
async function finerRoute(key: string, stretch: DayPoint[]): Promise<[number, number][] | null> {
  const kept = [0];
  for (let i = 1; i < stretch.length - 1; i++) {
    if (metres(stretch[kept[kept.length - 1]], stretch[i]) >= FINER_SPACING_M) kept.push(i);
  }
  kept.push(stretch.length - 1);
  const out: [number, number][] = [];
  for (let s = 0; s < kept.length - 1; s += MAX_INTERMEDIATES + 1) {
    const idx = kept.slice(s, s + MAX_INTERMEDIATES + 2);
    if (!(await canCall("routes"))) return null;
    await bump("routes");
    const got = await routeRun(
      key,
      idx.map((i) => stretch[i]),
    );
    if (got == null) return null;
    if (got.length < 2) return [];
    out.push(...(out.length > 0 ? got.slice(1) : got));
  }
  return out;
}

/** Sparse drive via Routes. null = couldn't ask (limit, failure): don't cache. */
async function routedDrive(key: string, pts: DayPoint[]): Promise<TrackPath | null> {
  const runs = waypointRuns(pts);
  const path: [number, number][] = [];
  let anyRoad = false;
  for (const run of runs) {
    if (!(await canCall("routes"))) return null;
    await bump("routes");
    const got = await routeRun(
      key,
      run.map((i) => pts[i]),
    );
    if (got == null) return null;
    // Each stretch is checked on its own: one off-road or badly guessed
    // stretch is drawn as recorded without losing the roads either side.
    const stretch = pts.slice(run[0], run[run.length - 1] + 1);
    const secs = (stretch[stretch.length - 1].at.getTime() - stretch[0].at.getTime()) / 1000;
    let ok = got.length >= 2 && routeLooksRight(stretch, got, secs);
    let part: [number, number][] = ok ? got : stretch.map((p) => [p.lat, p.lng]);
    // A stretch that didn't fit (0.879.5), usually the neighbourhood at either
    // end, where waypoints a kilometre apart let the route take another
    // street: asked again through its own points, closer together, before
    // it's drawn as straight lines through houses.
    if (!ok && stretch.length >= 3) {
      const finer = await finerRoute(key, stretch);
      if (finer === null) return null;
      if (finer.length >= 2 && routeLooksRight(stretch, finer, secs)) {
        ok = true;
        part = finer;
      }
    }
    if (ok) anyRoad = true;
    path.push(...(path.length > 0 ? part.slice(1) : part));
  }
  return anyRoad && path.length >= 2 ? { path, snapped: true } : raw(pts);
}

async function roadSnapped(key: string, pts: DayPoint[]): Promise<TrackPath | null> {
  const chunks: DayPoint[][] = [];
  for (let i = 0; i < pts.length - 1; i += MAX_PER_CALL - 1) chunks.push(pts.slice(i, i + MAX_PER_CALL));

  const path: [number, number][] = [];
  const offsets: number[] = [];
  for (const chunk of chunks) {
    if (!(await canCall("roads"))) return null; // over today's limit: try again tomorrow
    await bump("roads");
    const got = await snapChunk(key, chunk);
    if (!got) return null; // failed: not cached, tried again next time
    path.push(...(path.length > 0 ? got.path.slice(1) : got.path));
    offsets.push(...got.offsets);
  }
  return snapLooksRight(offsets) && path.length >= 2 ? { path, snapped: true } : raw(pts);
}

/** Fixes worse than this are left out of a drive's road question when the
 *  drive has sharper ones around them (0.879.5). */
export const FUZZY_FIX_M = 25;

export function sharpFixes(pts: DayPoint[]): DayPoint[] {
  if (pts.length <= 2) return pts;
  const mid = pts.slice(1, -1).filter((p) => p.accuracyM == null || p.accuracyM <= FUZZY_FIX_M);
  return mid.length >= 1 ? [pts[0], ...mid, pts[pts.length - 1]] : pts;
}

let lastPurge = 0;

export async function snappedDrive(
  key: string | null,
  userId: string,
  pts: DayPoint[],
): Promise<TrackPath> {
  if (pts.length < 2) return raw(pts);
  const startAt = pts[0].at;
  const endAt = pts[pts.length - 1].at;
  const now = Date.now();

  if (now - lastPurge > 60 * 60_000) {
    lastPurge = now;
    await prisma.snappedPath.deleteMany({ where: { fetchedAt: { lt: new Date(now - KEEP_MS) } } });
  }

  const cached = (await prisma.snappedPath.findUnique({
    where: { userId_startAt_endAt: { userId, startAt, endAt } },
    select: { path: true, snapped: true, fetchedAt: true },
  })) as { path: unknown; snapped: boolean; fetchedAt: Date } | null;
  if (cached && now - cached.fetchedAt.getTime() < KEEP_MS && Array.isArray(cached.path)) {
    return { path: cached.path as [number, number][], snapped: cached.snapped };
  }
  if (!key) return raw(pts);

  // Fuzzy fixes (a phone on Wi-Fi or cell location, jumping 50–75 m every
  // few seconds in a neighbourhood) pull the road answer off and fail the
  // fit (0.879.5): left out of the question, the ends kept.
  const clean = sharpFixes(pts);
  const result = isSparse(clean) ? await routedDrive(key, clean) : await roadSnapped(key, clean);
  if (!result) return raw(pts);
  await prisma.snappedPath.upsert({
    where: { userId_startAt_endAt: { userId, startAt, endAt } },
    create: { userId, startAt, endAt, path: result.path, snapped: result.snapped },
    update: { path: result.path, snapped: result.snapped, fetchedAt: new Date(now) },
  });
  return result;
}
