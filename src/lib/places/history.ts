import "server-only";
import { thinDay } from "@/lib/places/thin-day";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { householdTz } from "@/lib/dates";
import { PLACES_LOOKUP_KEY } from "@/lib/places/config";
import { dayEnd, dayStart } from "@/lib/places/day-bounds";
import { DRIVE_AVG_MPS, MPS_TO_MPH, planDay, smoothPath, totalsOf, type DayPoint, type KnownPlace, type Leg } from "@/lib/places/day";
import { snappedDrive } from "@/lib/places/roads";
import { placeFor } from "@/lib/places/live";
import { zoneCenters, zoneNear } from "@/lib/places/zones";
import { applyEdits, type AddedStop, type StopEdit } from "@/lib/places/day-edits";
import { shortAddress } from "@/lib/places/geo";
import type { DayData, DayItem, DayRemovedStop } from "@/lib/places/history-types";
import { withWorkouts, type TrackedWorkout } from "@/lib/places/workout-legs";
import { trackFix, type TrackFix } from "@/lib/places/track-fix";
import { metres } from "@/lib/places/geo";
import { tripDaysFor } from "@/lib/workouts/backpacking-trips";
import { rodeTogether, type TogetherPt } from "@/lib/places/together";

/**
 * One person's day for the History page and today's tracks on the map:
 * stops (named, unless asked not to) and trips, with finished drives snapped
 * to roads. Everything Google returns is cached, so opening a day again costs
 * nothing.
 */

/** Points drawn for one day; past this the older ones are thinned (0.877.0). */
const MAX_POINTS = 6_000;
/** The hard read limit behind that (5 s fixes all day from two sources). */
const READ_POINTS = 40_000;
/** A point before midnight older than this doesn't start the day (0.877.0). */
const BEFORE_MAX_MS = 12 * 60 * 60_000;
/** On a backpacking day, a stop this long outside any zone is camp (v0.778). */
const CAMP_MS = 2 * 60 * 60_000;
/** A drive this recent may still be going; it's drawn raw until it settles. */
const SETTLE_MS = 60_000;
/** How long a removed stop can be put back (v0.824). */
export const REMOVED_SHOWN_MS = 7 * 86_400_000;
const SELECT = { at: true, lat: true, lng: true, accuracyM: true, speed: true, zone: true, courseDeg: true, source: true, activity: true } as const;

/** Saved addresses and the family's named spots (everyone's and this
 *  person's own), so a quick stop there still shows. */
/** How long past midnight a drive may run into the next day (v0.876.5). */
const SPILL_MS = 2 * 60 * 60_000;
/** The arrival's first minutes (past a stop's 5), so the day ends on a stop there. */
const ARRIVAL_MS = 6 * 60_000;

/**
 * A drive still going at midnight (v0.876.5). The owner's view: a drive home
 * that crosses midnight is one drive, on the day it started, ending where it
 * ended; the next day starts there. So when the last fix before `end` was at
 * driving pace, the fixes after it up to the first stop (and that stop's
 * first minutes) belong to the day before. Null when not driving at midnight,
 * or no stop came within two hours.
 */
async function spillAfter(userId: string, end: Date, known: KnownPlace[]): Promise<{ points: DayPoint[]; arrival: Date } | null> {
  const last = (await prisma.locationPoint.findFirst({
    where: { userId, at: { lt: end, gte: new Date(end.getTime() - 10 * 60_000) } },
    orderBy: { at: "desc" },
    select: SELECT,
  })) as DayPoint | null;
  if (!last || last.speed == null || last.speed < DRIVE_AVG_MPS) return null;
  const tail = (await prisma.locationPoint.findMany({
    where: { userId, at: { gte: end, lt: new Date(end.getTime() + SPILL_MS) } },
    orderBy: { at: "asc" },
    take: 2_000,
    select: SELECT,
  })) as DayPoint[];
  if (tail.length === 0) return null;
  // No `now`: a stop needs its full 5 minutes, so a red light isn't the end.
  const stop = planDay(tail, end, last, known).items.find((i) => i.kind === "stop" && !("lastSeen" in i && i.lastSeen));
  if (!stop) return null;
  // Through the arrival's first minutes (and at least three fixes there, as
  // a parked phone reports slowly), so the day ends on a stop, not "last seen".
  const s0 = stop.start.getTime();
  const there = tail.filter((p) => p.at.getTime() >= s0 && p.at.getTime() <= stop.end.getTime());
  const until = Math.max(s0 + ARRIVAL_MS, there[Math.min(3, there.length - 1)]?.at.getTime() ?? s0);
  return { points: tail.filter((p) => p.at.getTime() <= until), arrival: stop.start };
}

async function knownPlaces(userId: string): Promise<KnownPlace[]> {
  const [saved, named] = await Promise.all([
    prisma.savedAddress.findMany({ where: { status: "APPROVED", lat: { not: null } }, select: { lat: true, lng: true } }) as Promise<
      { lat: number | null; lng: number | null }[]
    >,
    prisma.placeName.findMany({
      where: { name: { not: null }, OR: [{ userId: null }, { userId }] },
      select: { lat: true, lng: true, radiusM: true },
    }) as Promise<{ lat: number; lng: number; radiusM: number }[]>,
  ]);
  return [
    ...saved.flatMap((s) => (s.lat != null && s.lng != null ? [{ lat: s.lat, lng: s.lng, radiusM: 150 }] : [])),
    ...named,
  ];
}

/**
 * Who rode along on each finished drive (v0.861): "with Sam". Everyone
 * else's day is read once, and only when there was a drive.
 */
async function markRiders(userId: string, items: DayItem[], points: DayPoint[], start: Date, end: Date): Promise<void> {
  const drives = items.filter((it) => it.kind !== "stop" && it.motion === "drive" && !it.live);
  if (drives.length === 0) return;
  const others = (await prisma.placesPerson.findMany({
    where: { userId: { not: userId }, user: { isActive: true } },
    select: { user: { select: { id: true, name: true, displayName: true } } },
  })) as { user: { id: string; name: string; displayName: string | null } }[];
  const tracks = await Promise.all(
    others.map(
      (o) =>
        prisma.locationPoint
          .findMany({
            where: { userId: o.user.id, at: { gte: start, lt: end } },
            orderBy: { at: "asc" },
            take: READ_POINTS,
            select: { at: true, lat: true, lng: true, speed: true, accuracyM: true },
          })
          .then((r) => thinDay(r as TogetherPt[], MAX_POINTS)),
    ),
  );
  for (const it of drives) {
    if (it.kind === "stop") continue;
    const a = Date.parse(it.start) - 60_000;
    const b = Date.parse(it.end) + 60_000;
    const mine = points.filter((p) => p.at.getTime() >= a && p.at.getTime() <= b);
    const names = others.flatMap((o, i) => {
      const theirs = tracks[i].filter((p) => p.at.getTime() >= a && p.at.getTime() <= b);
      return theirs.length > 0 && rodeTogether(mine, theirs) ? [o.user.displayName || o.user.name] : [];
    });
    if (names.length) it.with = names;
  }
}

/** `snap: false` (v0.795, the visit snapshot) skips Google road-snapping. */
export async function loadDay(
  userId: string,
  dateISO: string,
  opts: { names: boolean; snap?: boolean; fixes?: Map<string, TrackFix> },
): Promise<DayData> {
  const tz = householdTz();
  const start = dayStart(dateISO, tz);
  const end = dayEnd(dateISO, tz);

  const known = await knownPlaces(userId);
  const [dayPoints, dayBefore, key, spillIn, spillOut] = await Promise.all([
    prisma.locationPoint
      .findMany({
        where: { userId, at: { gte: start, lt: end } },
        orderBy: { at: "asc" },
        take: READ_POINTS,
        select: SELECT,
      })
      .then((r) => thinDay(r as DayPoint[], MAX_POINTS)),
    prisma.locationPoint.findFirst({
      where: { userId, at: { lt: start } },
      orderBy: { at: "desc" },
      select: SELECT,
    }) as Promise<DayPoint | null>,
    getSetting(PLACES_LOOKUP_KEY),
    // A drive from the day before that ran past midnight (v0.876.5): this
    // day starts where it ended.
    spillAfter(userId, start, known),
    // This day's drive still going at midnight: it ends where it ended.
    end.getTime() <= Date.now() ? spillAfter(userId, end, known) : Promise.resolve(null),
  ]);
  const arrivedAt = spillIn?.arrival.getTime() ?? null;
  const points = [
    ...(arrivedAt == null ? dayPoints : dayPoints.filter((p) => p.at.getTime() >= arrivedAt)),
    ...(spillOut?.points ?? []),
  ];
  // The day starts from the last point before midnight only if it's recent
  // (0.877.0): a phone that was off for days didn't sit there since 12:00 AM,
  // or drive from there.
  const recentBefore = dayBefore && start.getTime() - dayBefore.at.getTime() <= BEFORE_MAX_MS ? dayBefore : null;
  const before = arrivedAt == null ? recentBefore : (spillIn!.points.filter((p) => p.at.getTime() < arrivedAt).at(-1) ?? recentBefore);

  const editRows = (await prisma.placesStopEdit.findMany({
    where: { userId, at: { gte: start, lt: end } },
    orderBy: { at: "asc" },
    select: { id: true, kind: true, at: true, lat: true, lng: true, name: true, address: true, createdAt: true },
  })) as {
    id: string;
    kind: string;
    at: Date;
    lat: number | null;
    lng: number | null;
    name: string | null;
    address: string | null;
    createdAt: Date;
  }[];
  const editedAt = new Map(editRows.map((e) => [e.id, e.createdAt.getTime()]));
  const edits: StopEdit[] = editRows.flatMap((e): StopEdit[] =>
    e.kind === "remove"
      ? [{ id: e.id, kind: "remove", at: e.at }]
      : e.kind === "add" && e.lat != null && e.lng != null
        ? [{ id: e.id, kind: "add", at: e.at, lat: e.lat, lng: e.lng, name: e.name, address: e.address }]
        : [],
  );
  const now = Date.now();
  const edited = applyEdits(planDay(points, start, before, known, now), edits);
  const plan = edited.plan;
  const centers = await zoneCenters();
  // A backpacking trip day (v0.778): walking is hiking, long stops are camp.
  const trip = (await tripDaysFor(userId, dateISO, dateISO)).length > 0;
  const items: DayItem[] = [];
  let n = 0;

  for (let i = 0; i < plan.items.length; i++) {
    const it = plan.items[i];
    if (it.kind === "stop") {
      n++;
      const added = "editId" in it ? (it as AddedStop) : null;
      // In a zone by its points, or (v0.813.2) a few metres from a zone's
      // centre when the phone didn't report one.
      const zone = it.zone ?? (added ? null : zoneNear(centers, { lat: it.lat, lng: it.lng }));
      // A stop inside a zone is pinned at the zone's centre.
      const centre = zone ? centers.get(zone) : undefined;
      const lat = centre?.lat ?? it.lat;
      const lng = centre?.lng ?? it.lng;
      items.push({
        kind: "stop",
        n,
        start: it.start.toISOString(),
        end: it.end.toISOString(),
        lat,
        lng,
        place: added?.name
          ? { name: added.name, address: shortAddress(added.address), kind: "saved" }
          : trip && !added && !zone && it.end.getTime() - it.start.getTime() >= CAMP_MS
            ? { name: "Camp", address: null, kind: "saved" }
            : opts.names
            ? await placeFor(lat, lng, 30, userId, zone)
            : null,
        editId: added?.editId ?? null,
        zone,
        ...("lastSeen" in it && it.lastSeen ? { lastSeen: true } : {}),
        ...(it.start.getTime() >= end.getTime() ? { arrivedNextDay: true } : {}),
        ...(added || (zone ?? "").toLowerCase() === "home" ? {} : stopTrail(points, it.start, it.end, { lat: it.lat, lng: it.lng })),
      });
      continue;
    }
    const leg = it as Leg;
    const settled = i < plan.items.length - 1 && now - leg.end.getTime() > SETTLE_MS;
    const track =
      leg.kind === "drive" && settled && opts.snap !== false
        ? await snappedDrive(key, userId, leg.points)
        : { path: leg.points.map((p) => [p.lat, p.lng] as [number, number]), snapped: false };
    const secs = Math.max(1, (leg.end.getTime() - leg.start.getTime()) / 1000);
    const hiking = trip && leg.kind === "move";
    const motion = hiking
      ? "workout"
      : leg.kind === "drive"
        ? "drive"
        : (leg.distanceM / secs) * MPS_TO_MPH < 5
          ? "walk"
          : "move";
    items.push({
      kind: leg.kind,
      motion,
      ...(hiking ? { activity: "Backpacking" } : {}),
      start: leg.start.toISOString(),
      end: leg.end.toISOString(),
      // Raw reports (off-road, parking lots, walks) are softened for drawing;
      // replay still uses the reports themselves.
      path: track.snapped ? track.path : smoothPath(track.path),
      snapped: track.snapped,
      // Still under way (the day's last item): drawn faded until it ends.
      ...(leg.kind === "drive" && i === plan.items.length - 1 ? { live: true } : {}),
      distanceM: Math.round(leg.distanceM),
      topMph: leg.topMps != null ? Math.round(leg.topMps * MPS_TO_MPH) : null,
      times: leg.points.map((p) => p.at.getTime()),
      raw: leg.points.map((p) => [p.lat, p.lng] as [number, number]),
    });
  }

  // Two stops named the same, with only a short hop between, are one visit
  // (a big store whose two halves fell out as separate stops).
  for (let k = 0; k + 1 < items.length; ) {
    const a = items[k];
    const b = items[k + 1];
    if (a.kind === "stop" && b.kind === "stop" && !a.editId && !b.editId && a.place?.name != null && a.place.name === b.place?.name) {
      items.splice(k, 2, { ...a, end: b.end });
      continue;
    }
    k++;
  }
  for (let k = 0; k + 2 < items.length; ) {
    const a = items[k];
    const leg = items[k + 1];
    const b = items[k + 2];
    const same =
      a.kind === "stop" &&
      b.kind === "stop" &&
      leg.kind !== "stop" &&
      !a.editId &&
      !b.editId &&
      a.place?.name != null &&
      a.place.name === b.place?.name &&
      Date.parse(leg.end) - Date.parse(leg.start) <= 20 * 60_000 &&
      leg.distanceM <= 800;
    if (same && a.kind === "stop" && b.kind === "stop") {
      items.splice(k, 3, { ...a, end: b.end });
      continue;
    }
    k++;
  }
  const tracked = (await prisma.workoutTrack.findMany({
    where: { userId, startAt: { lt: end }, endAt: { gt: start } },
    orderBy: { startAt: "asc" },
    select: { id: true, activity: true, startAt: true, endAt: true, distanceM: true, path: true },
  })) as { id: string; activity: string; startAt: Date; endAt: Date; distanceM: number; path: unknown }[];
  const workouts: (TrackedWorkout & { id: string })[] = tracked.map((w) => ({
    ...w,
    path: Array.isArray(w.path) ? (w.path as [number, number, number][]) : [],
  }));
  // Start or Stop pressed late (v0.818): judged against Home Assistant's own
  // stops, before the workout trims them.
  const fixStops = items.flatMap((it) => (it.kind === "stop" ? [{ start: it.start, end: it.end, lat: it.lat, lng: it.lng, editId: it.editId ?? undefined }] : []));
  const fixes = opts.fixes ?? new Map<string, TrackFix>();
  for (const w of workouts) fixes.set(w.id, trackFix(w, fixStops, points));
  const shown = withWorkouts(items, workouts);
  for (const it of shown) {
    if (it.kind === "stop" || it.motion !== "workout") continue;
    const w = workouts.find((x) => x.startAt.toISOString() === it.start);
    if (!w) continue;
    const f = fixes.get(w.id);
    it.trackId = w.id;
    it.fix = f && (f.start || f.end) ? { start: f.start ? { fromISO: f.start.fromISO, addMin: f.start.addMin, addM: f.start.addM } : null, end: f.end } : null;
  }

  if (opts.names) await markRiders(userId, shown, points, start, end);

  let stopNo = 0;
  for (const it of shown) if (it.kind === "stop") it.n = ++stopNo;

  const removed: DayRemovedStop[] = [];
  // v0.824: "Put back" is offered for a week after a stop was removed; after
  // that it's simply gone from the day.
  for (const r of edited.removed) {
    if (Date.now() - (editedAt.get(r.editId) ?? 0) > REMOVED_SHOWN_MS) continue;
    removed.push({
      editId: r.editId,
      start: r.start.toISOString(),
      end: r.end.toISOString(),
      place: opts.names ? await placeFor(r.lat, r.lng, 30, userId, r.zone) : null,
    });
  }

  const t = totalsOf(plan);
  return {
    removed,
    date: dateISO,
    items: shown,
    lastSeen: before ? { lat: before.lat, lng: before.lng } : dayBefore ? { lat: dayBefore.lat, lng: dayBefore.lng } : null,
    totals: {
      miles: Math.round((t.distanceM / 1609.344) * 10) / 10,
      driveMin: Math.round(t.driveMs / 60_000),
      topMph: t.topMps != null ? Math.round(t.topMps * MPS_TO_MPH) : null,
      stops: stopNo,
    },
  };
}

/** Where someone moved while stopped (v0.818.4) — between buildings at
 *  church, round a park — when the phone reported enough to show it: five
 *  sharp points or more reaching 40 m from the stop. Home is left out (the
 *  house isn't news); at most 400 points. */
function stopTrail(
  points: { at: Date; lat: number; lng: number; accuracyM: number | null }[],
  from: Date,
  to: Date,
  at: { lat: number; lng: number },
): { trail?: [number, number][] } {
  const inside = points.filter((p) => p.at >= from && p.at <= to && (p.accuracyM == null || p.accuracyM <= 50));
  if (inside.length < 5 || !inside.some((p) => metres(p, at) >= 40)) return {};
  const step = Math.ceil(inside.length / 400);
  return { trail: inside.filter((_, i) => i % step === 0).map((p) => [p.lat, p.lng]) };
}
