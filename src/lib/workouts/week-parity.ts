/**
 * Alternating weeks (v0.898). A novice program alternates Workout A and B
 * session by session: A-B-A one week, B-A-B the next (StrongLifts 5×5,
 * Starting Strength). With three days a week that is the same as each
 * weekday flipping every week, so a weekday holds both workouts and each
 * entry carries the parity of the weeks it shows in.
 *
 * Weeks run Sunday to Saturday, counted from a fixed Sunday, so the parity
 * of a date never depends on when anything started. Pure.
 */
import { daysBetween } from "@/lib/dates";

/** A Sunday to count weeks from. */
const ANCHOR = "1970-01-04";

/** 0 or 1: which of two alternating weeks a date falls in. */
export function weekParity(iso: string): 0 | 1 {
  const week = Math.floor(daysBetween(ANCHOR, iso) / 7);
  return (((week % 2) + 2) % 2) as 0 | 1;
}

/** The plan entries a date shows: every week's, and this week's half. */
export function parityWhere(iso: string) {
  return { OR: [{ weekParity: null }, { weekParity: weekParity(iso) }] };
}

/** Shown on this date (for rows already read). */
export function showsOn(row: { weekParity?: number | null }, iso: string): boolean {
  return row.weekParity == null || row.weekParity === weekParity(iso);
}

/**
 * The day each program slot alternates with: slots are A, B, A (days 0–2);
 * the other workout is day 1 for an A slot and day 0 for the B slot.
 */
export function alternateDay(slot: number): number {
  return slot % 2 === 0 ? 1 : 0;
}
