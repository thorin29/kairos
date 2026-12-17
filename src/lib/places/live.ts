import "server-only";
import { onTripToday } from "@/lib/workouts/backpacking-trips";
import { zoneLook } from "@/lib/places/zones-look";
import { AWAY_COLOR } from "@/lib/places/zone-colors";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { PLACES_MAP_ID, PLACES_MAP_KEY } from "@/lib/places/config";
import { metres, motionOf, presenceOf, STALE_MS, type TimedPt } from "@/lib/places/geo";
import { resolvePlace, type PlaceLabel } from "@/lib/places/resolve";
import { trustedSpeed } from "@/lib/places/speed-check";
import { MPS_TO_MPH } from "@/lib/places/day";
import { APP_SOURCE_MS, fenceZones, zoneCenters } from "@/lib/places/zones";
import { groupsOf, posAt, rodeTogether, type TogetherPt } from "@/lib/places/together";

type Row = TimedPt & {
  battery: number | null;
  zone: string | null;
  source: string | null;
  activity: string | null;
};

/** The live card's icon from the app's own read (v0.819). */
function appMotion(activity: string | null): LivePerson["motion"] {
  if (activity === "walking" || activity === "running") return "walk";
  if (activity === "driving") return "drive";
  if (activity === "riding") return "move";
  return null;
}

/**
 * Everyone's current position for the Places page and the phone's API: the
 * newest point, whether they're moving, since when they've been where they
 * are, and that spot's name. Names are memoised briefly per spot, so polling
 * browsers cost a couple of small queries, never a Google call.
 */

export type { LivePerson, WaitingPerson, LiveData } from "@/lib/places/live-types";
import type { LivePerson, WaitingPerson, LiveData } from "@/lib/places/live-types";

const RECENT_MS = 24 * 60 * 60_000;
const RECENT_POINTS = 300;
const MEMO_MS = 10 * 60_000;
const QUIET_MOVING_MS = 10 * 60_000;
/** Riding together (v0.861): judged on the last 10 minutes of each track,
 *  and apart again once their newest spots are this far apart. */
const TOGETHER_MS = 10 * 60_000;
const APART_M = 500;
const memo = new Map<string, { label: PlaceLabel; at: number }>();

/** Forget memoised names (after the family names or corrects a place). */
export function bustPlaceMemo(): void {
  memo.clear();
}

export async function placeFor(
  lat: number,
  lng: number,
  accuracyM: number | null,
  userId: string | null,
  zone: string | null = null,
): Promise<PlaceLabel> {
  const k = `${userId ?? "-"}:${zone ?? ""}:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const hit = memo.get(k);
  const now = Date.now();
  if (hit && now - hit.at < MEMO_MS) return hit.label;
  const label = await resolvePlace({ lat, lng, accuracyM }, userId, zone);
  memo.set(k, { label, at: now });
  if (memo.size > 500) {
    for (const [key, v] of memo) if (now - v.at >= MEMO_MS) memo.delete(key);
  }
  return label;
}

/**
 * Phones that share from the Kairos app (an app point in the last day): go
 * live while the map is open (v0.821). Not someone resting in a quiet zone
 * (v0.821.1): their newest point is in a zone not tracked inside and their
 * phone checked in within 35 minutes, so where they are is already known and
 * the phone itself says when they leave. Never holds up the map.
 */
let lastWake = 0;
const WAKE_EVERY_MS = 30_000;

async function wakeSharers(userIds: string[]): Promise<void> {
  // v0.825.1: at most every 30 s (pingLive holds each phone to 90 s anyway),
  // and one indexed lookup per person. It used to scan every location point
  // of the last day on each map refresh, which slowed the whole site.
  const now = Date.now();
  if (now - lastWake < WAKE_EVERY_MS || userIds.length === 0) return;
  lastWake = now;
  const since = new Date(now - 86_400_000);
  const [rows, zones] = await Promise.all([
    Promise.all(
      userIds.map(
        (userId) =>
          prisma.locationPoint.findFirst({
            where: { userId, source: "app", at: { gte: since } },
            orderBy: { at: "desc" },
            select: { userId: true, zone: true, at: true },
          }) as Promise<{
            userId: string;
            zone: string | null;
            at: Date;
          } | null>,
      ),
    ),
    fenceZones(),
  ]);
  const quiet = new Set(zones.filter((z) => !z.trackInside).map((z) => z.name));
  const wake = rows
    .filter((r): r is { userId: string; zone: string | null; at: Date } => r != null)
    .filter((r) => !(r.zone && quiet.has(r.zone) && now - r.at.getTime() < 35 * 60_000))
    .map((r) => r.userId);
  const { pingLive } = await import("@/lib/push");
  await pingLive(wake);
}

/**
 * Everyone's current position. `wake` (v0.876.13): someone is looking at the
 * map right now, so the sharing phones go live. It used to wake them on every
 * load, so a map left open on a tablet kept every phone's GPS on all day.
 */
export async function loadLive(opts: { wake?: boolean } = {}): Promise<LiveData> {
  const tracked = (await prisma.placesPerson.findMany({
    select: {
      sharingOffAt: true,
      user: {
        select: {
          id: true,
          name: true,
          displayName: true,
          color: true,
          avatarPath: true,
          avatarPosition: true,
          isActive: true,
          sortOrder: true,
        },
      },
    },
  })) as {
    sharingOffAt: Date | null;
    user: {
      id: string;
      name: string;
      displayName: string | null;
      color: string;
      avatarPath: string | null;
      avatarPosition: string;
      isActive: boolean;
      sortOrder: number;
    };
  }[];
  const offAt = new Map(tracked.filter((t) => t.sharingOffAt).map((t) => [t.user.id, t.sharingOffAt as Date]));
  const users = tracked
    .map((t) => t.user)
    .filter((u) => u.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  if (opts.wake) void wakeSharers(users.filter((u) => !offAt.has(u.id)).map((u) => u.id)).catch(() => undefined);

  const now = Date.now();
  const [centers, onTrip] = await Promise.all([zoneCenters(), onTripToday(users.map((u) => u.id))]);
  // Everyone at once (v0.826.1): a refresh takes as long as the slowest
  // person, not all of them added up. Order is kept.
  const one = async (
    u: (typeof users)[number],
  ): Promise<{ person: LivePerson; track: TogetherPt[] } | { waiting: WaitingPerson }> => {
    const base = {
      id: u.id,
      name: u.displayName || u.name,
      color: u.color,
      avatarPath: u.avatarPath,
      avatarPosition: u.avatarPosition,
    };
    let rows = (await prisma.locationPoint.findMany({
      where: { userId: u.id, at: { gte: new Date(now - RECENT_MS) } },
      orderBy: { at: "desc" },
      take: RECENT_POINTS,
      select: {
        at: true,
        lat: true,
        lng: true,
        accuracyM: true,
        speed: true,
        battery: true,
        zone: true,
        source: true,
        activity: true,
      },
    })) as Row[];
    if (rows.length === 0) {
      // Quiet for a day: the newest point ever is still where they are.
      rows = (await prisma.locationPoint.findMany({
        where: { userId: u.id },
        orderBy: { at: "desc" },
        take: 1,
        select: {
          at: true,
          lat: true,
          lng: true,
          accuracyM: true,
          speed: true,
          battery: true,
          zone: true,
          source: true,
          activity: true,
        },
      })) as Row[];
    }
    // The Kairos app is sending (v0.819): its points only, so Home
    // Assistant's older or fuzzier ones don't pull the marker about.
    if (rows[0]?.source === "app" || rows.some((r) => r.source === "app" && now - r.at.getTime() <= APP_SOURCE_MS)) {
      rows = rows.filter((r) => r.source === "app");
    }
    const pres = presenceOf(rows);
    if (!pres) return { waiting: base };
    const latest = rows[0];
    // Sharing switched off (0.877.0): their last spot, greyed, never "moving".
    const off = offAt.get(u.id);
    if (off) {
      pres.moving = false;
      if (!pres.since) pres.since = latest.at;
    }
    // A phone that went quiet while moving (a slow-updating phone, a dead
    // battery) isn't still going 51 mph: after 10 minutes it's "last seen"
    // there, not driving (v0.776).
    if (pres.moving && now - latest.at.getTime() > QUIET_MOVING_MS) {
      pres.moving = false;
      pres.since = latest.at;
    }
    // The app says it's still (v0.819): settled, whatever the GPS wobble.
    if (latest.activity === "still" && pres.moving) {
      pres.moving = false;
      if (!pres.since) pres.since = latest.at;
    }
    // Inside a Home Assistant zone and not going anywhere fast: they're there,
    // whatever the GPS wobble says; "since" runs back through the same zone.
    if (latest.zone && (latest.speed == null || latest.speed < 3)) {
      let since = latest.at;
      for (const r of rows.slice(1)) {
        if (r.zone !== latest.zone) break;
        since = r.at;
      }
      pres.moving = false;
      if (!pres.since || since < pres.since) pres.since = since;
    }
    // Settled at Home: drawn at its centre, so the family there stacks. Any
    // other zone (v0.818.3) — a church with several buildings, a park — draws
    // each person where their phone is: still "at Church", but spread out as
    // they really are. Markers that truly overlap still group by zoom.
    const centre = !pres.moving && latest.zone && latest.zone.toLowerCase() === "home" ? centers.get(latest.zone) : undefined;
    const lat = centre?.lat ?? latest.lat;
    const lng = centre?.lng ?? latest.lng;
    const place = pres.moving ? null : await placeFor(lat, lng, latest.accuracyM, u.id, latest.zone);
    const inZone = !pres.moving && latest.zone ? latest.zone : null;
    const look = inZone ? { ...(await zoneLook(inZone)), zone: inZone } : { color: AWAY_COLOR, icon: null, zone: null };
    return {
      person: {
        ...base,
        lat,
        lng,
        accuracyM: latest.accuracyM,
        at: latest.at.toISOString(),
        battery: latest.battery,
        // Only a speed that fits where the phone went (v0.835); rows are newest
        // first, the check wants oldest first.
        mph: pres.moving ? mphOf(trustedSpeed([...rows].reverse(), rows.length - 1)) : null,
        motion: pres.moving ? (appMotion(latest.activity) ?? motionOf(rows)) : null,
        moving: pres.moving,
        since: pres.since ? pres.since.toISOString() : null,
        stale: !off && now - latest.at.getTime() > STALE_MS,
        ...(off ? { sharingOff: off.toISOString() } : {}),
        place,
        ...(onTrip.has(u.id) ? { backpacking: true } : {}),
        look,
      },
      // Oldest first, for riding-together (v0.861).
      track: pres.moving ? rows.filter((r) => now - r.at.getTime() <= TOGETHER_MS).reverse() : [],
    };
  };
  const { activeSos } = await import("@/lib/places/sos");
  const [results, sos] = await Promise.all([Promise.all(users.map(one)), activeSos()]);
  const people: LivePerson[] = [];
  const waiting: WaitingPerson[] = [];
  const tracks = new Map<string, TogetherPt[]>();
  for (const r of results) {
    if ("person" in r) {
      people.push(r.person);
      tracks.set(r.person.id, r.track);
    } else waiting.push(r.waiting);
  }
  rideTogether(people, tracks);
  // Open SOSes (v0.825): the red card at the top of the map.
  return { people, waiting, asOf: new Date(now).toISOString(), sos };
}

/**
 * Riding together (v0.861): people moving in the same car are drawn as one,
 * at the freshest phone's spot and speed, each card saying who they're with.
 * Worked out fresh on every refresh, so once one stops or they part ways,
 * they're apart again.
 */
function rideTogether(people: LivePerson[], tracks: Map<string, TogetherPt[]>): void {
  const by = new Map(people.map((p) => [p.id, p]));
  const moving = people.filter((p) => p.moving && !p.stale && (tracks.get(p.id)?.length ?? 0) > 0).map((p) => p.id);
  const close = (a: string, b: string): boolean => {
    const ta = tracks.get(a)!;
    const tb = tracks.get(b)!;
    if (!rodeTogether(ta, tb)) return false;
    // Still together now: the newer phone's spot against where the other was then.
    const [newer, other] = ta.at(-1)!.at >= tb.at(-1)!.at ? [ta, tb] : [tb, ta];
    const last = newer.at(-1)!;
    const there = posAt(other, last.at.getTime()) ?? other.at(-1)!;
    return metres(last, there) <= APART_M;
  };
  for (const group of groupsOf(moving, close)) {
    const members = group.map((id) => by.get(id)!);
    const lead = members.reduce((a, b) => (b.at > a.at ? b : a));
    for (const m of members) {
      Object.assign(m, {
        lat: lead.lat,
        lng: lead.lng,
        accuracyM: lead.accuracyM,
        at: lead.at,
        mph: lead.mph,
        motion: lead.motion,
        with: members.filter((o) => o.id !== m.id).map((o) => o.name),
      });
    }
  }
}

/** What the browser map needs from settings. Null = Places isn't set up. */
export async function mapConfig(): Promise<{
  mapKey: string;
  mapId: string;
} | null> {
  const [mapKey, mapId] = await Promise.all([getSetting(PLACES_MAP_KEY), getSetting(PLACES_MAP_ID)]);
  return mapKey && mapId ? { mapKey, mapId } : null;
}

/** Places shows in the nav once the map is configured and someone is tracked. */
export async function placesEnabled(): Promise<boolean> {
  const [cfg, n] = await Promise.all([mapConfig(), prisma.placesPerson.count()]);
  return cfg != null && n > 0;
}

const mphOf = (mps: number | null) => (mps == null ? null : Math.round(mps * MPS_TO_MPH));
