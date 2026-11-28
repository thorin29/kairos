/**
 * A tracked walk that started late or ended late (v0.818): Start pressed a
 * few minutes after leaving home, or Stop a few minutes after getting back.
 * Home Assistant's points cover what the phone's own tracking missed, so:
 *
 * - started earlier: a stop ended up to 30 minutes before Start, and the
 *   points from then to Start moved at least 40 m — offer to begin the walk
 *   when the stop ended, adding those points to its route;
 * - ended earlier: a stop began up to 30 minutes before Stop, and the route
 *   after that stayed within 120 m of it — offer to end the walk there,
 *   dropping the rest of its route.
 *
 * Pure, for the tests. `stops` are the day's stops before a workout trims
 * them (Home Assistant's view); added stops don't count.
 */
import { metres } from "@/lib/places/geo";

export type FixStop = { start: string; end: string; lat: number; lng: number; editId?: string };
export type FixPoint = { at: Date; lat: number; lng: number };
export type FixTrack = { startAt: Date; endAt: Date; path: [number, number, number][] };

export type TrackFix = {
  start: { fromISO: string; addMin: number; addM: number; path: [number, number, number][] } | null;
  end: { toISO: string; cutMin: number; cutM: number } | null;
};

const WINDOW_MS = 30 * 60_000;
const MIN_GAP_MS = 60_000;
const START_MOVED_M = 40;
const END_STILL_M = 120;

const lengthOf = (pts: { lat: number; lng: number }[]) =>
  pts.reduce((sum, p, i) => (i === 0 ? 0 : sum + metres(pts[i - 1], p)), 0);

export function trackFix(track: FixTrack, stops: readonly FixStop[], points: readonly FixPoint[]): TrackFix {
  const s0 = track.startAt.getTime();
  const e0 = track.endAt.getTime();
  const real = stops.filter((s) => !s.editId);
  const first = track.path[0];

  // Started earlier: the last stop to end before Start, within the window.
  let start: TrackFix["start"] = null;
  const before = real
    .filter((s) => Date.parse(s.end) < s0 - MIN_GAP_MS && Date.parse(s.end) >= s0 - WINDOW_MS)
    .sort((a, b) => Date.parse(b.end) - Date.parse(a.end))[0];
  if (before && first) {
    const from = Date.parse(before.end);
    const between = points.filter((p) => p.at.getTime() >= from && p.at.getTime() < s0);
    const leg = [{ lat: before.lat, lng: before.lng }, ...between, { lat: first[0], lng: first[1] }];
    const moved = lengthOf(leg);
    if (moved >= START_MOVED_M && metres({ lat: before.lat, lng: before.lng }, { lat: first[0], lng: first[1] }) >= START_MOVED_M) {
      start = {
        fromISO: new Date(from).toISOString(),
        addMin: Math.round((s0 - from) / 60_000),
        addM: Math.round(moved),
        path: [[before.lat, before.lng, from], ...between.map((p) => [p.lat, p.lng, p.at.getTime()] as [number, number, number])],
      };
    }
  }

  // Ended earlier: the first stop to begin before Stop, within the window,
  // with the route staying by it from then on.
  let end: TrackFix["end"] = null;
  const after = real
    .filter((s) => Date.parse(s.start) > s0 && Date.parse(s.start) <= e0 - MIN_GAP_MS && Date.parse(s.start) >= e0 - WINDOW_MS)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
  if (after) {
    const at = Date.parse(after.start);
    const tail = track.path.filter((p) => p[2] >= at);
    const kept = track.path.filter((p) => p[2] < at);
    const still = tail.every((p) => metres({ lat: p[0], lng: p[1] }, { lat: after.lat, lng: after.lng }) <= END_STILL_M);
    if (still && kept.length >= 2) {
      end = {
        toISO: new Date(at).toISOString(),
        cutMin: Math.round((e0 - at) / 60_000),
        cutM: Math.round(lengthOf([...kept.slice(-1), ...tail].map((p) => ({ lat: p[0], lng: p[1] })))),
      };
    }
  }
  return { start, end };
}
