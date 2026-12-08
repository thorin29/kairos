import "server-only";
import { prisma } from "@/lib/prisma";
import { everyonesPrefs } from "@/lib/notify-prefs";
import { notify } from "@/lib/push";
import { metres } from "@/lib/places/geo";
import { MPS_TO_MPH } from "@/lib/places/day";
import { companionsDuring, trackedOthers } from "@/lib/places/together-db";
import { namesPhrase } from "@/lib/places/together";
import { topTrustedSpeed, withoutSpikes, type SpeedPoint } from "@/lib/places/speed-check";

/**
 * "Finished a drive" (v0.859): "<name> · Completed a 5.2 mile drive · Top
 * speed 48 mph", with their picture, to whoever chose to hear about that
 * person's drives (everyone, or picked people).
 *
 * A drive runs from the first point moving at car pace until the phone has
 * gone 5 minutes without one. It's checked when a phone uploads and by the
 * background timer, so a phone that stops sending after parking still ends
 * its drive. Its own memory lives in SafetyAlertState (recipientId ""):
 * "drive" (active + start), "driveLast" (last moving point), "driveSeen"
 * (newest point looked at).
 */

const MOVING_MPS = 4.5; // ~10 mph
const END_MS = 5 * 60_000;
/** Below these it was a short hop or not a car: not worth a notification. */
const MIN_DRIVE_M = 805; // half a mile
const MIN_TOP_MPS = 8.9; // ~20 mph
/** Uploaded late (a phone that was offline): too old to tell. */
const STALE_MS = 60 * 60_000;

type State = { active: boolean; at: Date };

async function state(userId: string, kind: string): Promise<State | null> {
  return (await prisma.safetyAlertState.findUnique({
    where: { aboutUserId_recipientId_kind: { aboutUserId: userId, recipientId: "", kind } },
    select: { active: true, at: true },
  })) as State | null;
}

async function save(userId: string, kind: string, active: boolean, at: Date): Promise<void> {
  await prisma.safetyAlertState.upsert({
    where: { aboutUserId_recipientId_kind: { aboutUserId: userId, recipientId: "", kind } },
    create: { aboutUserId: userId, recipientId: "", kind, active, at },
    update: { active, at },
  });
}

/** Who wants this person's drives (never themselves). */
async function listeners(userId: string): Promise<string[]> {
  const out: string[] = [];
  for (const { userId: id, prefs } of await everyonesPrefs()) {
    if (id === userId) continue;
    if (prefs.drives.all || prefs.drives.people.includes(userId)) out.push(id);
  }
  return out;
}

/** "a 5.2" / "an 8.4" / "an 11". */
export function milesPhrase(mi: number): string {
  const s = mi >= 10 ? String(Math.round(mi)) : mi.toFixed(1);
  const an = /^(8|11|18)/.test(s) && !/^1[0-9]{2}/.test(s) ? "an" : "a";
  return `${an} ${s} mile`;
}

/** A drive someone else already told is still this one if it ended within this. */
const TOLD_SLACK_MS = 10 * 60_000;

async function announce(userId: string, start: Date, end: Date): Promise<void> {
  if (Date.now() - end.getTime() > STALE_MS) return;
  const told = await state(userId, "driveTold");
  if (told?.active && told.at.getTime() >= start.getTime() && end.getTime() - told.at.getTime() <= TOLD_SLACK_MS) return;
  const riders = [userId, ...(await companionsDuring(userId, start, end, await trackedOthers(userId)))];
  const tell = [...new Set((await Promise.all(riders.map(listeners))).flat())].filter((id) => !riders.includes(id));
  if (tell.length === 0) return;
  const raw = (await prisma.locationPoint.findMany({
    where: { userId, at: { gte: new Date(start.getTime() - 60_000), lte: new Date(end.getTime() + 5_000) } },
    orderBy: { at: "asc" },
    select: { at: true, lat: true, lng: true, accuracyM: true, speed: true },
  })) as SpeedPoint[];
  const pts = withoutSpikes(raw);
  const good = pts.filter((p) => (p.accuracyM ?? 0) <= 100);
  let dist = 0;
  for (let i = 1; i < good.length; i++) dist += metres(good[i - 1], good[i]);
  const top = topTrustedSpeed(pts);
  if (dist < MIN_DRIVE_M || top == null || top < MIN_TOP_MPS) return;
  const us = (await prisma.user.findMany({ where: { id: { in: riders } }, select: { id: true, name: true, displayName: true } })) as {
    id: string;
    name: string;
    displayName: string | null;
  }[];
  const names = riders.flatMap((id) => {
    const u = us.find((x) => x.id === id);
    return u ? [u.displayName || u.name] : [];
  });
  for (const id of riders.slice(1)) await save(id, "driveTold", true, end);
  await notify(
    tell,
    {
      kind: "places",
      title: names.length ? namesPhrase(names) : "Someone",
      body: `Completed ${milesPhrase(dist / 1609.344)} drive · Top speed ${Math.round(top * MPS_TO_MPH)} mph`,
      link: "/places",
      about: userId,
    },
    { quiet: true },
  );
}

/** Walk this person's new points; tell about any drive that ended. */
export async function checkDrives(userId: string, now: Date = new Date()): Promise<void> {
  const [drive, last, seen] = await Promise.all([state(userId, "drive"), state(userId, "driveLast"), state(userId, "driveSeen")]);
  let start: Date | null = drive?.active ? drive.at : null;
  let lastMove: Date | null = last?.at ?? null;
  const from = seen?.at ?? new Date(now.getTime() - 30 * 60_000);
  const pts = (await prisma.locationPoint.findMany({
    where: { userId, at: { gt: from, lte: now } },
    orderBy: { at: "asc" },
    take: 5000,
    select: { at: true, speed: true, accuracyM: true },
  })) as { at: Date; speed: number | null; accuracyM: number | null }[];
  const ended: { start: Date; end: Date }[] = [];
  for (const p of pts) {
    if (start && lastMove && p.at.getTime() - lastMove.getTime() >= END_MS) {
      ended.push({ start, end: lastMove });
      start = null;
    }
    if ((p.speed ?? 0) >= MOVING_MPS && (p.accuracyM ?? 0) <= 100) {
      if (!start) start = p.at;
      lastMove = p.at;
    }
  }
  if (start && lastMove && now.getTime() - lastMove.getTime() >= END_MS) {
    ended.push({ start, end: lastMove });
    start = null;
  }
  await save(userId, "drive", start != null, start ?? now);
  if (lastMove) await save(userId, "driveLast", false, lastMove);
  await save(userId, "driveSeen", false, pts.at(-1)?.at ?? from);
  for (const e of ended) await announce(userId, e.start, e.end);
}

/** The background timer: end drives on phones that went quiet after parking. */
export async function checkDriveEnds(): Promise<void> {
  const open = (await prisma.safetyAlertState.findMany({
    where: { recipientId: "", kind: "drive", active: true },
    select: { aboutUserId: true },
  })) as { aboutUserId: string }[];
  for (const o of open) await checkDrives(o.aboutUserId);
}
