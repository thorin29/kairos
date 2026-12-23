/**
 * Pure helpers for drawing drives on roads: how a drive splits into pieces
 * to snap and pieces to route, and whether Google's answer for a piece is
 * believable for what was recorded. A piece whose answer strays from the
 * points (a trail, a wrong-turn guess) or is too long for the time taken is
 * drawn as recorded; the rest of the drive keeps its roads.
 */

import { metres } from "@/lib/places/geo";

type Pt = { lat: number; lng: number; accuracyM?: number | null };

/** Roads snapping interpolates well only between nearby reports: a step
 *  longer than this is a gap, crossed with a route instead. */
export const SPARSE_GAP_M = 400;
/** A stretch of close reports shorter than this is routed with the gap
 *  around it instead of snapped on its own (one call, not two). */
export const MIN_SNAP_POINTS = 5;
/** Roads takes up to 100 points a call. */
export const MAX_SNAP_POINTS = 100;
/** Routes takes origin + ≤10 intermediates + destination (Essentials tier). */
export const MAX_INTERMEDIATES = 10;
/** Every recorded point must sit this close to the route (or within its own accuracy, up to 400 m). */
export const ON_ROUTE_M = 150;
/** Faster than this on average over the route means it's not the road they took. */
const MAX_AVG_MPS = 40;

export function pathLength(path: [number, number][]): number {
  let d = 0;
  for (let i = 1; i < path.length; i++) {
    d += metres({ lat: path[i - 1][0], lng: path[i - 1][1] }, { lat: path[i][0], lng: path[i][1] });
  }
  return d;
}

/** One part of a drive (0.884.0): close reports to snap, or reports far
 *  apart to route through. Neighbouring pieces share their end point. */
export type DrivePiece<P> = { kind: "snap" | "route"; pts: P[] };

/**
 * A drive split where its reports are close (snapped to roads) and where
 * they're far apart (routed). Each piece is judged on its own, so a gap or a
 * bad stretch never decides the whole drive (0.884.0; before, one long gap
 * sent the whole drive to coarse routing, and one bad snap drew it all raw).
 */
export function drivePieces<P extends Pt>(pts: P[]): DrivePiece<P>[] {
  if (pts.length < 2) return [];
  // Each step: close (snap) or a gap (route).
  const steps = pts.slice(1).map((p, i) => (metres(pts[i], p) > SPARSE_GAP_M ? "route" : "snap") as "snap" | "route");
  // Runs of the same kind of step, as [from, to] point indexes.
  type Run = { kind: "snap" | "route"; from: number; to: number };
  let runs: Run[] = [];
  steps.forEach((k, i) => {
    const last = runs[runs.length - 1];
    if (last && last.kind === k) last.to = i + 1;
    else runs.push({ kind: k, from: i, to: i + 1 });
  });
  // A short stretch of close reports next to a gap rides along with the route.
  if (runs.some((r) => r.kind === "route")) {
    runs = runs.map((r) => (r.kind === "snap" && r.to - r.from + 1 < MIN_SNAP_POINTS ? { ...r, kind: "route" as const } : r));
    const merged: Run[] = [];
    for (const r of runs) {
      const last = merged[merged.length - 1];
      if (last && last.kind === r.kind) last.to = r.to;
      else merged.push({ ...r });
    }
    runs = merged;
  }
  // Calls: ≤100 points to snap, ≤12 to route, sharing their ends.
  const out: DrivePiece<P>[] = [];
  for (const r of runs) {
    const size = r.kind === "snap" ? MAX_SNAP_POINTS : MAX_INTERMEDIATES + 2;
    for (let s = r.from; s < r.to; s += size - 1) {
      out.push({ kind: r.kind, pts: pts.slice(s, Math.min(r.to, s + size - 1) + 1) });
    }
  }
  return out;
}

/** True when snapped points sit on the reports: most within 35 m, few past 60. */
export function snapLooksRight(offsetsM: number[]): boolean {
  if (offsetsM.length === 0) return false;
  const s = [...offsetsM].sort((a, b) => a - b);
  const median = s[Math.floor(s.length / 2)];
  const far = s.filter((d) => d > 60).length / s.length;
  return median <= 35 && far <= 0.3;
}

/** Google's encoded polyline format. */
export function decodePolyline(enc: string): [number, number][] {
  const out: [number, number][] = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  while (i < enc.length) {
    for (const which of [0, 1]) {
      let shift = 0;
      let result = 0;
      let b: number;
      do {
        b = enc.charCodeAt(i++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += d;
      else lng += d;
    }
    out.push([lat / 1e5, lng / 1e5]);
  }
  return out;
}

/** Metres from p to the nearest point of the path (flat-earth per segment). */
export function distanceToPath(p: Pt, path: [number, number][]): number {
  if (path.length === 0) return Infinity;
  if (path.length === 1) return metres(p, { lat: path[0][0], lng: path[0][1] });
  const kx = 111_320 * Math.cos((p.lat * Math.PI) / 180);
  const ky = 110_540;
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const ax = (path[i - 1][1] - p.lng) * kx;
    const ay = (path[i - 1][0] - p.lat) * ky;
    const bx = (path[i][1] - p.lng) * kx;
    const by = (path[i][0] - p.lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    const cx = ax + t * dx;
    const cy = ay + t * dy;
    best = Math.min(best, Math.hypot(cx, cy));
  }
  return best;
}

/** A report this far from the route always means it isn't the road taken. */
const NEVER_ON_ROUTE_M = 600;
/** Up to this share of reports may miss the route (a fuzzy fix at speed). */
const MAY_MISS = 0.15;

/** True when the route fits the recorded points and the time it took. */
export function routeLooksRight(pts: Pt[], path: [number, number][], seconds: number): boolean {
  if (path.length < 2) return false;
  let missed = 0;
  for (const p of pts) {
    const d = distanceToPath(p, path);
    if (d > NEVER_ON_ROUTE_M) return false;
    // A fuzzy fix (phones on cell or Wi-Fi location) gets room for its error.
    const allow = Math.max(ON_ROUTE_M, Math.min(400, (p.accuracyM ?? 0) * 1.5));
    if (d > allow) missed++;
  }
  if (missed > Math.floor(pts.length * MAY_MISS)) return false;
  const routeM = pathLength(path);
  const pointsM = pathLength(pts.map((p) => [p.lat, p.lng]));
  // Too fast for the time taken, or a big detour the points never made.
  return routeM / Math.max(1, seconds) <= MAX_AVG_MPS && routeM <= pointsM * 2.5 + 2_000;
}
