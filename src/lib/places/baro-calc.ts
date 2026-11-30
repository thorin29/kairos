import { gainLoss } from "@/lib/places/elevation-calc";

/**
 * Elevation from the phone's barometer (v0.823). Pure, for the tests.
 *
 * The barometer reads small height changes well (about a metre) but its
 * absolute height drifts with the weather. The phone already holds its
 * altitude steady while it isn't moving (so a night at camp or a storm front
 * doesn't read as climbing); here it's checked against the map's terrain:
 * a straight line (offset + slow drift over time) is fitted between the two,
 * and the barometer — corrected by that line — is kept only if it then
 * agrees with the terrain to within 25 m. Otherwise the terrain is used.
 */

export const BARO_OK_RMS_M = 25;
/** Fewer terrain points than this can't check it. */
const MIN_PAIRS = 5;

export type Fit = { a: number; b: number; rmsM: number };

/** dem − baro ≈ a + b·hours, by least squares. Null when it can't be fitted. */
export function fitBaro(pairs: { t: number; baro: number; dem: number }[]): Fit | null {
  if (pairs.length < MIN_PAIRS) return null;
  const t0 = pairs[0].t;
  const xs = pairs.map((p) => (p.t - t0) / 3_600_000);
  const ys = pairs.map((p) => p.dem - p.baro);
  const n = xs.length;
  const mx = xs.reduce((s, x) => s + x, 0) / n;
  const my = ys.reduce((s, y) => s + y, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - mx) ** 2;
    sxy += (xs[i] - mx) * (ys[i] - my);
  }
  // Under ~10 minutes there's no drift to speak of: offset only.
  const span = xs[n - 1] - xs[0];
  const b = span > 1 / 6 && sxx > 0 ? sxy / sxx : 0;
  const a0 = my - b * mx;
  let se = 0;
  for (let i = 0; i < n; i++) se += (ys[i] - (a0 + b * xs[i])) ** 2;
  // The line is in hours from the first pair (correctBaro takes that time).
  return { a: a0, b, rmsM: Math.sqrt(se / n) };
}

/** Barometer heights corrected by the fit (t0 = the first pair's time). */
export function correctBaro(pts: { t: number; baro: number }[], fit: Fit, t0: number): number[] {
  return pts.map((p) => p.baro + fit.a + fit.b * ((p.t - t0) / 3_600_000));
}

/** Heights for every point from heights at some of them (by index), in between joined straight. */
export function fillHeights(count: number, idx: number[], h: number[]): number[] {
  const out = new Array<number>(count).fill(0);
  if (idx.length === 0) return out;
  for (let i = 0; i < count; i++) {
    if (i <= idx[0]) {
      out[i] = h[0];
      continue;
    }
    if (i >= idx[idx.length - 1]) {
      out[i] = h[h.length - 1];
      continue;
    }
    let k = 0;
    while (idx[k + 1] < i) k++;
    const f = (i - idx[k]) / (idx[k + 1] - idx[k]);
    out[i] = h[k] + (h[k + 1] - h[k]) * f;
  }
  return out;
}

const R = 6_371_000;
function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, s)));
}

export type ElevProfile = {
  gainM: number;
  lossM: number;
  highM: number;
  lowM: number;
  /** Steepest climb over at least 100 m of trail, as a percentage, and where it starts. */
  steepestPct: number;
  steepestAtM: number;
  /** Metres climbed per hour of climbing. */
  climbMph: number;
  distanceM: number;
  /** [metres along, height], at most 200. */
  profile: [number, number][];
};

/** Everything the summary and History show, from points with heights. */
export function elevProfile(pts: { lat: number; lng: number; t: number; alt: number }[]): ElevProfile | null {
  if (pts.length < 2) return null;
  const dist: number[] = [0];
  for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + metres(pts[i - 1], pts[i]));
  const alts = pts.map((p) => p.alt);
  const { gainM, lossM } = gainLoss(alts);
  // Climbing pace: time spent on stretches that climbed (3 m steps).
  let climbSec = 0;
  let climbM = 0;
  let ref = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = alts[i] - alts[ref];
    if (d >= 3) {
      climbM += d;
      climbSec += (pts[i].t - pts[ref].t) / 1000;
      ref = i;
    } else if (d <= -3) ref = i;
  }
  // Steepest: each point to the first one at least 100 m on.
  let steepest = 0;
  let at = 0;
  let j = 0;
  for (let i = 0; i < pts.length; i++) {
    while (j < pts.length && dist[j] - dist[i] < 100) j++;
    if (j >= pts.length) break;
    const g = ((alts[j] - alts[i]) / (dist[j] - dist[i])) * 100;
    if (g > steepest) {
      steepest = g;
      at = dist[i];
    }
  }
  const total = dist[dist.length - 1];
  const profile: [number, number][] = [];
  const step = Math.max(1, Math.ceil(pts.length / 200));
  for (let i = 0; i < pts.length; i += step) profile.push([Math.round(dist[i]), Math.round(alts[i] * 10) / 10]);
  if (profile[profile.length - 1][0] !== Math.round(total)) profile.push([Math.round(total), Math.round(alts[alts.length - 1] * 10) / 10]);
  return {
    gainM,
    lossM,
    highM: Math.round(Math.max(...alts)),
    lowM: Math.round(Math.min(...alts)),
    steepestPct: Math.round(steepest),
    steepestAtM: Math.round(at),
    climbMph: climbSec > 60 ? Math.round(climbM / (climbSec / 3600)) : 0,
    distanceM: Math.round(total),
    profile,
  };
}
