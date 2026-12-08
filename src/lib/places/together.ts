import { metres } from "@/lib/places/geo";

/**
 * Riding together (v0.861): two phones in the same car report at different
 * times, with different GPS error, so the map drew them apart at different
 * speeds. This says whether two tracks were the same trip, so the map can
 * draw them as one, History can say "with Sam", and a finished drive is told
 * once for everyone in the car.
 *
 * Each moving point of one track is compared with where the other phone was
 * at that moment (between its two reports around it). Together = enough
 * moving samples, and nearly all of them close.
 */

export type TogetherPt = { at: Date; lat: number; lng: number; speed: number | null; accuracyM: number | null };

/** Car pace (~10 mph): parked or walking side by side doesn't count. */
export const TOGETHER_MOVING_MPS = 4.5;
const NEAR_M = 200;
/** The other phone's reports around a moment must be this close together. */
const BRACKET_MS = 120_000;
/** Or this close to one report, just before or after its track. */
const EDGE_MS = 20_000;
const WORST_ACCURACY_M = 150;

/** Where track b (oldest first) was at time t, or null when it can't say. */
export function posAt(b: TogetherPt[], t: number): { lat: number; lng: number; accuracyM: number } | null {
  if (b.length === 0) return null;
  let lo = 0;
  let hi = b.length - 1;
  if (t <= b[0].at.getTime()) return b[0].at.getTime() - t <= EDGE_MS ? one(b[0]) : null;
  if (t >= b[hi].at.getTime()) return t - b[hi].at.getTime() <= EDGE_MS ? one(b[hi]) : null;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (b[mid].at.getTime() <= t) lo = mid;
    else hi = mid;
  }
  const p = b[lo];
  const q = b[hi];
  const t0 = p.at.getTime();
  const t1 = q.at.getTime();
  if (t1 - t0 > BRACKET_MS) {
    if (t - t0 <= EDGE_MS) return one(p);
    if (t1 - t <= EDGE_MS) return one(q);
    return null;
  }
  const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
  return {
    lat: p.lat + (q.lat - p.lat) * f,
    lng: p.lng + (q.lng - p.lng) * f,
    accuracyM: Math.max(p.accuracyM ?? 0, q.accuracyM ?? 0),
  };
}

const one = (p: TogetherPt) => ({ lat: p.lat, lng: p.lng, accuracyM: p.accuracyM ?? 0 });

/** The phone's speed, or worked out from the points either side. */
function speedOf(a: TogetherPt[], i: number): number {
  const s = a[i].speed;
  if (s != null) return s;
  const p = a[i - 1] ?? a[i];
  const q = a[i + 1] ?? a[i];
  const secs = (q.at.getTime() - p.at.getTime()) / 1000;
  return secs > 0 ? metres(p, q) / secs : 0;
}

/** a's moving points, checked against where b was: [samples, close]. */
function tally(a: TogetherPt[], b: TogetherPt[]): [number, number] {
  let n = 0;
  let near = 0;
  for (let i = 0; i < a.length; i++) {
    const p = a[i];
    if ((p.accuracyM ?? 0) > WORST_ACCURACY_M || speedOf(a, i) < TOGETHER_MOVING_MPS) continue;
    const q = posAt(b, p.at.getTime());
    if (!q || q.accuracyM > WORST_ACCURACY_M) continue;
    n++;
    if (metres(p, q) <= NEAR_M) near++;
  }
  return [n, near];
}

/**
 * Same trip? Tried both ways round, since one phone may report far less
 * often than the other: its few points still land on the busier track.
 * Both tracks oldest first.
 */
export function rodeTogether(a: TogetherPt[], b: TogetherPt[], minSamples = 3, share = 0.8): boolean {
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    const [n, near] = tally(x, y);
    if (n >= minSamples && near / n >= share) return true;
  }
  return false;
}

/** "Sam", "Sam and Riley", "Sam, Riley and Jordan". */
export function namesPhrase(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Group ids by pairs that belong together (union-find). Singles left out. */
export function groupsOf(ids: string[], together: (a: string, b: string) => boolean): string[][] {
  const parent = new Map(ids.map((id) => [id, id]));
  const root = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      if (root(ids[i]) !== root(ids[j]) && together(ids[i], ids[j])) parent.set(root(ids[i]), root(ids[j]));
    }
  }
  const by = new Map<string, string[]>();
  for (const id of ids) by.set(root(id), [...(by.get(root(id)) ?? []), id]);
  return [...by.values()].filter((g) => g.length > 1);
}
