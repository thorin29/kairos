import "server-only";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { loadDay } from "@/lib/places/history";
import { canEditHistory } from "@/lib/places/stop-edits";
import type { TrackFix } from "@/lib/places/track-fix";

/**
 * Start or Stop pressed late on a tracked walk (v0.818): what Home Assistant
 * suggests (see track-fix.ts), and taking it — the walk itself changes: its
 * start or end, minutes, distance and route, and the cardio log with them.
 */

type TrackRow = { id: string; userId: string; sessionId: string; startAt: Date; endAt: Date; movingSec: number; distanceM: number; path: unknown };

async function trackOf(trackId: string): Promise<TrackRow | null> {
  return (await prisma.workoutTrack.findUnique({
    where: { id: trackId },
    select: { id: true, userId: true, sessionId: true, startAt: true, endAt: true, movingSec: true, distanceM: true, path: true },
  })) as TrackRow | null;
}

/** May this person change this walk? Its walker, or a parent. */
export async function mayFixTrack(byUserId: string, trackId: string): Promise<boolean> {
  const t = await trackOf(trackId);
  if (!t) return false;
  return t.userId === byUserId || (await canEditHistory(byUserId));
}

/** The offer for one walk, worked out from its day's Family map. */
export async function trackFixFor(trackId: string): Promise<TrackFix | null> {
  const t = await trackOf(trackId);
  if (!t) return null;
  const fixes = new Map<string, TrackFix>();
  await loadDay(t.userId, todayISO(t.startAt), { names: false, snap: false, fixes });
  return fixes.get(t.id) ?? null;
}

/** Take the offer: begin earlier and/or end earlier. */
export async function applyTrackFix(trackId: string, which: { start: boolean; end: boolean }): Promise<{ error: string | null }> {
  const t = await trackOf(trackId);
  if (!t) return { error: "That walk wasn't found." };
  const fix = await trackFixFor(trackId);
  if (!fix || (!(which.start && fix.start) && !(which.end && fix.end))) return { error: "Nothing to change." };

  let path = Array.isArray(t.path) ? (t.path as [number, number, number][]) : [];
  let startAt = t.startAt;
  let endAt = t.endAt;
  let movingSec = t.movingSec;
  let distanceM = t.distanceM;
  if (which.start && fix.start) {
    path = [...fix.start.path, ...path];
    startAt = new Date(fix.start.fromISO);
    movingSec += fix.start.addMin * 60;
    distanceM += fix.start.addM;
  }
  if (which.end && fix.end) {
    const at = Date.parse(fix.end.toISO);
    path = path.filter((p) => p[2] < at);
    endAt = new Date(at);
    movingSec = Math.max(60, movingSec - fix.end.cutMin * 60);
    distanceM = Math.max(0, distanceM - fix.end.cutM);
  }

  await prisma.workoutTrack.update({
    where: { id: t.id },
    data: { path, startAt, endAt, movingSec, distanceM },
  });
  await prisma.workoutSession.update({ where: { id: t.sessionId }, data: { durationMin: Math.max(1, Math.round(movingSec / 60)) } });
  // The cardio log's time and distance, in its own unit.
  const sets = (await prisma.sessionSet.findMany({
    where: { sessionId: t.sessionId },
    select: { id: true, unit: true, distance: true, seconds: true },
  })) as { id: string; unit: string | null; distance: number | null; seconds: number | null }[];
  for (const s of sets) {
    const per = s.unit === "km" ? 1000 : s.unit === "mi" ? 1609.344 : null;
    await prisma.sessionSet.update({
      where: { id: s.id },
      data: {
        ...(s.seconds != null ? { seconds: movingSec } : {}),
        ...(per && s.distance != null ? { distance: Math.round((distanceM / per) * 100) / 100 } : {}),
      },
    });
  }
  return { error: null };
}
