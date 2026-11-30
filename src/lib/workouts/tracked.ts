import "server-only";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { loadWorkoutUnitSystem } from "@/lib/queries/workouts";
import { logCardio } from "@/lib/workouts/cardio-run";
import type { TrackIn } from "@/lib/workouts/tracked-shape";
import { routeHeights } from "@/lib/places/elevation";
import { elevationNote } from "@/lib/places/elevation-calc";

/**
 * A walk, run, ruck or hike tracked in the app (v0.777): logged as a cardio
 * session of its own on the day it started (another workout that day, which
 * finishes the day only when nothing else is planned), with its route kept
 * for Family map History. Sending the same one again changes nothing.
 */
export async function saveTrackedWorkout(
  userId: string,
  t: TrackIn,
): Promise<{ sessionId: string; date: string; trackId: string } | null> {
  const seen = (await prisma.workoutTrack.findUnique({
    where: { clientId: t.clientId },
    select: { id: true, userId: true, sessionId: true, startAt: true },
  })) as { id: string; userId: string; sessionId: string; startAt: Date } | null;
  if (seen) return seen.userId === userId ? { sessionId: seen.sessionId, date: todayISO(seen.startAt), trackId: seen.id } : null;

  const date = todayISO(t.startAt);
  const system = await loadWorkoutUnitSystem();
  const distance = t.distanceM > 0 ? t.distanceM / (system === "metric" ? 1000 : 1609.344) : null;
  const sessionId = await logCardio(userId, date, {
    activity: t.activity,
    distance: distance != null ? Math.round(distance * 100) / 100 : null,
    seconds: t.movingSec,
    load: t.load,
  });
  if (!sessionId) return null;
  // Elevation gain and loss (v0.780): one Google call for the route. From the
  // phone's barometer when it had one (v0.823), checked against the terrain;
  // each point keeps its height for the profile.
  const elev = await routeHeights(t.path.map((p) => ({ lat: p[0], lng: p[1], t: p[2], baro: p.length > 3 ? (p[3] ?? null) : null })));
  const path = elev?.alts
    ? t.path.map((p, i) => [p[0], p[1], p[2], Math.round((elev.alts as number[])[i] * 10) / 10] as [number, number, number, number])
    : t.path;
  await prisma.workoutSession.update({
    where: { id: sessionId },
    data: {
      durationMin: Math.max(1, Math.round(t.movingSec / 60)),
      ...(elev ? { notes: elevationNote(elev.gainM, elev.lossM) } : {}),
    },
  });
  const made = await prisma.workoutTrack.create({
    select: { id: true },
    data: {
      sessionId,
      userId,
      clientId: t.clientId,
      activity: t.activity,
      startAt: t.startAt,
      endAt: t.endAt,
      movingSec: t.movingSec,
      distanceM: t.distanceM,
      path,
      gainM: elev?.gainM ?? null,
      lossM: elev?.lossM ?? null,
      elevSource: elev?.source ?? null,
    },
  });
  // v0.818: its id, so the app can ask whether Start or Stop was late.
  return { sessionId, date, trackId: made.id };
}
