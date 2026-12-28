/**
 * Mobility rotation (0.905): a Mobility day can hold several routines that
 * take turns, one a week, like the Core, Arms and Isometric rotations. The
 * plan entry's `warmup` is the routine in place; `routineRotation` holds the
 * order and where it is. It moves on the day after it's done on its weekday,
 * once for each such day, so a week it isn't done keeps the same routine.
 * Pure.
 */
import { addDays, dayOfWeek } from "@/lib/dates";

export type RoutineRotation = { ids: string[]; at: number; since: string };

export function cleanRoutineRotation(raw: unknown): RoutineRotation | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { ids?: unknown; at?: unknown; since?: unknown };
  const ids = Array.isArray(r.ids) ? [...new Set(r.ids.filter((x): x is string => typeof x === "string" && !!x))].slice(0, 12) : [];
  if (ids.length < 2) return null;
  const at = Number.isInteger(r.at) && (r.at as number) >= 0 ? (r.at as number) % ids.length : 0;
  const since = typeof r.since === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.since) ? r.since : "2000-01-01";
  return { ids, at, since };
}

/** Where the rotation is today: a step for each of its weekdays from `since`
 *  up to yesterday that it was done on (`doneOn`, ISO dates). */
export function stepRoutineRotation(rot: RoutineRotation, weekday: number, doneOn: readonly string[], today: string): RoutineRotation {
  const days = new Set(doneOn.filter((d) => d >= rot.since && d < today && dayOfWeek(d) === weekday));
  if (days.size === 0) return rot;
  return { ids: rot.ids, at: (rot.at + days.size) % rot.ids.length, since: today };
}

/** The routine due on a day still to come, counting on each week's being
 *  done in turn: one step for each of its weekdays after today up to it. */
export function routineAhead(rot: RoutineRotation, weekday: number, dayISO: string, today: string): string {
  let steps = 0;
  for (let d = addDays(today, 1); d < dayISO; d = addDays(d, 1)) if (dayOfWeek(d) === weekday) steps++;
  // Today's, if it's that weekday and not done yet, is the one in place; the
  // next is a step on.
  if (dayOfWeek(today) === weekday && dayISO > today) steps++;
  return rot.ids[(rot.at + steps) % rot.ids.length];
}
