import { bellAtOrUnder } from "@/lib/workouts/bells";
import { daysBetween } from "@/lib/dates";

/**
 * Where a lift starts when a program begins (v0.866): one strength number per
 * lift, from real sets, used only to work out weights (charts keep showing
 * actual numbers only).
 *
 * - The number is the best estimated 1-rep max (Epley: weight × (1 + reps/30),
 *   the formula 5/3/1 uses) from sets of 1–10 reps in the last 8 weeks.
 *   Above 10 reps the estimate gets unreliable, so those sets don't count.
 *   Nothing in 8 weeks: the newest day's best, marked older.
 * - A training max is 90% of it (standard 5/3/1).
 * - A rep scheme starts at the weight for its lowest reps with 2 reps left in
 *   the tank (owner, Dec 9): the weight you could do (reps + 2) times.
 */

export const STRENGTH_WEEKS = 8;
const MAX_REPS = 10;
/** Reps left in the tank in a new rep scheme's first week (owner: 2). */
export const START_RIR = 2;

export type StrengthSet = { weight: number | null; reps: number | null; date: string };
export type Strength = {
  /** Estimated 1-rep max. */
  e1rm: number;
  /** The set it came from. */
  weight: number;
  reps: number;
  date: string;
  /** From the last 8 weeks; false when only older sets were found. */
  recent: boolean;
};

/** Estimated one-rep max (Epley); reps past `capReps` count as that many. */
export const epley = (weight: number, reps: number, capReps = Infinity) => weight * (1 + Math.min(reps, capReps) / 30);


/** The best estimate from the last 8 weeks, else the newest day's best. */
export function bestStrength(sets: readonly StrengthSet[], todayISO: string): Strength | null {
  const ok = sets.filter(
    (s): s is { weight: number; reps: number; date: string } =>
      s.weight != null && s.weight > 0 && s.reps != null && s.reps >= 1 && s.reps <= MAX_REPS && s.date < todayISO,
  );
  if (ok.length === 0) return null;
  const pick = (list: typeof ok, recent: boolean): Strength | null => {
    let best: Strength | null = null;
    for (const s of list) {
      const e = epley(s.weight, s.reps);
      if (!best || e > best.e1rm || (e === best.e1rm && s.date > best.date)) best = { e1rm: e, weight: s.weight, reps: s.reps, date: s.date, recent };
    }
    return best;
  };
  const recent = ok.filter((s) => daysBetween(s.date, todayISO) <= STRENGTH_WEEKS * 7);
  if (recent.length) return pick(recent, true);
  const newest = ok.reduce((d, s) => (s.date > d ? s.date : d), "");
  return pick(
    ok.filter((s) => s.date === newest),
    false,
  );
}

/** Rounded down to a weight that can be loaded (a bell on hand when given). */
function loadDown(w: number, unit: string, sizes?: readonly number[] | null): number | null {
  if (sizes && sizes.length) {
    const b = bellAtOrUnder(w, sizes);
    return b > 0 ? b : null;
  }
  const step = unit === "kg" ? 2.5 : 5;
  const out = Math.floor(w / step) * step;
  return out > 0 ? out : null;
}

/** The weight for `reps` with `rir` reps left in the tank. */
export function weightForRepsInTank(
  e1rm: number,
  reps: number,
  unit: string,
  rir = START_RIR,
  sizes?: readonly number[] | null,
): number | null {
  return loadDown(e1rm / (1 + (reps + rir) / 30), unit, sizes);
}

/** A training max: 90% of the estimate, to the nearest loadable weight. */
export function trainingMaxFromStrength(s: Strength, unit: string): number {
  const step = unit === "kg" ? 2.5 : 5;
  return Math.round((s.e1rm * 0.9) / step) * step;
}

/** "185 × 5 on Dec 2". */
export function strengthSource(s: Strength): string {
  const d = new Date(`${s.date}T12:00:00Z`);
  const md = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const w = Number.isInteger(s.weight) ? String(s.weight) : s.weight.toFixed(1);
  return `${w} × ${s.reps} on ${md}`;
}

/**
 * A max-test day's sets for one lift (v0.868), the NSCA / HPRC 1-rep max
 * protocol worked out from an estimated max (a training max ÷ 0.9, else the
 * best recent estimate):
 *   light warm-up 5–10 reps (~45%), rest 1 min
 *   3–5 reps heavier (~65%), rest 2 min
 *   a near-max 2–3 (~85%), rest 2–4 min
 *   singles: ~92%, ~100%, then a try past it — up when one is made; after a
 *   miss, rest and take 2.5–5% off (5–10% lower body). Within 3–5 attempts.
 * The last attempt is worked out to the pound (fractional plates, if owned,
 * load it; otherwise the plates round it down).
 */
export function maxTestSets(est: number, lower: boolean, unit: string): {
  weight: number;
  reps: number;
  pct: number;
  warmup?: boolean;
  top?: boolean;
  /** A single to make or miss (0.928.0): it can be marked missed. */
  attempt?: boolean;
}[] {
  const step = unit === "kg" ? 2.5 : 5;
  const round = (w: number, by = step) => Math.max(by, Math.round(w / by) * by);
  const fine = unit === "kg" ? 0.5 : 1;
  const past = lower ? 1.03 : 1.025;
  return [
    { weight: round(est * 0.45), reps: 8, pct: 0.45, warmup: true },
    { weight: round(est * 0.65), reps: 4, pct: 0.65, warmup: true },
    { weight: round(est * 0.85), reps: 2, pct: 0.85, warmup: true },
    { weight: round(est * 0.92), reps: 1, pct: 0.92, top: true, attempt: true },
    { weight: round(est), reps: 1, pct: 1, top: true, attempt: true },
    { weight: round(est * past, fine), reps: 1, pct: past, top: true, attempt: true },
  ];
}

/** After a missed attempt (NSCA): how much to take off. */
export const MAX_TEST_DROP = { upper: "2.5–5%", lower: "5–10%" } as const;
