import "server-only";
import { prisma } from "@/lib/prisma";
import { dayOfWeek, fromDateColumn, toDateColumn } from "@/lib/dates";

/**
 * Who's playing a game from a sport feed (0.920.0). A league feed lists every
 * game, but a person may play only some: the days they play (set on the feed,
 * per person) and, for one game, "I'm playing" (a SportPlaying) or "Not
 * playing" (a SportSkip, which is also the "No" to "Did you play?").
 *
 *   I'm playing on that game   → playing
 *   Not playing / No           → not
 *   no days set for the person → playing (every game, as before)
 *   else                       → playing on those weekdays only
 *
 * Any other sport event (one of a sport type, made in Kairos) is played by
 * whoever it's for, unless they said Not playing (0.922.0), before or after.
 */

export type PlayRules = {
  /** Feed id → { userId → weekdays (0 = Sunday) }. */
  days: Map<string, Record<string, number[]>>;
  skips: Set<string>;
  plays: Set<string>;
};

const key = (eventId: string, userId: string, iso: string) => `${eventId}|${userId}|${iso}`;

export function playDaysOf(v: unknown): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const [uid, days] of Object.entries(v as Record<string, unknown>)) {
      if (!Array.isArray(days)) continue;
      const clean = [...new Set(days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
      if (clean.length) out[uid] = clean;
    }
  }
  return out;
}

/** Everything needed to say who's playing between two days. */
export async function loadPlayRules(fromISO: string, toISO: string): Promise<PlayRules> {
  const range = { gte: toDateColumn(fromISO), lte: toDateColumn(toISO) };
  const [feeds, skips, plays] = await Promise.all([
    prisma.externalCalendar.findMany({ where: { sportWorkout: true }, select: { id: true, playDays: true } }),
    prisma.sportSkip.findMany({ where: { date: range }, select: { eventId: true, userId: true, date: true } }),
    prisma.sportPlaying.findMany({ where: { date: range }, select: { eventId: true, userId: true, date: true } }),
  ]);
  return {
    days: new Map(feeds.map((f) => [f.id, playDaysOf(f.playDays)])),
    skips: new Set(skips.map((r) => key(r.eventId, r.userId, fromDateColumn(r.date)))),
    plays: new Set(plays.map((r) => key(r.eventId, r.userId, fromDateColumn(r.date)))),
  };
}

/** Whether the person plays this game. Off a sport feed: unless Not playing (0.922.0). */
export function playsIn(
  rules: PlayRules,
  e: { id: string; externalCalendarId?: string | null; fromFeed: boolean },
  userId: string,
  iso: string,
): boolean {
  const k = key(e.id, userId, iso);
  if (!e.fromFeed || !e.externalCalendarId) return !rules.skips.has(k);
  if (rules.plays.has(k)) return true;
  if (rules.skips.has(k)) return false;
  const days = rules.days.get(e.externalCalendarId)?.[userId];
  return !days?.length || days.includes(dayOfWeek(iso));
}

/** Whether the play-days rule decides it (no single-game answer either way). */
export function byDays(rules: PlayRules, e: { id: string; externalCalendarId?: string | null }, userId: string, iso: string): boolean {
  if (!e.externalCalendarId) return true;
  const days = rules.days.get(e.externalCalendarId)?.[userId];
  return !days?.length || days.includes(dayOfWeek(iso));
}

/** Playing / Not playing on one game (0.920.0), any sport event since 0.922.0,
 *  before or after it. Setting it back to what the days already say clears the
 *  single-game answer. */
export async function setPlaying(eventId: string, userId: string, iso: string, playing: boolean): Promise<{ error: string | null }> {
  const e = await prisma.event.findUnique({
    where: { id: eventId },
    select: {
      id: true,
      externalCalendarId: true,
      externalCalendar: { select: { sportWorkout: true, playDays: true } },
      eventType: { select: { sportWorkout: true } },
      participants: { select: { userId: true } },
    },
  });
  const feed = !!e?.externalCalendar?.sportWorkout;
  if (!e || (!feed && !e.eventType?.sportWorkout)) return { error: "That isn't a sport event." };
  // A feed's own game goes by the person's days; anything else is theirs.
  const fromFeed = feed && !e.eventType?.sportWorkout && !e.participants.some((p) => p.userId === userId);
  const date = toDateColumn(iso);
  const where = { eventId_userId_date: { eventId, userId, date } };
  const days = fromFeed ? playDaysOf(e.externalCalendar?.playDays)[userId] : undefined;
  const onDay = !days?.length || days.includes(dayOfWeek(iso));
  if (playing) {
    await prisma.sportSkip.deleteMany({ where: { eventId, userId, date } });
    if (!onDay) await prisma.sportPlaying.upsert({ where, update: {}, create: { eventId, userId, date } });
  } else {
    await prisma.sportPlaying.deleteMany({ where: { eventId, userId, date } });
    // Already played and logged: "Not playing" only stops the question.
    await prisma.sportSkip.upsert({ where, update: {}, create: { eventId, userId, date } });
  }
  return { error: null };
}

/** A person's days on a sport calendar; none = every game. */
export async function setPlayDays(calendarId: string, userId: string, days: number[]): Promise<{ error: string | null }> {
  const cal = await prisma.externalCalendar.findUnique({ where: { id: calendarId }, select: { playDays: true, userId: true, memberIds: true } });
  if (!cal) return { error: "No such calendar." };
  if (cal.userId !== userId && !cal.memberIds.includes(userId)) return { error: "They aren't on that calendar." };
  const all = playDaysOf(cal.playDays);
  const clean = playDaysOf({ [userId]: days })[userId];
  if (clean?.length) all[userId] = clean;
  else delete all[userId];
  await prisma.externalCalendar.update({ where: { id: calendarId }, data: { playDays: all } });
  return { error: null };
}
