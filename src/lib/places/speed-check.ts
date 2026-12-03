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
 * So a fast reading must agree with where the phone actually went: over the
 * points around it (up to two minutes either side, the point itself left
 * out, so a point that jumped can't vouch for itself), the straight-line
 * speed has to be at least about two-thirds of it, plus room for corners and
 * speeding up. Slow readings pass as they are. A fast reading with nothing
 * around it to check against counts only from a sharp fix.
 */
export type SpeedPoint = { at: Date; lat: number; lng: number; accuracyM: number | null; speed: number | null };

/** Below this (about 30 mph) a reading passes unchecked: it can't raise an
 *  alert or a misleading top speed. */
const CHECK_FROM_MPS = 13.4;
const WINDOW_MS = 120_000;
const MIN_SPAN_MS = 20_000;
const FUZZY_M = 50;
const LONE_SHARP_M = 20;

export function trustedSpeed(points: readonly SpeedPoint[], i: number): number | null {
  const p = points[i];
  const s = p?.speed;
  if (s == null || s <= 0) return null;
  if (s < CHECK_FROM_MPS) return s;
  if ((p.accuracyM ?? 0) > FUZZY_M) return null;
  const t = p.at.getTime();
  // The furthest neighbours within the window on each side, sharp fixes only.
  let a: SpeedPoint | null = null;
  let b: SpeedPoint | null = null;
  for (let j = i - 1; j >= 0; j--) {
    const q = points[j];
    if (t - q.at.getTime() > WINDOW_MS) break;
    if ((q.accuracyM ?? 0) <= FUZZY_M) a = q;
  }
  for (let k = i + 1; k < points.length; k++) {
    const q = points[k];
    if (q.at.getTime() - t > WINDOW_MS) break;
    if ((q.accuracyM ?? 0) <= FUZZY_M) b = q;
  }
  const from = a ?? p;
  const to = b ?? p;
  // Nothing either side: only a sharp fix's own reading.
  if (from === p && to === p) return (p.accuracyM ?? 0) <= LONE_SHARP_M ? s : null;
  // One side only: that side and the point (it may be the jump; the check
  // below still catches a jump that doesn't fit the reading).
  const span = to.at.getTime() - from.at.getTime();
  if (span < MIN_SPAN_MS) return (p.accuracyM ?? 0) <= LONE_SHARP_M ? s : null;
  const moved = metres(from, to) / (span / 1000);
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
