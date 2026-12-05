/**
 * Cardio programs (v0.847): a Cardio part can follow a plan that moves on a
 * session at a time, instead of "any cardio". Pure; cardio-plan-run.ts keeps
 * the plan's entries named for the sessions due.
 *
 *  - Couch to 5K: the NHS plan as published (nhs.uk, Couch to 5K running
 *    plan): 9 weeks, 3 runs a week with a rest day between, every run with a
 *    5-minute walk to warm up and to cool down, ending with a 30-minute run.
 *  - Aerobic base: 8 weeks, 3 days a week, any cardio (row, run, bike, ruck).
 *    From week 3 one day is 4 × 4 minutes hard (90–95% of max heart rate)
 *    with 3 minutes easy between, after a 10-minute warm-up: the protocol
 *    that raised VO2max more than steady training in Helgerud 2007 (3 days a
 *    week for 8 weeks). The other days are easy enough to talk, most of the
 *    week at low intensity as polarized training does (Seiler; Silva
 *    Oliveira 2024 meta-analysis). The easy days growing 5 minutes every
 *    two weeks is a gentle choice of ours, not from a study.
 *
 * A session moves on when cardio is logged, not by the calendar: a missed
 * day repeats the session, which is what the NHS plan suggests too.
 */

export type CardioPlanKey = "c25k" | "base";
export const CARDIO_PLANS: readonly CardioPlanKey[] = ["c25k", "base"];
export const isCardioPlan = (v: unknown): v is CardioPlanKey => v === "c25k" || v === "base";

export const CARDIO_PLAN_LABEL: Record<CardioPlanKey, string> = { c25k: "Couch to 5K", base: "Aerobic base" };
export const CARDIO_PLAN_ABOUT: Record<CardioPlanKey, string> = {
  c25k: "The NHS plan: 9 weeks, 3 runs a week, from 1-minute runs to 30 minutes running. Every run starts and ends with a 5-minute walk.",
  base: "8 weeks, 3 days, any cardio. Two easy days (you can talk) and, from week 3, one day of 4 × 4 minutes hard with 3 minutes easy between, after 10 easy minutes.",
};
/** The days a week each plan wants. */
export const CARDIO_PLAN_DAYS: Record<CardioPlanKey, number> = { c25k: 3, base: 3 };

type Session = { week: number; text: string };

const C25K: Session[] = [
  ...[1, 2, 3].map(() => ({ week: 1, text: "8 × run 1 min, walk 90 s" })),
  ...[1, 2, 3].map(() => ({ week: 2, text: "6 × run 90 s, walk 2 min" })),
  ...[1, 2, 3].map(() => ({ week: 3, text: "2 × (run 90 s, walk 90 s, run 3, walk 3)" })),
  ...[1, 2, 3].map(() => ({ week: 4, text: "Run 3, walk 1½, run 5, walk 2½, run 3, walk 1½, run 5" })),
  { week: 5, text: "3 × run 5 min, walk 3 min" },
  { week: 5, text: "Run 8 min, walk 5, run 8" },
  { week: 5, text: "Run 20 min" },
  { week: 6, text: "Run 5, walk 3, run 8, walk 3, run 5" },
  { week: 6, text: "Run 10 min, walk 3, run 10" },
  { week: 6, text: "Run 25 min" },
  ...[1, 2, 3].map(() => ({ week: 7, text: "Run 25 min" })),
  ...[1, 2, 3].map(() => ({ week: 8, text: "Run 28 min" })),
  ...[1, 2, 3].map(() => ({ week: 9, text: "Run 30 min" })),
];

const EASY = [20, 25, 25, 30, 30, 35, 35, 40];
const BASE: Session[] = EASY.flatMap((easy, i) => {
  const week = i + 1;
  if (week <= 2) return [1, 2, 3].map(() => ({ week, text: `Easy ${easy} min (you can talk)` }));
  const hard = week === 3 ? "3 × 4 min hard, 3 min easy" : "4 × 4 min hard, 3 min easy";
  return [
    { week, text: `Easy ${easy} min (you can talk)` },
    { week, text: hard },
    { week, text: `Easy ${easy} min (you can talk)` },
  ];
});

const SESSIONS: Record<CardioPlanKey, Session[]> = { c25k: C25K, base: BASE };
const SHORT: Record<CardioPlanKey, string> = { c25k: "C25K", base: "Base" };

export const cardioPlanLength = (key: CardioPlanKey) => SESSIONS[key].length;

/** A session's entry name: "C25K W3 · 2 × (run 90 s, …)". Past the end, the
 *  last session again, marked done. */
export function cardioSessionName(key: CardioPlanKey, index: number): string {
  const list = SESSIONS[key];
  const i = Math.max(0, Math.min(list.length - 1, index));
  const s = list[i];
  return index >= list.length ? `${SHORT[key]} done · ${s.text}` : `${SHORT[key]} W${s.week} · ${s.text}`;
}

/** "week 3 of 9" or "finished", for Your plan. */
export function cardioPlanProgress(key: CardioPlanKey, done: number): string {
  const list = SESSIONS[key];
  if (done >= list.length) return "finished";
  return `week ${list[done].week} of ${list[list.length - 1].week}`;
}

/**
 * Which session each plan weekday shows this week: the next one goes on the
 * next plan day from today (today's own if today is logged), then on in order.
 * `done`: cardio days logged since it started, today included.
 */
export function sessionsByWeekday(planDays: readonly number[], todayDow: number, todayLogged: boolean, done: number): Map<number, number> {
  const out = new Map<number, number>();
  const set = new Set(planDays);
  let next = done;
  for (let k = 0; k < 7; k++) {
    const dow = (todayDow + k) % 7;
    if (!set.has(dow)) continue;
    if (k === 0 && todayLogged) out.set(dow, done - 1);
    else out.set(dow, next++);
  }
  return out;
}
