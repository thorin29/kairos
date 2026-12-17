/**
 * A day with more points than can be drawn (live-followed drives send one
 * every 5 s): the last two hours stay whole, so a trip in progress draws
 * properly, and the earlier points are spaced out evenly in time until the
 * day fits (0.877.0). The first and last points always stay. Pure; points
 * must be oldest first.
 */
export const KEEP_RECENT_MS = 2 * 60 * 60_000;

export function thinDay<T extends { at: Date }>(points: T[], max: number): T[] {
  if (points.length <= max || points.length < 3) return points;
  const lastMs = points[points.length - 1].at.getTime();
  const cut = lastMs - KEEP_RECENT_MS;
  let firstRecent = points.findIndex((p) => p.at.getTime() >= cut);
  if (firstRecent < 1) firstRecent = 1;
  const recent = points.slice(firstRecent);
  const older = points.slice(0, firstRecent);
  // Room left for the older part (at least a few hundred, so the day keeps its shape).
  const room = Math.max(300, max - recent.length);
  if (older.length <= room) return points;
  const spanMs = older[older.length - 1].at.getTime() - older[0].at.getTime();
  const gapMs = spanMs / room;
  const kept: T[] = [older[0]];
  let lastKept = older[0].at.getTime();
  for (let i = 1; i < older.length; i++) {
    const t = older[i].at.getTime();
    if (t - lastKept >= gapMs) {
      kept.push(older[i]);
      lastKept = t;
    }
  }
  return [...kept, ...recent];
}
