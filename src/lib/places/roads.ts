import "server-only";
import { prisma } from "@/lib/prisma";
import { metres } from "@/lib/places/geo";
import type { DayPoint } from "@/lib/places/day";
import { bump, canCall } from "@/lib/places/usage";
import { decodePolyline, drivePieces, routeLooksRight, snapLooksRight, type DrivePiece } from "@/lib/places/route-check";

/**
 * Finished drives drawn along roads (rebuilt 0.884.0). A drive is split into
 * pieces (route-check.ts drivePieces): stretches of close reports are snapped
 * with the Roads API (interpolated, so curves between reports follow the
 * road), and gaps between far-apart reports are routed with the Routes API
 * through those reports. Each piece is checked against what was recorded on
 * its own; a piece that doesn't fit is drawn as recorded and the rest keep
 * their roads. Asked once per drive and cached 30 days. A drive still under
 * way is drawn from the raw points.
 *
 * Replaces (0.879.x): a whole-drive choice between snapping and coarse
 * routing (waypoints 1 km apart, then a finer retry), and a whole-drive
 * pass/fail on the snap.
 */

const KEEP_MS = 30 * 24 * 60 * 60_000;
const TIMEOUT_MS = 8_000;
/** At most this many Google calls for one drive; past it, pieces are drawn as recorded. */
const MAX_CALLS = 12;

export type TrackPath = { path: [number, number][]; snapped: boolean };

const asPath = (pts: DayPoint[]): [number, number][] => pts.map((p) => [p.lat, p.lng]);
const raw = (pts: DayPoint[]): TrackPath => ({ path: asPath(pts), snapped: false });

type SnapResponse = {
  snappedPoints?: { location?: { latitude?: number; longitude?: number }; originalIndex?: number }[];
};

/** null = couldn't ask (failure): the drive isn't cached and is asked again. */
async function snapPiece(key: string, pts: DayPoint[]): Promise<[number, number][] | false | null> {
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
      if (s.originalIndex != null && pts[s.originalIndex]) offsets.push(metres(pts[s.originalIndex], { lat, lng }));
    }
    // Off-road or in a car park, Google drags points onto the nearest road:
    // then the reports are the truth.
    return out.length >= 2 && snapLooksRight(offsets) ? out : false;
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

/** One Compute Routes call through the piece's reports (origin, ≤10 pass-through
 *  stops, destination; traffic-unaware keeps it in the Essentials tier). */
async function routePiece(key: string, pts: DayPoint[]): Promise<[number, number][] | false | null> {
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
    const got = enc ? decodePolyline(enc) : [];
    const secs = (pts[pts.length - 1].at.getTime() - pts[0].at.getTime()) / 1000;
    // No road there, a wrong-turn guess or too long for the time: as recorded.
    return got.length >= 2 && routeLooksRight(pts, got, secs) ? got : false;
  } catch (e) {
    console.warn(`[places] computeRoutes error: ${(e as Error).name}`);
    return null;
  }
}

/** The whole drive, piece by piece. null = a call couldn't be made (limit,
 *  failure): drawn raw now and asked again next time. */
async function pieceByPiece(key: string, pieces: DrivePiece<DayPoint>[]): Promise<TrackPath | null> {
  const path: [number, number][] = [];
  let anyRoad = false;
  let calls = 0;
  for (const piece of pieces) {
    let part: [number, number][] | false | null = false;
    if (calls < MAX_CALLS) {
      const api = piece.kind === "snap" ? "roads" : "routes";
      if (!(await canCall(api))) return null; // over today's limit: tomorrow
      await bump(api);
      calls++;
      part = piece.kind === "snap" ? await snapPiece(key, piece.pts) : await routePiece(key, piece.pts);
      if (part === null) return null;
    }
    if (part) anyRoad = true;
    const drawn = part || asPath(piece.pts);
    path.push(...(path.length > 0 ? drawn.slice(1) : drawn));
  }
  return { path, snapped: anyRoad };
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

export async function snappedDrive(key: string | null, userId: string, pts: DayPoint[]): Promise<TrackPath> {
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
  // few seconds in a neighbourhood) pull the road answer off (0.879.5): left
  // out of the question, the ends kept.
  const result = await pieceByPiece(key, drivePieces(sharpFixes(pts)));
  if (!result || result.path.length < 2) return raw(pts);
  await prisma.snappedPath.upsert({
    where: { userId_startAt_endAt: { userId, startAt, endAt } },
    create: { userId, startAt, endAt, path: result.path, snapped: result.snapped },
    update: { path: result.path, snapped: result.snapped, fetchedAt: new Date(now) },
  });
  return result;
}
