// Dependency-free, so it can be tested on its own and shared by the server,
// the web form and (by the same rules, in Kotlin) the app.
/**
 * Task reminders (v0.839): several per task, each "before" the due time.
 *
 * A task has a due date and, optionally, a due time (`dueMinute`, minutes from
 * local midnight). Each reminder is a whole number of minutes BEFORE an anchor:
 *
 *   - with a due time, the anchor is the due time: 60 = "1 hour before",
 *     1440 = "1 day before", 0 = "At the due time";
 *   - with no due time, the anchor is the start of the due day: -480 = "On
 *     the day at 8:00 AM", 300 = "1 day before at 7:00 PM" (5 hours before
 *     midnight).
 *
 * One signed list covers both, the same shape as an event's reminders. The
 * old single "Remind me at 9:00 AM" (`notifyMinutes` = 540) is the no-time
 * reminder -540; `notifyMinutes` is still written for older apps as the time
 * of day of the first reminder that falls on the due day.
 */
import { addDays, daysBetween, formatDue, formatWeekday, zonedToUtc } from "@/lib/dates";

export const MAX_REMINDERS = 5;
const DAY = 1440;

/** The choices offered with a due time, in minutes before. */
export const TIMED_CHOICES: readonly number[] = [0, 15, 60, 1440, 2 * 1440, 7 * 1440];

/**
 * How far apart a repeating task's occurrences can be, in minutes: a reminder
 * must land after the occurrence before it, so its lead has to be less than
 * this. Null for a one-off (any lead).
 */
export function periodMinutes(recur: { freq: string; interval: number; byday?: string[] | string | null } | null): number | null {
  if (!recur) return null;
  const n = Math.max(1, Math.round(recur.interval) || 1);
  switch (recur.freq) {
    case "DAILY":
      return n * DAY;
    case "WEEKLY": {
      const days = (Array.isArray(recur.byday) ? recur.byday : (recur.byday ?? "").split(",")).filter(Boolean);
      if (n === 1 && days.length > 1) {
        // The shortest gap between picked weekdays, wrapping the week.
        const order = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
        const idx = [...new Set(days.map((d) => order.indexOf(d.toUpperCase())).filter((i) => i >= 0))].sort((a, b) => a - b);
        let gap = 7;
        for (let i = 0; i < idx.length; i++) gap = Math.min(gap, ((idx[(i + 1) % idx.length] - idx[i] + 7) % 7) || 7);
        return gap * DAY;
      }
      return n * 7 * DAY;
    }
    case "MONTHLY":
      return n * 28 * DAY;
    case "YEARLY":
      return n * 365 * DAY;
    default:
      return null;
  }
}

/**
 * The lead of a reminder: how long before the task is due it fires. With no
 * due time a task is due at the end of its day, so "On the day at 8:00 AM" is
 * still 16 hours ahead.
 */
export function leadMinutes(r: number, dueMinute: number | null): number {
  return dueMinute == null ? r + DAY : r;
}

/**
 * Clean a list: whole numbers, one of each, in range, earliest first, at
 * most five; for a repeating task, none reaching back past the occurrence
 * before (a daily task can't have "1 day before").
 */
export function cleanReminders(list: unknown, dueMinute: number | null, period: number | null): number[] {
  if (!Array.isArray(list)) return [];
  const out = new Set<number>();
  for (const v of list) {
    const r = Math.round(Number(v));
    if (!Number.isFinite(r)) continue;
    // With a time: from the due time to four weeks before. Without: from the
    // end of the due day back four weeks.
    if (dueMinute == null ? r < -(DAY - 1) || r > 28 * DAY : r < 0 || r > 28 * DAY) continue;
    if (period != null && leadMinutes(r, dueMinute) >= period) continue;
    out.add(r);
  }
  return [...out].sort((a, b) => b - a).slice(0, MAX_REMINDERS);
}

/** A reminder from the old single time of day. */
export function fromNotifyMinutes(n: number | null | undefined): number[] {
  return typeof n === "number" && n >= 0 && n < DAY ? [-Math.round(n)] : [];
}

/** For older apps: the time of day of the first reminder on the due day. */
export function toNotifyMinutes(dueMinute: number | null, reminders: readonly number[]): number | null {
  const onDay = reminders
    .map((r) => (dueMinute == null ? -r : dueMinute - r))
    .filter((m) => m >= 0 && m < DAY)
    .sort((a, b) => a - b);
  return onDay[0] ?? null;
}

/** Minutes from local midnight of the due day at which a reminder fires
 *  (negative = an earlier day). */
export function fireMinute(r: number, dueMinute: number | null): number {
  return (dueMinute ?? 0) - r;
}

/** "9:00 AM". */
export function clock(min: number): string {
  const m = ((min % DAY) + DAY) % DAY;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  return `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

/** "1 hour before", "On the day at 8:00 AM", "1 day before at 7:00 PM". */
export function reminderLabel(r: number, dueMinute: number | null): string {
  if (dueMinute != null) {
    if (r === 0) return "At the due time";
    return `${span(r)} before`;
  }
  const f = -r;
  const daysBefore = f >= 0 ? 0 : Math.ceil(-f / DAY);
  const tod = f + daysBefore * DAY;
  if (daysBefore === 0) return `On the day at ${clock(tod)}`;
  const when = daysBefore === 1 ? "1 day" : daysBefore === 7 ? "1 week" : `${daysBefore} days`;
  return `${when} before at ${clock(tod)}`;
}

/** A no-time reminder from its parts: days before and a time of day. */
export function dayReminder(daysBefore: number, minuteOfDay: number): number {
  return daysBefore * DAY - minuteOfDay;
}

/** "15 minutes", "1 hour", "2 days", "1 week". */
export function span(min: number): string {
  if (min % (7 * DAY) === 0) return plural(min / (7 * DAY), "week");
  if (min % DAY === 0) return plural(min / DAY, "day");
  if (min % 60 === 0) return plural(min / 60, "hour");
  return plural(min, "minute");
}

function plural(n: number, w: string): string {
  return `${n} ${w}${n === 1 ? "" : "s"}`;
}

/**
 * A task's due time and reminders from whatever the caller sent: the new
 * fields, or (older apps, the old form) a single time of day. Returns the
 * three columns to store.
 */
export function resolveReminders(
  input: { dueMinute?: unknown; reminders?: unknown; notifyMinutes?: unknown },
  period: number | null,
): { dueMinute: number | null; reminders: number[]; notifyMinutes: number | null } {
  const dm = Math.round(Number(input.dueMinute));
  const dueMinute = input.dueMinute != null && Number.isFinite(dm) && dm >= 0 && dm < DAY ? dm : null;
  const raw = Array.isArray(input.reminders)
    ? input.reminders
    : fromNotifyMinutes(typeof input.notifyMinutes === "number" ? input.notifyMinutes : null);
  const reminders = cleanReminders(raw, dueMinute, period);
  return { dueMinute, reminders, notifyMinutes: toNotifyMinutes(dueMinute, reminders) };
}

/** The due time and reminders from a JSON body (top level or `recur`). */
export function bodyReminders(b: Record<string, unknown>): {
  dueMinute: number | null;
  reminders: number[] | null;
} {
  const dm = typeof b.dueMinute === "number" ? b.dueMinute : null;
  const reminders = Array.isArray(b.reminders)
    ? b.reminders.map(Number).filter((n) => Number.isFinite(n))
    : null;
  return { dueMinute: dm, reminders };
}

/**
 * When each reminder goes off, as epoch ms: a due day and time are household
 * wall-clock, so the instants are worked out in that zone (DST-safe).
 */
export function alertTimes(
  dueISO: string,
  dueMinute: number | null,
  reminders: number[],
  tz: string,
): number[] {
  const out: number[] = [];
  for (const r of reminders) {
    const fm = fireMinute(r, dueMinute);
    const dayOff = Math.floor(fm / DAY);
    const min = fm - dayOff * DAY;
    const [y, mo, d] = addDays(dueISO, dayOff).split("-").map(Number);
    out.push(zonedToUtc(y, mo, d, Math.floor(min / 60), min % 60, 0, tz).getTime());
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

/**
 * When a task is due, for the Tasks tile (v0.839): "Today", "Tomorrow", "Sat"
 * this week, "Dec 30, 2026" further out or late, with " · 7:00 PM" when it
 * has a due time.
 */
export function taskWhen(dueISO: string, today: string, dueMinute: number | null): string {
  const d = daysBetween(today, dueISO);
  const day =
    d === 0 ? "Today" : d === 1 ? "Tomorrow" : d === -1 ? "Yesterday" : d > 1 && d < 7 ? formatWeekday(dueISO) : formatDue(dueISO);
  return dueMinute == null ? day : `${day} · ${clock(dueMinute)}`;
}
