import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, startOfWeek, todayISO } from "@/lib/dates";

/**
 * One person's game time for one week (v0.904): each day's minutes, games and
 * sessions (start and end, collector 5.9.0+), the week's top games, and how
 * it compares with the week before. Days come from the collector-fed GameDay,
 * GameDayTitle and GameSpan tables, kept for as long as Kairos has them.
 */
export type GameWeekSession = {
  game: string;
  source: string | null;
  platform: string | null;
  start: string;
  end: string;
  minutes: number;
  capped: boolean;
  /** A cut session (0.904.4): when the game was closed; open start → openEnd,
   *  `minutes` counted. */
  openEnd: string | null;
  live: boolean;
};
export type GameWeekDay = {
  date: string;
  label: string;
  minutes: number;
  games: { game: string; minutes: number; platform: string | null }[];
  sessions: GameWeekSession[];
};
export type GameWeek = {
  userId: string;
  start: string;
  end: string;
  /** "This week", "Last week", else the range. */
  label: string;
  /** "Dec 14 – 20". */
  range: string;
  days: GameWeekDay[];
  total: number;
  /** Over the days so far in the current week, else all seven. */
  average: number;
  /** The week before's total, for "vs week before". */
  previous: number;
  games: { game: string; minutes: number }[];
  /** Whether there is game time before this week (the back arrow). */
  older: boolean;
  /** False for the current week (no forward arrow). */
  newer: boolean;
};

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const asDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

/** "Dec 14 – 20", "Dec 28 – Jan 3". */
export function weekRangeLabel(start: string, end: string): string {
  const [, sm, sd] = start.split("-").map(Number);
  const [, em, ed] = end.split("-").map(Number);
  return sm === em ? `${MON[sm - 1]} ${sd} – ${ed}` : `${MON[sm - 1]} ${sd} – ${MON[em - 1]} ${ed}`;
}

/** The week `offset` weeks back from the current one (0 = this week). */
export function weekStartFor(offset: number, today = todayISO()): string {
  const n = Math.max(0, Math.min(520, Math.floor(offset) || 0));
  return addDays(startOfWeek(today), -7 * n);
}

export async function loadGameWeek(userId: string, weekStart: string, today = todayISO()): Promise<GameWeek> {
  const start = startOfWeek(weekStart);
  const end = addDays(start, 6);
  const isos = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const prevStart = addDays(start, -7);
  const [days, titles, spans, prev, first] = await Promise.all([
    prisma.gameDay.findMany({ where: { userId, date: { gte: asDate(start), lte: asDate(end) } }, select: { date: true, minutes: true } }),
    prisma.gameDayTitle.findMany({
      where: { userId, date: { gte: asDate(start), lte: asDate(end) } },
      select: { date: true, game: true, minutes: true, platform: true },
    }),
    prisma.gameSpan.findMany({
      where: { userId, date: { gte: asDate(start), lte: asDate(end) } },
      orderBy: { start: "asc" },
      select: { date: true, game: true, source: true, platform: true, start: true, end: true, minutes: true, capped: true, openEnd: true, live: true },
    }),
    prisma.gameDay.aggregate({ where: { userId, date: { gte: asDate(prevStart), lt: asDate(start) } }, _sum: { minutes: true } }),
    prisma.gameDay.findFirst({ where: { userId, minutes: { gt: 0 } }, orderBy: { date: "asc" }, select: { date: true } }),
  ]);
  const byDay = new Map<string, number>();
  for (const d of days) byDay.set(isoOf(d.date), (byDay.get(isoOf(d.date)) ?? 0) + d.minutes);
  const out: GameWeekDay[] = isos.map((iso) => ({
    date: iso,
    label: DOW[new Date(`${iso}T12:00:00.000Z`).getUTCDay()],
    minutes: byDay.get(iso) ?? 0,
    games: titles
      .filter((t) => isoOf(t.date) === iso && t.minutes > 0)
      .map((t) => ({ game: t.game, minutes: t.minutes, platform: t.platform }))
      .sort((a, b) => b.minutes - a.minutes),
    sessions: spans
      .filter((s) => isoOf(s.date) === iso)
      .map((s) => ({
        game: s.game,
        source: s.source,
        platform: s.platform,
        start: s.start.toISOString(),
        end: s.end.toISOString(),
        minutes: s.minutes,
        capped: s.capped,
        openEnd: s.openEnd ? s.openEnd.toISOString() : null,
        live: s.live,
      })),
  }));
  const total = out.reduce((n, d) => n + d.minutes, 0);
  const current = start === startOfWeek(today);
  const elapsed = current ? isos.filter((i) => i <= today).length : 7;
  const per = new Map<string, number>();
  for (const t of titles) per.set(t.game, (per.get(t.game) ?? 0) + t.minutes);
  const games = [...per.entries()]
    .map(([game, minutes]) => ({ game, minutes }))
    .filter((g) => g.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 6);
  const lastWeek = addDays(startOfWeek(today), -7);
  return {
    userId,
    start,
    end,
    label: current ? "This week" : start === lastWeek ? "Last week" : weekRangeLabel(start, end),
    range: weekRangeLabel(start, end),
    days: out,
    total,
    average: Math.round(total / Math.max(1, elapsed)),
    previous: prev._sum.minutes ?? 0,
    games,
    older: !!first && isoOf(first.date) < start,
    newer: !current && start < startOfWeek(today),
  };
}
