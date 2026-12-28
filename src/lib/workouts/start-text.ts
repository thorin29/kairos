import type { TargetSet } from "@/lib/workouts/programs";
import { clockText } from "@/lib/workouts/timer";

/**
 * Week 1's sets in a line (v0.866), as the Starting weights step shows them:
 * "Warm-up 75×5, 95×5, 110×3 · 130×5, 150×5, 170×5+ · 5 × 10 @ 100".
 * Same sets in a row fold up ("3 × 8 @ 150"); no weight yet: "3 × 8".
 */
const w = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function fold(sets: readonly TargetSet[]): string {
  const runs: { n: number; s: TargetSet }[] = [];
  for (const s of sets) {
    const r = runs.at(-1);
    if (r && r.s.weight === s.weight && r.s.reps === s.reps && r.s.seconds === s.seconds && !!r.s.plus === !!s.plus) r.n++;
    else runs.push({ n: 1, s });
  }
  // All different (a wave): each set as weight × reps.
  if (runs.length > 2 && runs.every((r) => r.n === 1)) {
    return runs.map(({ s }) => (s.weight != null ? `${w(s.weight)}×${s.reps}${s.plus ? "+" : ""}` : `${s.reps}${s.plus ? "+" : ""}`)).join(", ");
  }
  return runs
    .map(({ n, s }) => {
      const what = s.seconds ? clockText(s.seconds) : `${s.reps}${s.plus ? "+" : ""}`;
      return s.weight != null ? `${n} × ${what} @ ${w(s.weight)}` : `${n} × ${what}`;
    })
    .join(", ");
}

export function startSetsText(sets: readonly TargetSet[]): string {
  const warm = sets.filter((s) => s.warmup);
  const main = sets.filter((s) => !s.warmup && !s.supplemental);
  const extra = sets.filter((s) => s.supplemental);
  return [warm.length ? `Warm-up ${fold(warm)}` : "", fold(main), extra.length ? fold(extra) : ""].filter(Boolean).join(" · ");
}

export type StartLift = {
  /** "<day>:<slot>" or "add:<n>". */
  key: string;
  poolExerciseId: string;
  name: string;
  kind: "tm" | "start" | "own";
  /** The training max (tm) or starting weight (start); null: none yet. */
  value: number | null;
  unit: string;
  sets: TargetSet[];
  /** Where the number comes from. */
  from: string | null;
  /** How it moves on. */
  then: string;
  /** Kept as last time (the same kind of sets, done lately): nothing to
   *  store, the usual rules carry on from those sets. */
  same?: boolean;
};

export type StartDay = { day: number; weekday: number; name: string; lifts: StartLift[] };

export type StartPreviewInput = {
  key: string;
  days: number[];
  picks: Record<string, string | null>;
  added?: { day: number; poolExerciseId: string; scheme: string | null }[];
  schemes?: Record<string, string>;
  /** Training maxes as changed on the setup, by pool id. */
  maxes?: Record<string, number>;
  /** Starting weights as changed on the setup, by pool id. */
  startWeights?: Record<string, number>;
};

/** What Start keeps from a preview: training maxes and starting weights by pool id. */
export function startNumbers(days: StartDay[]): { maxes: Record<string, number>; startWeights: Record<string, number> } {
  const maxes: Record<string, number> = {};
  const startWeights: Record<string, number> = {};
  for (const d of days) {
    for (const l of d.lifts) {
      if (l.value == null || l.value <= 0) continue;
      if (l.kind === "tm" && maxes[l.poolExerciseId] == null) maxes[l.poolExerciseId] = l.value;
      if (l.kind === "start" && !l.same && startWeights[l.poolExerciseId] == null) startWeights[l.poolExerciseId] = l.value;
    }
  }
  return { maxes, startWeights };
}

/** Where a carried training max came from (0.905.1): as it was, or with the
 *  ended cycle's raise, hold or drop applied. */
export function carriedFrom(c: { tm: number; program: string; was?: number; reason?: string }): string {
  const f = (w: number) => (Number.isInteger(w) ? String(w) : w.toFixed(1));
  if (c.was == null) return `Carried from ${c.program}.`;
  if (c.tm === c.was) return `Carried from ${c.program}, held for the next cycle (${c.reason}).`;
  const d = c.tm - c.was;
  return `Carried from ${c.program}: ${f(c.was)} ${d > 0 ? "+" : "\u2212"}${f(Math.abs(d))} for the next cycle (${c.reason}).`;
}
