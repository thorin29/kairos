/**
 * Book goals as pages a day (v0.817).
 *
 * A book's goals are a chain: reach page X by one date, page Z by a later
 * one. The goal in play is the first not yet due (else the last). What
 * matters is what to read now: the pages left to it — catch-up from any
 * missed goal included — over the days left (today counted).
 *
 * Behind means a goal's date has passed short of it (v0.818.1): how far
 * short, and that goal's date. Falling behind inside a goal shows as a
 * bigger pages-a-day number, not as red — being "behind steady reading"
 * while the goal is still reachable read as behind when it wasn't.
 *
 * The bar (v0.830) is how much of this stretch is read: from where it began
 * (the last goal reached, or where the first goal started) to the goal in
 * play. 2 pages into a 25-page month is 8%, not page 369 of 392 = 94%.
 * Overdue (v0.830): every goal's date has passed short of it — nothing to
 * spread over days; the reader sets a new goal. `onPace`/`ahead`/`tickPct`
 * stay for older apps. Pure, for the tests.
 */

export type PaceGoal = {
  startPage: number;
  target: number;
  /** ISO date (YYYY-MM-DD) or full ISO; only the date counts. */
  dueDate: string;
  /** When the goal was set; the first goal's stretch starts then. */
  createdAt: string;
};

export type BookPace = {
  /** Pages (or chapters) a day to reach the goal in play on time. */
  perDay: number;
  left: number;
  daysLeft: number;
  target: number;
  dueDate: string;
  position: number;
  /** Where steady reading would have you today. */
  onPace: number;
  /** Behind that, or short of a missed goal: how far, and that goal's date. */
  behind: number;
  missedDue: string | null;
  ahead: number;
  /** Share of the stretch read (0–100), and where on pace sits on it. */
  barPct: number;
  tickPct: number;
  /** Every goal's date has passed short of it (v0.830): perDay and daysLeft are 0. */
  overdue: boolean;
};

const day = (iso: string) => iso.slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${day(b)}T12:00:00Z`) - Date.parse(`${day(a)}T12:00:00Z`)) / 86_400_000);

export function bookPace(position: number, goals: readonly PaceGoal[], todayISO: string): BookPace | null {
  if (goals.length === 0) return null;
  const sorted = [...goals].sort((a, b) => day(a.dueDate).localeCompare(day(b.dueDate)));
  const ai = Math.max(0, sorted.findIndex((g) => day(g.dueDate) >= todayISO));
  const active = sorted.findIndex((g) => day(g.dueDate) >= todayISO) < 0 ? sorted[sorted.length - 1] : sorted[ai];
  const activeIdx = sorted.indexOf(active);
  // The first goal not met, up to the one in play: where the stretch begins.
  let first = activeIdx;
  for (let i = 0; i < activeIdx; i++) {
    if (sorted[i].target > position) {
      first = i;
      break;
    }
  }
  const startPage = sorted[first].startPage;
  const startDay = first === 0 ? day(sorted[0].createdAt) : day(sorted[first - 1].dueDate);
  const span = Math.max(1, active.target - startPage);
  const total = Math.max(1, daysBetween(startDay, active.dueDate));
  const frac = Math.min(1, Math.max(0, daysBetween(startDay, todayISO) / total));
  const onPace = Math.round(startPage + span * frac);

  const left = Math.max(0, active.target - position);
  const overdue = day(active.dueDate) < todayISO && left > 0;
  const daysLeft = overdue ? 0 : Math.max(1, daysBetween(todayISO, active.dueDate) + 1);
  // Where this stretch began: the last goal reached, else the first goal's start.
  const stretchFrom = first > 0 ? Math.max(sorted[first - 1].target, startPage) : startPage;
  const stretch = Math.max(1, active.target - stretchFrom);
  // The latest goal already due and not met.
  const missed = [...sorted].reverse().find((g) => day(g.dueDate) < todayISO && g.target > position) ?? null;
  const behind = missed ? missed.target - position : 0;
  return {
    perDay: left === 0 || overdue ? 0 : Math.ceil(left / daysLeft),
    left,
    daysLeft,
    target: active.target,
    dueDate: day(active.dueDate),
    position,
    onPace,
    behind,
    missedDue: missed ? day(missed.dueDate) : null,
    ahead: missed ? 0 : Math.max(0, position - onPace),
    barPct: Math.round(Math.min(1, Math.max(0, (position - stretchFrom) / stretch)) * 100),
    tickPct: Math.round(frac * 100),
    overdue,
  };
}
