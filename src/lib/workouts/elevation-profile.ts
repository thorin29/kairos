import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn } from "@/lib/dates";
import { elevProfile } from "@/lib/places/baro-calc";
import { hikeOn } from "@/lib/workouts/backpacking";

/**
 * A tracked outing's or a trip day's elevation for History (v0.823): the
 * profile and its numbers, in feet and miles. From the heights saved with a
 * tracked walk/run/ruck/hike, or a trip day's barometer readings. Null when
 * there's nothing to draw (a phone without a barometer on a trip, say).
 */
export type ElevationView = {
  source: "baro" | "map";
  gainFt: number;
  lossFt: number;
  highFt: number;
  lowFt: number;
  steepestPct: number;
  steepestAtMi: number;
  climbFtPerHr: number;
  distanceMi: number;
  /** [miles along, feet], at most 200. */
  profile: [number, number][];
};

const FT = 3.28084;
const MI = 1609.344;

export async function elevationForSession(sessionId: string): Promise<ElevationView | null> {
  const track = (await prisma.workoutTrack.findFirst({
    where: { sessionId },
    select: { path: true, elevSource: true },
  })) as { path: unknown; elevSource: string | null } | null;
  if (track) {
    const pts = (Array.isArray(track.path) ? (track.path as unknown[]) : []).flatMap((p) =>
      Array.isArray(p) && p.length >= 4 && typeof p[3] === "number"
        ? [{ lat: p[0] as number, lng: p[1] as number, t: p[2] as number, alt: p[3] as number }]
        : [],
    );
    return view(pts, track.elevSource === "map" ? "map" : "baro");
  }
  const day = (await prisma.backpackDay.findFirst({ where: { sessionId }, select: { userId: true, date: true } })) as {
    userId: string;
    date: Date;
  } | null;
  if (!day) return null;
  const hike = await hikeOn(day.userId, fromDateColumn(day.date));
  const withBaro = hike.pts.filter((p) => p.baro != null);
  if (withBaro.length < Math.max(2, hike.pts.length * 0.6)) return null;
  return view(
    withBaro.map((p) => ({ lat: p.lat, lng: p.lng, t: p.t, alt: p.baro as number })),
    "baro",
  );
}

function view(pts: { lat: number; lng: number; t: number; alt: number }[], source: "baro" | "map"): ElevationView | null {
  const e = elevProfile(pts);
  if (!e) return null;
  return {
    source,
    gainFt: Math.round(e.gainM * FT),
    lossFt: Math.round(e.lossM * FT),
    highFt: Math.round(e.highM * FT),
    lowFt: Math.round(e.lowM * FT),
    steepestPct: e.steepestPct,
    steepestAtMi: Math.round((e.steepestAtM / MI) * 10) / 10,
    climbFtPerHr: Math.round(e.climbMph * FT),
    distanceMi: Math.round((e.distanceM / MI) * 100) / 100,
    profile: e.profile.map(([d, h]) => [Math.round((d / MI) * 100) / 100, Math.round(h * FT)]),
  };
}
