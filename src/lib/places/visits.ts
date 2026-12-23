import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { boxAround, metres, shortAddress, type Pt } from "@/lib/places/geo";
import { loadDay } from "@/lib/places/history";
import type { DayStopItem } from "@/lib/places/history-types";
import { nameIndex, nameVisit, type NameIndex, type NameRow, type VisitName } from "@/lib/places/visit-names";
import { placeType, typeLabel, typeRadiusM, type PlacesListRow, type PlaceVisitRow, type VisitSearch } from "@/lib/places/visits-types";
import { getSetting } from "@/lib/settings";

/**
 * Places page (v0.795): every stop is kept as a visit — to a place the family
 * confirmed (PlaceName), a Home Assistant zone, or a spot nobody has confirmed
 * yet (PlaceSpot). Search reads these rows only; it never asks Google.
 *
 * Finished days are written by the background timer, oldest missing first, a
 * few per run, so all past history fills in on its own. Late points or a
 * correction write that day again. A visit stores only the stop (and the
 * spot under it); which confirmed place it is gets decided when it's read
 * (visit-names.ts, 0.885.0), so confirming or changing a place rewrites
 * nothing. Google's name for an unconfirmed spot is kept only
 * while its lookup is under 30 days old (Google's caching limit); confirming
 * makes the family's choice a PlaceName, kept for good.
 */

/** Place sizes on the confirm page: neighbouring shops need Small. */
export const SIZES = { small: 60, normal: 120, large: 250 } as const;
/** Same name this close: the same place saved twice (v0.827). */
const TWIN_M = 150;
/** An unconfirmed stop this close to an existing spot is the same spot. */
const SPOT_M = 50;
/** Google lets its answers be kept 30 days. */
const KEEP_MS = 30 * 24 * 60 * 60_000;
/** Days written per timer run (each reads one person's day). */
const PER_TICK = 6;
const PAGE = 50;

export { pickPlace, EDGE_SLACK_M } from "@/lib/places/visit-names";

/** The newest Google answer for a spot that's still within 30 days. */
async function lookupNear(p: Pt, withinM = 30): Promise<{ name: string | null; address: string | null; placeId: string | null; at: Date } | null> {
  const b = boxAround(p, withinM);
  const rows = (await prisma.placeLookup.findMany({
    where: {
      lat: { gte: b.minLat, lte: b.maxLat },
      lng: { gte: b.minLng, lte: b.maxLng },
      fetchedAt: { gte: new Date(Date.now() - KEEP_MS) },
      source: { not: "none" },
    },
    orderBy: { fetchedAt: "desc" },
    take: 5,
    select: { lat: true, lng: true, name: true, address: true, googlePlaceId: true, fetchedAt: true },
  })) as { lat: number; lng: number; name: string | null; address: string | null; googlePlaceId: string | null; fetchedAt: Date }[];
  const near = rows.filter((r) => metres(p, r) <= withinM).sort((a, b) => metres(p, a) - metres(p, b))[0];
  return near ? { name: near.name, address: near.address, placeId: near.googlePlaceId, at: near.fetchedAt } : null;
}

/**
 * An unnamed spot takes the name Google gave once History or the live map
 * looked it up there (v0.812.1). The overnight snapshot never asks Google
 * itself, so a spot made before anyone opened that day stayed unnamed.
 */
async function nameSpotLater(s: { id: string; lat: number; lng: number }): Promise<{ label: string; address: string | null; labelAt: Date } | null> {
  const g = await lookupNear(s, SPOT_M);
  if (!g?.name) return null;
  await prisma.placeSpot.update({
    where: { id: s.id },
    data: { label: g.name, address: g.address, googlePlaceId: g.placeId, labelAt: g.at },
  });
  return { label: g.name, address: g.address, labelAt: g.at };
}

/** The unconfirmed spot for a stop: the nearest one close by, or a new one. */
async function spotFor(p: Pt, typed: { name: string | null; address: string | null } | null): Promise<string> {
  const b = boxAround(p, SPOT_M);
  const near = (await prisma.placeSpot.findMany({
    where: { lat: { gte: b.minLat, lte: b.maxLat }, lng: { gte: b.minLng, lte: b.maxLng } },
    select: { id: true, lat: true, lng: true, label: true },
  })) as { id: string; lat: number; lng: number; label: string | null }[];
  const hit = near.map((s) => ({ s, d: metres(p, s) })).filter((x) => x.d <= SPOT_M).sort((a, b) => a.d - b.d)[0];
  if (hit) {
    if (typed?.name && !hit.s.label) {
      await prisma.placeSpot.update({ where: { id: hit.s.id }, data: { label: typed.name, address: typed.address, labelAt: null } });
    } else if (!hit.s.label) {
      await nameSpotLater(hit.s);
    }
    return hit.s.id;
  }
  const g = typed?.name ? null : await lookupNear(p);
  const row = await prisma.placeSpot.create({
    data: {
      lat: p.lat,
      lng: p.lng,
      label: typed?.name ?? g?.name ?? null,
      address: typed?.name ? typed.address : (g?.address ?? null),
      googlePlaceId: g?.placeId ?? null,
      // The family typed it (an added stop): theirs to keep.
      labelAt: typed?.name ? null : (g?.at ?? null),
    },
    select: { id: true },
  });
  return row.id;
}

/** Write one person's finished day as visits (again, if it was written). */
export async function snapshotDay(userId: string, dayISO: string): Promise<number> {
  const day = await loadDay(userId, dayISO, { names: false, snap: false });
  // A past-midnight arrival (v0.876.5) is the next day's visit.
  const stops = day.items.filter((i): i is DayStopItem => i.kind === "stop" && !i.lastSeen && !i.arrivedNextDay);
  const dayCol = toDateColumn(dayISO);
  const pinned = (await prisma.placeVisit.findMany({
    where: { userId, day: dayCol, pinned: true },
    select: { arrivedAt: true },
  })) as { arrivedAt: Date }[];

  const rows: {
    userId: string;
    day: Date;
    arrivedAt: Date;
    leftAt: Date;
    lat: number;
    lng: number;
    zone: string | null;
    spotId: string | null;
  }[] = [];
  for (const s of stops) {
    const arrivedAt = new Date(s.start);
    // A visit moved by hand stays as it was.
    if (pinned.some((v) => Math.abs(v.arrivedAt.getTime() - arrivedAt.getTime()) < 10 * 60_000)) continue;
    const p = { lat: s.lat, lng: s.lng };
    // Every stop outside a zone sits on a spot. Whether a confirmed place
    // covers it is decided when it's read (visit-names.ts).
    const typed = s.editId && s.place?.name ? { name: s.place.name, address: s.place.address ?? null } : null;
    rows.push({
      userId,
      day: dayCol,
      arrivedAt,
      leftAt: new Date(s.end),
      lat: s.lat,
      lng: s.lng,
      zone: s.zone ?? null,
      spotId: s.zone ? null : await spotFor(p, typed),
    });
  }
  await prisma.$transaction([
    prisma.placeVisit.deleteMany({ where: { userId, day: dayCol, pinned: false } }),
    prisma.placeVisit.createMany({ data: rows }),
    prisma.placeSnapshot.upsert({
      where: { userId_day: { userId, day: dayCol } },
      create: { userId, day: dayCol },
      update: { takenAt: new Date() },
    }),
  ]);
  return rows.length;
}

/**
 * Points arrived for days already saved (a phone that was offline, or sends
 * in batches, 0.877.0): forget those days so the timer saves them again with
 * everything.
 */
export async function redoDaysFor(userId: string, ats: Date[]): Promise<void> {
  const today = todayISO();
  const days = [...new Set(ats.map((a) => todayISO(a)).filter((d) => d < today))];
  if (days.length === 0) return;
  await prisma.placeSnapshot.deleteMany({ where: { userId, day: { in: days.map(toDateColumn) } } });
}

/** After a correction: write that day again if it's finished; today waits. */
export async function resnapshotAt(userId: string, at: Date): Promise<void> {
  const iso = todayISO(at);
  if (iso >= todayISO()) return;
  try {
    await snapshotDay(userId, iso);
  } catch (e) {
    console.warn(`[visits] resnapshot failed: ${(e as Error).message}`);
  }
}

/** Unconfirmed spots with no visits left, and Google names past 30 days. */
async function tidy(): Promise<void> {
  const cutoff = new Date(Date.now() - KEEP_MS);
  await prisma.placeSpot.updateMany({
    where: { labelAt: { lt: cutoff } },
    data: { label: null, address: null, labelAt: null },
  });
  await prisma.placeSpot.deleteMany({ where: { visits: { none: {} }, createdAt: { lt: new Date(Date.now() - 60 * 60_000) } } });
}

/** Days that failed to write (v0.797): skipped until the server restarts, so
 *  one bad day can't hold up every day after it. The newest error shows on
 *  Admin → Family map. */
const failed = new Set<string>();
let lastError: { day: string; message: string; at: string } | null = null;
export const visitError = () => lastError;

/** The background timer's share: a few unwritten finished days per run. */
/** The whole history is walked once a day; other runs look back two weeks,
 *  which covers late points (taken up to 7 days back) re-opening a day
 *  (0.877.2). Tidying is hourly. */
let fullWalkOn: string | null = null;
let tidiedAt = 0;
const RECENT_DAYS = 14;

export async function snapshotTick(): Promise<void> {
  if (Date.now() - tidiedAt >= 60 * 60_000) {
    await tidy();
    tidiedAt = Date.now();
  }
  const today = todayISO();
  const full = fullWalkOn !== today;
  const from = addDays(today, -RECENT_DAYS);
  const people = (await prisma.placesPerson.findMany({ select: { userId: true } })) as { userId: string }[];
  let budget = PER_TICK;
  for (const { userId } of people) {
    if (budget <= 0) break;
    const first = (await prisma.locationPoint.findFirst({
      where: { userId },
      orderBy: { at: "asc" },
      select: { at: true },
    })) as { at: Date } | null;
    if (!first) continue;
    const start = full || todayISO(first.at) > from ? todayISO(first.at) : from;
    const done = new Set(
      (
        (await prisma.placeSnapshot.findMany({
          where: { userId, day: { gte: toDateColumn(start) } },
          select: { day: true },
        })) as { day: Date }[]
      ).map((r) => fromDateColumn(r.day)),
    );
    for (let d = start; d < today && budget > 0; d = addDays(d, 1)) {
      if (done.has(d) || failed.has(`${userId}:${d}`)) continue;
      budget--;
      try {
        await snapshotDay(userId, d);
      } catch (e) {
        failed.add(`${userId}:${d}`);
        lastError = { day: d, message: (e as Error).message.slice(0, 300), at: new Date().toISOString() };
        console.warn(`[visits] ${d} failed: ${lastError.message}`);
      }
    }
  }
  // A full walk that finished (budget left over) isn't needed again today.
  if (full && budget > 0) fullWalkOn = today;
}

// ---------- reading ----------

/** Every confirmed place, indexed for naming visits. A family has hundreds at
 *  most, so naming happens in memory. */
async function loadNames(): Promise<NameIndex & { info: Map<string, { name: string | null; address: string | null; kind: string | null }> }> {
  const rows = (await prisma.placeName.findMany({
    where: { name: { not: null } },
    select: { id: true, lat: true, lng: true, radiusM: true, userId: true, name: true, address: true, googlePlaceId: true, kind: true },
  })) as (NameRow & { name: string | null; address: string | null; kind: string | null })[];
  return { ...nameIndex(rows), info: new Map(rows.map((r) => [r.id, { name: r.name, address: r.address, kind: r.kind }])) };
}

type SpotInfo = { id: string; label: string | null; address: string | null; labelAt: Date | null; googlePlaceId: string | null };

type VisitRow = {
  id: string;
  userId: string;
  day: Date;
  arrivedAt: Date;
  leftAt: Date;
  lat: number;
  lng: number;
  zone: string | null;
  pinned: boolean;
  placeNameId: string | null;
  spot: SpotInfo | null;
};

const VISIT_SELECT = {
  id: true,
  userId: true,
  day: true,
  arrivedAt: true,
  leftAt: true,
  lat: true,
  lng: true,
  zone: true,
  pinned: true,
  placeNameId: true,
  spot: { select: { id: true, label: true, address: true, labelAt: true, googlePlaceId: true } },
} as const;

function fresh(at: Date | null): boolean {
  return at == null || Date.now() - at.getTime() < KEEP_MS;
}

type Person = PlaceVisitRow["person"];

function toRow(v: VisitRow, n: VisitName, names: Awaited<ReturnType<typeof loadNames>>, person: Person): PlaceVisitRow {
  const ok = v.spot != null && fresh(v.spot.labelAt);
  const place = n.kind === "name" ? names.info.get(n.placeNameId) : undefined;
  const alt = n.kind === "name" && n.altPlaceNameId ? names.info.get(n.altPlaceNameId) : undefined;
  const same = (a?: string | null, b?: string | null) => (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();
  return {
    id: v.id,
    arrivedAt: v.arrivedAt.toISOString(),
    leftAt: v.leftAt.toISOString(),
    lat: v.lat,
    lng: v.lng,
    person,
    place: n.kind === "zone" ? n.zone : n.kind === "name" ? (place?.name ?? null) : n.kind === "spot" && ok ? v.spot!.label : null,
    address: n.kind === "zone" ? null : shortAddress(n.kind === "name" ? (place?.address ?? null) : ok ? v.spot!.address : null),
    confirmed: n.kind === "zone" || n.kind === "name",
    placeKey: n.key,
    // Two of the same name isn't a choice (v0.826.2).
    choices:
      n.kind === "name" && n.altPlaceNameId && alt && !same(alt.name, place?.name)
        ? [
            { id: n.placeNameId, name: place?.name ?? null },
            { id: n.altPlaceNameId, name: alt.name },
          ]
        : null,
  };
}

async function people(ids: string[]): Promise<Map<string, Person>> {
  const users = (await prisma.user.findMany({
    where: { id: { in: [...new Set(ids)] } },
    select: { id: true, name: true, displayName: true, color: true, avatarPath: true, avatarPosition: true },
  })) as { id: string; name: string; displayName: string | null; color: string; avatarPath: string | null; avatarPosition: string }[];
  return new Map(
    users.map((u) => [u.id, { id: u.id, name: u.displayName || u.name, color: u.color, avatarPath: u.avatarPath, avatarPosition: u.avatarPosition }]),
  );
}

/** Search visits by place name, the family's names, address or zone. */
export async function searchVisits(input: {
  q: string;
  userIds: string[];
  sinceISO: string | null;
  /** The last day to include (v0.812, a picked range). */
  untilISO?: string | null;
  placeKey?: string | null;
  offset: number;
}): Promise<VisitSearch> {
  const q = input.q.trim().slice(0, 80).toLowerCase();
  const key = input.placeKey ?? null;
  const where = {
    ...(key?.startsWith("zone:") ? { zone: key.slice(5) } : {}),
    ...(input.userIds.length > 0 ? { userId: { in: input.userIds.slice(0, 20) } } : {}),
    ...(input.sinceISO || input.untilISO
      ? {
          day: {
            ...(input.sinceISO ? { gte: toDateColumn(input.sinceISO) } : {}),
            ...(input.untilISO ? { lte: toDateColumn(input.untilISO) } : {}),
          },
        }
      : {}),
  };
  const [rows, names] = await Promise.all([
    prisma.placeVisit.findMany({ where, orderBy: { arrivedAt: "desc" }, select: VISIT_SELECT }) as Promise<VisitRow[]>,
    loadNames(),
  ]);
  const has = (s: string | null | undefined) => !!s && s.toLowerCase().includes(q);
  const hits = rows
    .map((v) => ({ v, n: nameVisit(v, names) }))
    .filter(({ v, n }) => {
      if (key && n.key !== key) return false;
      if (!q) return true;
      if (n.kind === "zone") return has(n.zone);
      if (n.kind === "name") {
        const i = names.info.get(n.placeNameId);
        return has(i?.name) || has(i?.address);
      }
      return n.kind === "spot" && fresh(v.spot!.labelAt) && (has(v.spot!.label) || has(v.spot!.address));
    });
  const page = hits.slice(Math.max(0, input.offset), Math.max(0, input.offset) + PAGE);
  const who = await people(page.map((h) => h.v.userId));
  const visits = page.flatMap(({ v, n }) => {
    const p = who.get(v.userId);
    return p ? [toRow(v, n, names, p)] : [];
  });
  return { visits, total: hits.length, more: input.offset + page.length < hits.length };
}

/** Every place with visits, for "All places". */
export async function listPlaces(
  opts: { viewerId?: string | null; everything?: boolean; fromISO?: string | null; toISO?: string | null } = {},
): Promise<{ rows: PlacesListRow[]; toConfirm: number; whichOne: number }> {
  const [visits, names, spots] = await Promise.all([
    prisma.placeVisit.findMany({ select: VISIT_SELECT }) as Promise<VisitRow[]>,
    loadNames(),
    prisma.placeSpot.findMany({ select: { id: true, label: true, address: true, labelAt: true, lat: true, lng: true } }) as Promise<
      { id: string; label: string | null; address: string | null; labelAt: Date | null; lat: number; lng: number }[]
    >,
  ]);
  // Dates (v0.812) count only visits in that stretch; a place with none drops.
  const dated = !!(opts.fromISO || opts.toISO);
  const inDates = (d: Date) => {
    const iso = fromDateColumn(d);
    return (!opts.fromISO || iso >= opts.fromISO) && (!opts.toISO || iso <= opts.toISO);
  };
  // Someone who can't confirm everything sees only spots they stopped at.
  const mineOnly = opts.everything === false && opts.viewerId ? opts.viewerId : null;
  const stats = new Map<string, { count: number; last: Date; who: Set<string> }>();
  let whichOne = 0;
  for (const v of visits) {
    const n = nameVisit(v, names);
    if (n.kind === "name" && n.altPlaceNameId) whichOne++;
    if (!n.key || !inDates(v.day)) continue;
    if (n.kind === "spot" && mineOnly && v.userId !== mineOnly) continue;
    const s = stats.get(n.key) ?? { count: 0, last: v.arrivedAt, who: new Set<string>() };
    s.count++;
    if (v.arrivedAt > s.last) s.last = v.arrivedAt;
    s.who.add(v.userId);
    stats.set(n.key, s);
  }
  // Who stopped at each spot (v0.813), for those who confirm everyone's.
  const who = opts.everything ? await people([...stats.entries()].filter(([k]) => k.startsWith("spot:")).flatMap(([, s]) => [...s.who])) : new Map<string, Person>();

  const rows: PlacesListRow[] = [];
  for (const n of names.rows) {
    const g = stats.get(`name:${n.id}`);
    if (dated && !g) continue;
    const i = names.info.get(n.id)!;
    rows.push({
      key: `name:${n.id}`,
      name: i.name ?? "",
      address: shortAddress(i.address),
      confirmed: true,
      kind: typeLabel(i.kind),
      type: i.kind,
      visits: g?.count ?? 0,
      last: g?.last.toISOString() ?? null,
      lat: n.lat,
      lng: n.lng,
      radiusM: n.radiusM,
      justOne: n.userId != null,
    });
  }
  for (const s of spots) {
    const g = stats.get(`spot:${s.id}`);
    if (!g) continue;
    if (!s.label || !fresh(s.labelAt)) {
      const got = await nameSpotLater(s);
      if (got) Object.assign(s, got);
    }
    const ok = fresh(s.labelAt);
    const whoAt = opts.everything ? [...g.who].map((id) => who.get(id)?.name).filter((x): x is string => !!x).sort() : [];
    rows.push({
      key: `spot:${s.id}`,
      name: (ok ? s.label : null) ?? "",
      address: ok ? shortAddress(s.address) : null,
      confirmed: false,
      kind: "",
      type: null,
      visits: g.count,
      last: g.last.toISOString(),
      lat: s.lat,
      lng: s.lng,
      radiusM: SPOT_M,
      justOne: false,
      ...(whoAt.length > 0 ? { who: whoAt } : {}),
    });
  }
  for (const [key, g] of stats) {
    if (!key.startsWith("zone:")) continue;
    rows.push({
      key,
      name: key.slice(5),
      address: null,
      confirmed: true,
      kind: "Zone",
      type: null,
      visits: g.count,
      last: g.last.toISOString(),
      lat: null,
      lng: null,
      radiusM: null,
      justOne: false,
    });
  }
  return { rows, toConfirm: rows.filter((r) => !r.confirmed).length, whichOne };
}

// ---------- changes ----------

/** "Which one?": the family picked the place for a visit. */
export async function chooseForVisit(visitId: string, placeNameId: string): Promise<{ error: string | null }> {
  const v = (await prisma.placeVisit.findUnique({ where: { id: visitId }, select: VISIT_SELECT })) as VisitRow | null;
  if (!v) return { error: "That visit is gone." };
  const n = nameVisit(v, await loadNames());
  if (n.kind !== "name" || (placeNameId !== n.placeNameId && placeNameId !== n.altPlaceNameId)) return { error: "Pick one of the two." };
  await prisma.placeVisit.update({ where: { id: visitId }, data: { placeNameId, altPlaceNameId: null, spotId: null, pinned: true } });
  return { error: null };
}

/** Move one visit to a place the family chose (a confirmed place is found or
 *  made, small, so it doesn't swallow its neighbours). Only this visit moves. */
export async function moveVisit(
  visitId: string,
  c: { name: string; address: string | null; placeId: string | null; lat: number | null; lng: number | null },
): Promise<{ error: string | null }> {
  const v = (await prisma.placeVisit.findUnique({ where: { id: visitId }, select: { lat: true, lng: true } })) as { lat: number; lng: number } | null;
  if (!v) return { error: "That visit is gone." };
  const name = c.name.trim().slice(0, 80);
  if (!name) return { error: "Pick a place." };
  const at = { lat: c.lat ?? v.lat, lng: c.lng ?? v.lng };
  const b = boxAround(at, 300);
  const same = (await prisma.placeName.findFirst({
    where: c.placeId
      ? { googlePlaceId: c.placeId }
      : { name, lat: { gte: b.minLat, lte: b.maxLat }, lng: { gte: b.minLng, lte: b.maxLng } },
    select: { id: true },
  })) as { id: string } | null;
  const id =
    same?.id ??
    ((await prisma.placeName.create({
      data: { name, address: c.address?.slice(0, 200) ?? null, googlePlaceId: c.placeId?.slice(0, 300) ?? null, lat: at.lat, lng: at.lng, radiusM: SIZES.small },
      select: { id: true },
    })) as { id: string }).id;
  await prisma.placeVisit.update({ where: { id: visitId }, data: { placeNameId: id, altPlaceNameId: null, spotId: null, zone: null, pinned: true } });
  return { error: null };
}

/** "That's right": confirm an unconfirmed spot as Google named it. */
/** How far the map may move a place's centre from where it was (v0.812.1). */
const MOVE_M = 400;
function movedTo(from: Pt, to: { lat?: number | null; lng?: number | null } | null | undefined): Pt {
  if (!to || to.lat == null || to.lng == null || !Number.isFinite(to.lat) || !Number.isFinite(to.lng)) return from;
  const p = { lat: to.lat, lng: to.lng };
  const d = metres(from, p);
  return d >= 2 && d <= MOVE_M ? p : from;
}

export async function confirmSpot(
  spotId: string,
  kind: string | null,
  size: keyof typeof SIZES,
  at?: { lat?: number | null; lng?: number | null } | null,
): Promise<{ error: string | null }> {
  const s = (await prisma.placeSpot.findUnique({
    where: { id: spotId },
    select: { lat: true, lng: true, label: true, address: true, googlePlaceId: true, labelAt: true },
  })) as { lat: number; lng: number; label: string | null; address: string | null; googlePlaceId: string | null; labelAt: Date | null } | null;
  if (!s) return { error: "That place is gone." };
  if (!s.label || !fresh(s.labelAt)) return { error: "No name to confirm. Pick or type one." };
  const radiusM = radiusFor(kind, size) ?? SIZES.normal;
  const c = movedTo(s, at);
  // Already confirmed (another visit there, maybe on another day): use that
  // one instead of making a second "Which one?" twin (v0.826.2; v0.827
  // same name within 150 m).
  const b = boxAround(c, TWIN_M);
  const same = (await prisma.placeName.findFirst({
    where: s.googlePlaceId
      ? { googlePlaceId: s.googlePlaceId }
      : { name: s.label, lat: { gte: b.minLat, lte: b.maxLat }, lng: { gte: b.minLng, lte: b.maxLng } },
    select: { id: true, lat: true, lng: true, radiusM: true },
  })) as { id: string; lat: number; lng: number; radiusM: number } | null;
  // Its visits are named when read, so there's nothing else to do.
  if (same) return { error: null };
  await prisma.placeName.create({
    data: { name: s.label, address: s.address, googlePlaceId: s.googlePlaceId, lat: c.lat, lng: c.lng, radiusM, kind: cleanKind(kind) },
  });
  return { error: null };
}

/** Rename a confirmed place, or change whether it's a home and its size. */
export async function updatePlace(
  placeNameId: string,
  input: { name?: string; kind?: string | null; size?: keyof typeof SIZES; lat?: number | null; lng?: number | null },
): Promise<{ error: string | null }> {
  const p = (await prisma.placeName.findUnique({ where: { id: placeNameId }, select: { lat: true, lng: true, radiusM: true } })) as {
    lat: number;
    lng: number;
    radiusM: number;
  } | null;
  if (!p) return { error: "That place is gone." };
  const name = input.name?.trim().slice(0, 80);
  if (input.name !== undefined && !name) return { error: "Type a name." };
  const radiusM = (input.kind !== undefined ? typeRadiusM(input.kind) : null) ?? (input.size ? SIZES[input.size] : undefined);
  const c = movedTo(p, input);
  const moved = metres(p, c);
  await prisma.placeName.update({
    where: { id: placeNameId },
    data: {
      ...(name ? { name } : {}),
      ...(input.kind !== undefined ? { kind: cleanKind(input.kind) } : {}),
      ...(radiusM ? { radiusM } : {}),
      ...(moved > 0 ? { lat: c.lat, lng: c.lng } : {}),
    },
  });
  return { error: null };
}

/** A place's type (v0.812: the PLACE_TYPES keys; "business" from before). */
export function cleanKind(k: unknown): string | null {
  return typeof k === "string" && (k === "business" || placeType(k)) ? k : null;
}

/** The size for a place: its type's reach, else the old size names. */
export function radiusFor(kind: string | null | undefined, size: keyof typeof SIZES | null | undefined): number | null {
  return typeRadiusM(kind) ?? (size ? SIZES[size] : null);
}

/**
 * Who may confirm a spot (v0.812): parents, anyone an admin let confirm
 * everyone's places, or someone who stopped there.
 */
export const CONFIRM_ALL = "places.confirmAll";
export async function confirmAllIds(): Promise<string[]> {
  const raw = await getSetting(CONFIRM_ALL);
  return (raw ?? "").split(",").filter(Boolean);
}
export async function canConfirmEverything(userId: string | null, isParent: boolean): Promise<boolean> {
  if (isParent) return true;
  return !!userId && (await confirmAllIds()).includes(userId);
}
export async function stoppedAt(userId: string, spotId: string): Promise<boolean> {
  return (await prisma.placeVisit.count({ where: { userId, spotId } })) > 0;
}

/** Sizes of the visit tables, for Admin → Family map → Status. */
export async function visitStorage(): Promise<{ visits: number; places: number; bytes: number; error: { day: string; message: string } | null }> {
  const [visits, places, size] = await Promise.all([
    prisma.placeVisit.count(),
    prisma.placeSpot.count(),
    prisma.$queryRaw`SELECT (pg_total_relation_size('"PlaceVisit"') + pg_total_relation_size('"PlaceSpot"') + pg_total_relation_size('"PlaceSnapshot"'))::bigint AS bytes` as Promise<
      { bytes: bigint }[]
    >,
  ]);
  const named = await prisma.placeName.count();
  return { visits, places: places + named, bytes: Number(size[0]?.bytes ?? 0), error: lastError ? { day: lastError.day, message: lastError.message } : null };
}
