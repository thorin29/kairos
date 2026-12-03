// Dependency-free (bar geo), so it can be tested on its own.
import { metres } from "@/lib/places/geo";

/**
 * Whether a point's speed can be believed (v0.835).
 *
 * A phone's speed isn't always measured: when the fix carries none, the app
 * worked it out from the jump since the previous fix, and one bad fix (a
 * cell-tower guess, a fix from minutes ago) turns a parked phone into 100 mph.
 * That set off a speed alert for someone who wasn't driving and put 99 mph
 * on a day's History.
 *
 * So a fast reading must agree with where the phone actually went: the speed
 * from it to the nearest sharp fix before or after (at least 10 s away, so a
 * jump seconds earlier can't vouch for it; at most 10 min) has to be at least
 * about two-thirds of it, plus room for corners and speeding up. Slow
 * readings pass as they are. A fast reading with nothing to check against
 * isn't believed.
 */
export type SpeedPoint = { at: Date; lat: number; lng: number; accuracyM: number | null; speed: number | null };

/** Below this (about 30 mph) a reading passes unchecked: it can't raise an
 *  alert or a misleading top speed. */
const CHECK_FROM_MPS = 13.4;
/** Neighbours this close in time may be the very jump that made the reading. */
const MIN_GAP_MS = 10_000;
const MAX_GAP_MS = 10 * 60_000;
const FUZZY_M = 50;

export function trustedSpeed(points: readonly SpeedPoint[], i: number): number | null {
  const p = points[i];
  const s = p?.speed;
  if (s == null || s <= 0) return null;
  if (s < CHECK_FROM_MPS) return s;
  if ((p.accuracyM ?? 0) > FUZZY_M) return null;
  const t = p.at.getTime();
  const sharp = (q: SpeedPoint) => (q.accuracyM ?? 0) <= FUZZY_M;
  // The nearest sharp fix on each side, at least 10 s and at most 10 min away.
  let a: SpeedPoint | null = null;
  for (let j = i - 1; j >= 0; j--) {
    const dt = t - points[j].at.getTime();
    if (dt > MAX_GAP_MS) break;
    if (dt >= MIN_GAP_MS && sharp(points[j])) { a = points[j]; break; }
  }
  let b: SpeedPoint | null = null;
  for (let k = i + 1; k < points.length; k++) {
    const dt = points[k].at.getTime() - t;
    if (dt > MAX_GAP_MS) break;
    if (dt >= MIN_GAP_MS && sharp(points[k])) { b = points[k]; break; }
  }
  // Nothing to check against: not believed. A real drive vouches for itself.
  if (!a && !b) return null;
  // A fix out on its own while the fixes either side sit together: a jump.
  if (a && b && metres(a, b) <= 40 && Math.min(metres(p, a), metres(p, b)) > 80) return null;
  const rate = (x: SpeedPoint, y: SpeedPoint) => metres(x, y) / (Math.abs(y.at.getTime() - x.at.getTime()) / 1000);
  // The faster side: speeding up, slowing down, or a stop at one end.
  const moved = Math.max(a ? rate(a, p) : 0, b ? rate(p, b) : 0);
  return s <= moved * 1.5 + 5 ? s : null;
}

/** The fastest believable speed in a run of points, or null. */
export function topTrustedSpeed(points: readonly SpeedPoint[]): number | null {
  let top: number | null = null;
  for (let i = 0; i < points.length; i++) {
    const v = trustedSpeed(points, i);
    if (v != null && (top == null || v > top)) top = v;
  }
  return top;
}

/**
 * A lone fix that jumped away and straight back (v0.835): the points either
 * side agree with each other, it sits well away from both, and it was fuzzy
 * or got there impossibly fast. A cell-tower guess 130 m from a parked phone
 * made a "drive" there and back. Dropped before a day is read.
 */
const SPIKE_M = 80;
const SPIKE_GAP_MS = 15 * 60_000;
const SPIKE_FUZZY_M = 25;
const SPIKE_FAST_MPS = 40;

export function withoutSpikes<T extends SpeedPoint>(points: readonly T[]): T[] {
  const out: T[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = out[out.length - 1];
    const next = points[i + 1];
    if (prev && next) {
      const t = p.at.getTime();
      const close = t - prev.at.getTime() <= SPIKE_GAP_MS && next.at.getTime() - t <= SPIKE_GAP_MS;
      const away = Math.min(metres(p, prev), metres(p, next));
      const backTogether = metres(prev, next) <= SPIKE_M / 2;
      const dt = Math.max(1, Math.min(t - prev.at.getTime(), next.at.getTime() - t) / 1000);
      const odd = (p.accuracyM ?? 0) > SPIKE_FUZZY_M || away / dt > SPIKE_FAST_MPS;
      if (close && backTogether && away > SPIKE_M && odd) continue;
    }
    out.push(p);
  }
  return out;
}
