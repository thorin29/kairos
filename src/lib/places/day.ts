/**
 * A person's day from their location points: stops and the trips between
 * them. Pure — the History page, today's tracks on the map and the tests all
 * use this one implementation.
 *
 *   stop  = stayed within STAY_RADIUS_M for at least STOP_MIN_MS
 *   drive = a trip averaging DRIVE_AVG_MPS or with a reported speed of
 *           DRIVE_TOP_MPS or more
 *   move  = any other trip (walking, a run, a trail) — drawn as recorded
 */
import { metres, STAY_RADIUS_M } from "@/lib/places/geo";
import { topTrustedSpeed, withoutSpikes } from "@/lib/places/speed-check";

export type DayPoint = {
  at: Date;
  lat: number;
  lng: number;
  accuracyM: number | null;
  /** Metres per second, as Home Assistant sends it. */
  speed: number | null;
  /** Home Assistant zone, when known. */
  zone?: string | null;
  /** Direction of travel in degrees, when the phone reports it. */
  courseDeg?: number | null;
  /** "phone": the Kairos app's own GPS on a trip (v0.779), "app": its
   *  everyday sharing (v0.819); else Home Assistant. */
  source?: string | null;
  /** What the app worked out the phone was doing (v0.819). */
  activity?: string | null;
};

const fromPhone = (p: DayPoint) => p.source === "phone" || p.source === "app";

/** Home Assistant reports this close to one of the phone's own are dropped. */
const PHONE_COVERS_MS = 5 * 60_000;

/**
 * Where the Kairos app was recording with the phone's GPS (a backpacking
 * trip, v0.779, or everyday sharing, v0.819), its points are the better ones:
 * Home Assistant's within 5 minutes of one are left out. Oldest first in,
 * oldest first out.
 */
export function preferPhone(points: DayPoint[]): DayPoint[] {
  const phone = points.filter(fromPhone).map((p) => p.at.getTime());
  if (phone.length === 0) return points;
  let j = 0;
  return points.filter((p) => {
    if (fromPhone(p)) return true;
    const t = p.at.getTime();
    while (j < phone.length - 1 && phone[j + 1] <= t) j++;
    const near = Math.min(Math.abs(phone[j] - t), j + 1 < phone.length ? Math.abs(phone[j + 1] - t) : Infinity);
    return near > PHONE_COVERS_MS;
  });
}

export type Stop = {
  kind: "stop";
  start: Date;
  end: Date;
  lat: number;
  lng: number;
  /** The Home Assistant zone most of the stop's reports were in, if any. */
  zone: string | null;
  /** The phone went quiet here mid-trip (v0.777): where they were last seen. */
  lastSeen?: boolean;
};

/** About 7 mph: faster than anyone walks around a house. */
const MOVING_MPS = 3;
/** A point sent while the car was still moving: arriving, parking. */
const onTheMove = (p: DayPoint) => p.activity === "driving" || p.activity === "riding" || (p.speed ?? 0) >= MOVING_MPS;

/**
 * The zone most of a stop's resting points were in (0.879.4). A stop takes
 * in the last stretch of the drive that ended it: pulling onto the street,
 * the driveway. Those points are out on the road and never in Home, and they
 * outvoted the few the phone sends once it's resting at home (asleep on
 * Wi-Fi, it sends one every 30 minutes). So the points sent while moving
 * don't vote when there are resting ones.
 */
function mainZone(points: DayPoint[]): string | null {
  const resting = points.filter((p) => !onTheMove(p));
  const voters = resting.length > 0 ? resting : points;
  const count = new Map<string, number>();
  for (const p of voters) if (p.zone) count.set(p.zone, (count.get(p.zone) ?? 0) + 1);
  let best: string | null = null;
  let n = 0;
  for (const [z, c] of count) if (c > n) [best, n] = [z, c];
  return best && n * 2 >= voters.length ? best : null;
}

export type Leg = {
  kind: "drive" | "move";
  start: Date;
  end: Date;
  points: DayPoint[];
  distanceM: number;
  /** Fastest moment in m/s (reported speed, else a careful estimate). */
  topMps: number | null;
};

export type DayPlan = { items: (Stop | Leg)[] };

export const STOP_MIN_MS = 5 * 60_000;
/** Points fuzzier than this are left out of paths and stops. */
export const MAX_ACCURACY_M = 250;
export const DRIVE_AVG_MPS = 3.5; // ≈ 8 mph
const DRIVE_TOP_MPS = 6; // ≈ 13 mph
/** Only trust a speed worked out from two points when both are this sharp. */
const SHARP_M = 50;
/** A trip with a gap this long between two reports: the phone went quiet on
 *  the way (Home Assistant often sends nothing while driving). */
const QUIET_GAP_MS = 5 * 60_000;
/** Over such a gap, a trip averaging this (≈ 4.3 mph, past a fast walk) over
 *  1.5 km or more was a vehicle: the time includes the wait before leaving,
 *  so the real pace was faster still (v0.790). */
const QUIET_DRIVE_MPS = 1.9;
const QUIET_MIN_M = 1_500;

export const MPS_TO_MPH = 2.23694;

function centroid(points: DayPoint[]): { lat: number; lng: number } {
  const n = points.length;
  return {
    lat: points.reduce((s, p) => s + p.lat, 0) / n,
    lng: points.reduce((s, p) => s + p.lng, 0) / n,
  };
}

function pathMetres(points: DayPoint[]): number {
  let d = 0;
  for (let i = 1; i < points.length; i++) d += metres(points[i - 1], points[i]);
  return d;
}

function topSpeed(points: DayPoint[]): number | null {
  // Only speeds that agree with where the phone went (v0.835): a parked phone
  // with one bad fix read as 99 mph.
  let reported = topTrustedSpeed(points);
  if (reported != null && reported > 0) return reported;
  // A phone that only ever said 0 hasn't told us a speed.
  reported = null;
  // No speed from the phone: the median of point-to-point speeds between sharp
  // fixes (one GPS jump can't fake a top speed).
  const est: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const s = (b.at.getTime() - a.at.getTime()) / 1000;
    if (s <= 0 || (a.accuracyM ?? 0) > SHARP_M || (b.accuracyM ?? 0) > SHARP_M) continue;
    est.push(metres(a, b) / s);
  }
  // A median of one or two jumps is still a jump (v0.835): three at least.
  if (est.length < 3) return reported;
  est.sort((x, y) => x - y);
  return est[Math.floor(est.length / 2)];
}

function legOf(points: DayPoint[]): Leg {
  const start = points[0].at;
  const end = points[points.length - 1].at;
  const distanceM = pathMetres(points);
  const secs = Math.max(1, (end.getTime() - start.getTime()) / 1000);
  let top = topSpeed(points);
  let quiet = false;
  for (let i = 1; i < points.length; i++) {
    if (points[i].at.getTime() - points[i - 1].at.getTime() >= QUIET_GAP_MS) quiet = true;
  }
  const quietDrive = quiet && distanceM >= QUIET_MIN_M && distanceM / secs >= QUIET_DRIVE_MPS;
  // Over a quiet gap a two-point estimate is just the average, not a top speed.
  if (quietDrive && !points.some((p) => p.speed != null && p.speed > 0)) top = null;
  let drive = quietDrive || distanceM / secs >= DRIVE_AVG_MPS || (top != null && top >= DRIVE_TOP_MPS);
  // The app's own read (v0.819): steps mean on foot, however slow the traffic
  // or quick the jog; driving without steps means a vehicle.
  const told = activityOf(points);
  if (told === "foot") drive = false;
  else if (told === "vehicle") drive = true;
  return { kind: drive ? "drive" : "move", start, end, points, distanceM, topMps: top };
}

/** A trip's kind from the app's labels (v0.819): "foot" when most labelled
 *  points were walking or running, "vehicle" when most were driving, else
 *  null (no labels, or riding — a bike and slow traffic look alike). Needs
 *  at least three labelled moving points. */
export function activityOf(points: DayPoint[]): "foot" | "vehicle" | null {
  let foot = 0;
  let vehicle = 0;
  let moving = 0;
  for (const p of points) {
    if (!p.activity || p.activity === "still") continue;
    moving++;
    if (p.activity === "walking" || p.activity === "running") foot++;
    else if (p.activity === "driving") vehicle++;
  }
  if (moving < 3) return null;
  if (foot * 2 > moving) return "foot";
  if (vehicle * 2 > moving) return "vehicle";
  return null;
}

/**
 * Stops and trips for one day. `points` must be oldest first. Pass the last
 * point from before the day as `before` (with its time) so a day that starts
 * at home begins with a stop from `dayStart`.
 */
/** A place the family knows (a saved address, a named spot): a short stop
 *  there still counts (a drop-off at the rink). */
export type KnownPlace = { lat: number; lng: number; radiusM: number };

/** Inside a Home Assistant zone or at a known place, this long is a stop. */
const KNOWN_STOP_MS = 60_000;
/** A trip whose phone has said nothing for this long has ended where it was
 *  last heard from (a phone that stops reporting once parked). */
export const QUIET_END_MS = 10 * 60_000;

function atKnownPlace(cluster: DayPoint[], known: KnownPlace[]): boolean {
  const zoned = cluster.filter((p) => p.zone).length;
  if (zoned >= 2 && mainZone(cluster)) return true;
  const c = centroid(cluster);
  return known.some((k) => metres(c, k) <= k.radiusM);
}

/** A slow walk (a dog that sniffs every mailbox) can stay inside the stop
 *  radius for five minutes. The phone's own speed tells: at a real stop it
 *  reads 0 nearly every time; walking outdoors it reads 1 m/s on 40% of
 *  reports or more (58% on the walk this came from, v0.815.1). Only outdoor-sharp fixes count (indoors, in a
 *  big store, they're fuzzier), at least four, and never in a zone or at a
 *  known place, where standing about is a stop anyway. */
const WALK_SPEED_MPS = 0.95;
const WALK_SHARE = 0.4;
const OUTDOOR_M = 20;
function walkingSlowly(cluster: DayPoint[], known: KnownPlace[]): boolean {
  if (mainZone(cluster) || atKnownPlace(cluster, known)) return false;
  // The app says so (v0.819): walking or running at least 60% of the time,
  // outdoors (a big store's aisles read fuzzier and stay a stop).
  const told = cluster.filter((p) => p.activity);
  if (told.length >= 4) {
    const onFoot = told.filter((p) => p.activity === "walking" || p.activity === "running").length;
    const acc = cluster.map((p) => p.accuracyM ?? Infinity).sort((a, b) => a - b)[Math.floor(cluster.length / 2)];
    if (onFoot >= told.length * 0.6 && acc <= OUTDOOR_M) return true;
  }
  const sharp = cluster.filter((p) => p.speed != null && p.accuracyM != null && p.accuracyM <= OUTDOOR_M);
  if (sharp.length < 4) return false;
  return sharp.filter((p) => (p.speed ?? 0) >= WALK_SPEED_MPS).length >= sharp.length * WALK_SHARE;
}

/** Still moving at driving pace when last heard (v0.876.2): the newest fix
 *  past ≈ 8 mph. Someone who just pulled in has slowed by then. */
function atSpeed(cluster: DayPoint[]): boolean {
  const last = cluster[cluster.length - 1];
  return last.speed != null && last.speed >= DRIVE_AVG_MPS;
}

export function planDay(
  points: DayPoint[],
  dayStart: Date,
  before: DayPoint | null = null,
  known: KnownPlace[] = [],
  /** The time now (ms), so a trip that went quiet can be ended; omit in tests that don't care. */
  now: number | null = null,
): DayPlan {
  // A fix that jumped away and straight back isn't a trip (v0.835).
  const pts = withoutSpikes(preferPhone(points).filter((p) => p.accuracyM == null || p.accuracyM <= MAX_ACCURACY_M));
  if (before && (before.accuracyM == null || before.accuracyM <= MAX_ACCURACY_M)) {
    pts.unshift({ ...before, at: dayStart });
  }
  const items: (Stop | Leg)[] = [];
  let trip: DayPoint[] = [];
  let i = 0;
  while (i < pts.length) {
    let j = i + 1;
    while (j < pts.length && metres(pts[j], pts[i]) <= STAY_RADIUS_M) j++;
    const cluster = pts.slice(i, j);
    const span = cluster[cluster.length - 1].at.getTime() - cluster[0].at.getTime();
    const lastOfDay = j >= pts.length;
    // The newest place someone is still at counts as a stop even if short.
    const isStop =
      (span >= STOP_MIN_MS && !walkingSlowly(cluster, known)) ||
      // Not a drive cut off by midnight (v0.876.2): still moving at speed in the
      // day's last seconds made a stop in the middle of the road.
      (lastOfDay && cluster.length >= 2 && items.length > 0 && span > 0 && !atSpeed(cluster)) ||
      // A quick stop at a zone or known place (a drop-off), but not just
      // driving through it: at least a minute, two reports, nobody speeding.
      (span >= KNOWN_STOP_MS &&
        cluster.length >= 2 &&
        cluster.every((p) => p.speed == null || p.speed < DRIVE_AVG_MPS) &&
        atKnownPlace(cluster, known));
    if (isStop) {
      if (trip.length > 0) {
        // The trip runs from the last stop's final point to this stop's first.
        const prevStop = items[items.length - 1];
        const lead = prevStop && prevStop.kind === "stop" ? [leadPoint(prevStop, trip[0])] : [];
        const legPts = [...lead, ...trip, cluster[0]];
        if (legPts.length >= 2) items.push(legOf(legPts));
        trip = [];
      } else {
        // No reports at all between two stops far apart (v0.790): the phone
        // was quiet the whole way. It's still a trip, from leaving one to
        // reaching the other, so it's counted and drawn (a drive goes on roads).
        const prevStop = items[items.length - 1];
        if (prevStop && prevStop.kind === "stop" && metres(prevStop, cluster[0]) >= QUIET_MIN_M) {
          items.push(legOf([{ ...cluster[0], lat: prevStop.lat, lng: prevStop.lng, at: prevStop.end, speed: null }, cluster[0]]));
        }
      }
      // Where they rested, not the drive in (0.879.5): the street points of
      // pulling in pulled the middle across the road.
      const resting = cluster.filter((p) => !onTheMove(p));
      const c = centroid(resting.length > 0 ? resting : cluster);
      items.push({
        kind: "stop",
        start: cluster[0].at,
        end: cluster[cluster.length - 1].at,
        lat: c.lat,
        lng: c.lng,
        zone: mainZone(cluster),
      });
      i = j;
    } else {
      trip.push(pts[i]);
      i++;
    }
  }
  if (trip.length > 0) {
    const prevStop = items[items.length - 1];
    const lead = prevStop && prevStop.kind === "stop" ? [leadPoint(prevStop, trip[0])] : [];
    const legPts = [...lead, ...trip];
    if (legPts.length >= 2) items.push(legOf(legPts));
    // Nothing heard for a while: the trip is over, ending where the phone was
    // last heard from, so it's drawn on roads and the place gets a name.
    const last = trip[trip.length - 1];
    if (legPts.length >= 2 && now != null && now - last.at.getTime() >= QUIET_END_MS) {
      items.push({ kind: "stop", start: last.at, end: last.at, lat: last.lat, lng: last.lng, zone: last.zone ?? null, lastSeen: true });
    }
  }
  return { items: mergeNearbyStops(items) };
}

/** Two stops this close, with only a short slow wander between them, are one
 *  visit (GPS drifting inside a big store, walking to the next shop). */
const MERGE_STOPS_M = 160;
const MERGE_GAP_MS = 12 * 60_000;
const MERGE_WANDER_M = 300;

export function mergeNearbyStops(items: (Stop | Leg)[]): (Stop | Leg)[] {
  const out = [...items];
  const join = (a: Stop, b: Stop): Stop => {
    // Keep the spot of the longer half; the visit runs from first to last.
    const longer = a.end.getTime() - a.start.getTime() >= b.end.getTime() - b.start.getTime() ? a : b;
    return {
      kind: "stop",
      start: a.start,
      end: b.end,
      lat: longer.lat,
      lng: longer.lng,
      zone: a.zone ?? b.zone,
      ...(b.lastSeen ? { lastSeen: true } : {}),
    };
  };
  // Back-to-back stops (no trip between) that close together.
  for (let k = 0; k + 1 < out.length; ) {
    const a = out[k];
    const b = out[k + 1];
    if (
      a.kind === "stop" &&
      b.kind === "stop" &&
      metres(a, b) <= MERGE_STOPS_M &&
      b.start.getTime() - a.end.getTime() <= MERGE_GAP_MS
    ) {
      out.splice(k, 2, join(a, b));
      continue;
    }
    k++;
  }
  for (let k = 0; k + 2 < out.length; ) {
    const a = out[k];
    const leg = out[k + 1];
    const b = out[k + 2];
    const wander =
      leg.kind !== "stop" &&
      leg.kind === "move" &&
      (leg.topMps == null || leg.topMps < DRIVE_TOP_MPS) &&
      leg.end.getTime() - leg.start.getTime() <= MERGE_GAP_MS &&
      leg.points.every((p) => a.kind === "stop" && metres(p, a) <= MERGE_WANDER_M);
    if (a.kind === "stop" && b.kind === "stop" && wander && metres(a, b) <= MERGE_STOPS_M) {
      out.splice(k, 3, join(a, b));
      continue; // the merged stop may merge with the next one too
    }
    k++;
  }
  return out;
}

/** Softens GPS jitter on a path drawn from raw reports (not on roads): each
 *  inner point moves toward its neighbours; the ends stay put. */
export function smoothPath(path: [number, number][], passes = 2): [number, number][] {
  let p = path;
  for (let n = 0; n < passes && p.length > 2; n++) {
    p = p.map((pt, i) =>
      i === 0 || i === p.length - 1
        ? pt
        : ([
            0.25 * p[i - 1][0] + 0.5 * pt[0] + 0.25 * p[i + 1][0],
            0.25 * p[i - 1][1] + 0.5 * pt[1] + 0.25 * p[i + 1][1],
          ] as [number, number]),
    );
  }
  return p;
}

/** Leaving a stop: about this fast for the first stretch out (≈ 18 mph). */
const PULL_AWAY_MPS = 8;
/** A gap this long before the first moving point means the phone was resting
 *  (one point every 30 min at home) when they left. */
const DEPART_GAP_MS = 3 * 60_000;

/**
 * The trip's first point, at the stop it left (0.879.5). A phone resting at
 * home sends a point every 30 minutes, so the stop's last point can be long
 * before they left: the drive started at it, ran 41 minutes when it took 22,
 * and its first stretch had no time to fit a road. When the first moving
 * point comes much later, they left about as long before it as the distance
 * takes at a pull-away pace, and the stop runs until then.
 */
function leadPoint(s: Stop, first: DayPoint): DayPoint {
  let at = s.end.getTime();
  const firstAt = first.at.getTime();
  if (firstAt - at > DEPART_GAP_MS) {
    at = Math.max(at, firstAt - (metres(s, first) / PULL_AWAY_MPS) * 1000);
    s.end = new Date(at);
  }
  return { ...first, lat: s.lat, lng: s.lng, at: new Date(at), speed: null, accuracyM: null, activity: null, zone: s.zone };
}

export type DayTotals = { distanceM: number; driveMs: number; topMps: number | null; stops: number };

export function totalsOf(plan: DayPlan): DayTotals {
  let distanceM = 0;
  let driveMs = 0;
  let topMps: number | null = null;
  let stops = 0;
  for (const it of plan.items) {
    if (it.kind === "stop") {
      stops++;
      continue;
    }
    distanceM += it.distanceM;
    if (it.kind === "drive") {
      driveMs += it.end.getTime() - it.start.getTime();
      if (it.topMps != null && (topMps == null || it.topMps > topMps)) topMps = it.topMps;
    }
  }
  return { distanceM, driveMs, topMps, stops };
}

/**
 * Whether Google's road-snapped path is believable: each original point's
 * snapped spot should be close by. Off-road or in a car park, Google drags
 * points onto the nearest road — then the raw points are the truth.
 */
export function snapLooksRight(offsetsM: number[]): boolean {
  if (offsetsM.length === 0) return false;
  const s = [...offsetsM].sort((a, b) => a - b);
  const median = s[Math.floor(s.length / 2)];
  const far = s.filter((d) => d > 60).length / s.length;
  return median <= 35 && far <= 0.3;
}
