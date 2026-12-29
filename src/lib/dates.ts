/**
 * Task.dueDate and the chore effective dates are DATE columns: calendar days
 * with no timezone. Every conversion between "the day it is here" and a
 * stored value goes through this file.
 *
 * Two rules make this survivable:
 *
 * 1. The Node process always runs in UTC. The pg driver parses DATE columns
 *    into a JS Date at *local* midnight, so if the process ran in Chicago a
 *    stored 2026-07-23 would come back as 05:00Z and compare as greater than
 *    the 00:00Z value we wrote. Forcing the process to UTC makes reads and
 *    writes agree. HOUSEHOLD_TZ carries the real timezone for display and
 *    for deciding when "today" rolls over.
 *
 * 2. Dates are compared as YYYY-MM-DD strings, never as Date objects.
 *    String comparison can't be thrown off by an hours-level offset.
 */

const HOUSEHOLD_TZ =
  process.env.HOUSEHOLD_TZ || process.env.TZ || "UTC";

/**
 * Formatters are built once and reused (v0.741). Building an
 * Intl.DateTimeFormat costs far more than using one, and these run per task
 * in loops: a month of the Summary grid built hundreds of thousands of them.
 */
const formatters = new Map<string, Intl.DateTimeFormat>();
function fmt(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(opts);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    formatters.set(key, f);
  }
  return f;
}

/** Calendar day in the household timezone, as YYYY-MM-DD. */
export function todayISO(now: Date = new Date()): string {
  return fmt("en-CA", {
    timeZone: HOUSEHOLD_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** The instant a household day ends (its next midnight in the household
 *  timezone, 0.915.1): for "made by the end of this day" against a timestamp.
 *  A DATE column's midnight UTC is 6 pm the day before in Central time, so a
 *  plan changed in the evening read as made tomorrow. */
export function dayEndsAt(iso: string): Date {
  const [y, m, d] = addDays(iso, 1).split("-").map(Number);
  return zonedToUtc(y, m, d, 0, 0, 0, HOUSEHOLD_TZ);
}

/** YYYY-MM-DD -> the Date value Prisma stores for that day. */
export function toDateColumn(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

/**
 * A stored DATE value back to YYYY-MM-DD. Formatted in UTC because the
 * process runs in UTC; anything else reintroduces the off-by-one.
 */
export function fromDateColumn(d: Date): string {
  if (Number.isNaN(d.getTime())) throw new RangeError("Invalid time value");
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday .. 6 = Saturday, for a YYYY-MM-DD string. */
export function dayOfWeek(iso: string): number {
  return new Date(`${iso}T00:00:00.000Z`).getUTCDay();
}

/** 1 = Monday .. 7 = Sunday (ISO weekday), for a YYYY-MM-DD string. */
export function isoWeekday(iso: string): number {
  return dayOfWeek(iso) || 7;
}

/** Whole days from one calendar day to another; positive when `toISO` is later. */
export function daysBetween(fromISO: string, toISO: string): number {
  const a = new Date(`${fromISO}T00:00:00.000Z`).getTime();
  const b = new Date(`${toISO}T00:00:00.000Z`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** Sunday of the week containing the given day. Weeks run Sunday–Saturday. */
export function startOfWeek(iso: string): string {
  return addDays(iso, -dayOfWeek(iso));
}

export function weekDays(iso: string): string[] {
  const start = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatLong(iso: string): string {
  return fmt("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

/** "Dec 30, 2026": due and scheduled dates (v0.830.2). */
export function formatDue(iso: string): string {
  const short = formatDueShort(iso);
  return short === iso ? iso : `${short}, ${iso.slice(0, 4)}`;
}

/** "Dec 30": near, repeating due dates (school, chores, the family goal). */
export function formatDueShort(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return iso;
  return `${DUE_MONTHS[mo - 1]} ${Number(m[3])}`;
}
const DUE_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatShort(iso: string): string {
  return fmt("en-US", {
    timeZone: "UTC",
    month: "numeric",
    day: "numeric",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

/** Like formatShort but with a two-digit year (e.g. "3/15/26") — for ledgers
 *  where rows span years and older lines need the year to make sense. */
export function formatShortYear(iso: string): string {
  return fmt("en-US", {
    timeZone: "UTC",
    month: "numeric",
    day: "numeric",
    year: "2-digit",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

/** "3:05 PM" in the household's time zone. */
export function clockTime(d: Date): string {
  return fmt("en-US", { timeZone: householdTz(), hour: "numeric", minute: "2-digit" }).format(d);
}

export function householdTz(): string {
  return HOUSEHOLD_TZ;
}

/**
 * Offset between a named timezone and UTC at a given instant, in ms.
 * Formatting the instant in that zone and reading it back as if it were UTC
 * gives the offset, DST included.
 */
export function tzOffsetMs(at: Date, tz: string): number {
  const parts = fmt("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");

  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );

  return asUtc - at.getTime();
}

/**
 * A wall-clock time in a named zone to the real instant it refers to.
 * Applied twice because the offset itself depends on the instant, which is
 * what makes DST boundaries work.
 */
export function zonedToUtc(
  y: number,
  mo: number,
  d: number,
  h: number,
  mi: number,
  s: number,
  tz: string,
): Date {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  const first = tzOffsetMs(new Date(guess), tz);
  const second = tzOffsetMs(new Date(guess - first), tz);
  return new Date(guess - second);
}

/** Where an instant falls on the household's calendar grid (or, given `tz`,
 *  on that zone's). */
export function localParts(at: Date, tz: string = HOUSEHOLD_TZ): {
  iso: string;
  minutes: number;
  label: string;
} {
  const parts = fmt("en-CA", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);

  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));

  return {
    iso: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: hour * 60 + minute,
    label: fmt("en-US", {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
    }).format(at),
  };
}

/**
 * The timezone an event's instants are read in. All-day events are stored at
 * UTC midnight (toDateColumn), so their days are read in UTC; timed events in
 * the household zone. Reading an all-day event in a zone west of UTC put its
 * start at 6 or 7 PM the evening before, so a one-day event covered two days.
 */
export function eventTz(allDay: boolean): string {
  return allDay ? "UTC" : HOUSEHOLD_TZ;
}

/** Where an event instant falls on the calendar: localParts in eventTz. */
export function eventParts(at: Date, allDay: boolean) {
  return localParts(at, eventTz(allDay));
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function addMonths(iso: string, n: number): string {
  const d = new Date(`${startOfMonth(iso)}T00:00:00.000Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * The 42 cells a month view needs: whole weeks from the Sunday on or before
 * the 1st. Trailing days from the neighbouring months are included so the
 * grid is always a clean six rows and doesn't reflow between months.
 */
export function monthGridDays(iso: string): string[] {
  const first = startOfMonth(iso);
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function isSameMonth(iso: string, monthIso: string): boolean {
  return iso.slice(0, 7) === monthIso.slice(0, 7);
}

export function formatMonth(iso: string): string {
  return fmt("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

export function formatWeekday(iso: string): string {
  return fmt("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

/** Same day-of-month n months on, clamped when the month is shorter. */
export function shiftMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + n, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const day = Math.min(d, lastDay);
  return `${target.getUTCFullYear()}-${String(target.getUTCMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Same date n years on. Feb 29 lands on Feb 28 in common years. */
export function shiftYears(iso: string, n: number): string {
  return shiftMonths(iso, n * 12);
}
