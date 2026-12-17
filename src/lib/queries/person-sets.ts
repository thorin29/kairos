import "server-only";
import { prisma, writesTo } from "@/lib/prisma";

/**
 * Every movement set one person has logged (0.878.0), read once and shared:
 * the Exercise board, its charts, the body heat map, the movement stats and
 * the comparisons each used to read the whole history again on their own.
 * Each takes its own slice with the same conditions its query had (below).
 *
 * Kept until a set, session or movement changes (counted writes), and at
 * most 30 seconds, so the board's several reads and the phone's progress
 * view share one.
 */
export type PersonSet = {
  poolExerciseId: string;
  swappedFromId: string | null;
  weight: number | null;
  reps: number | null;
  distance: number | null;
  meters: number | null;
  seconds: number | null;
  finished: boolean;
  createdAt: Date;
  session: {
    userId: string;
    date: Date;
    completedOn: Date | null;
    intent: string | null;
    category: string | null;
    isRest: boolean;
  };
  poolExercise: {
    name: string;
    category: string;
    muscleGroup: string | null;
    metric: string | null;
    equipment: string | null;
  } | null;
};

const MODELS = ["SessionSet", "WorkoutSession", "PoolExercise"] as const;
const MAX_MS = 30_000;
const memo = new Map<string, { key: number; at: number; rows: Promise<PersonSet[]> }>();

export function loadPersonSets(userId: string): Promise<PersonSet[]> {
  if (process.env.VITEST) return readPersonSets(userId);
  const key = writesTo(MODELS);
  const now = Date.now();
  const hit = memo.get(userId);
  if (hit && hit.key === key && now - hit.at < MAX_MS) return hit.rows;
  const rows = readPersonSets(userId);
  memo.set(userId, { key, at: now, rows });
  rows.catch(() => {
    if (memo.get(userId)?.rows === rows) memo.delete(userId);
  });
  return rows;
}

async function readPersonSets(userId: string): Promise<PersonSet[]> {
  return (await prisma.sessionSet.findMany({
    where: { poolExerciseId: { not: null }, session: { userId } },
    select: {
      poolExerciseId: true,
      swappedFromId: true,
      weight: true,
      reps: true,
      distance: true,
      meters: true,
      seconds: true,
      finished: true,
      createdAt: true,
      session: { select: { userId: true, date: true, completedOn: true, intent: true, category: true, isRest: true } },
      poolExercise: { select: { name: true, category: true, muscleGroup: true, metric: true, equipment: true } },
    },
  })) as unknown as PersonSet[];
}

// The slices, each the same as the query it replaced.

/** The board's weight sets: a weight, a WEIGHTS movement (rest days too, as before). */
export const boardWeightSets = (rows: PersonSet[]) =>
  rows.filter((r) => r.weight != null && r.poolExercise?.category === "WEIGHTS");

/** Bodyweight charts: reps with no weight, a REPS movement in a muscle group other than core. */
export const bodyweightSets = (rows: PersonSet[]) =>
  rows.filter(
    (r) =>
      r.weight == null &&
      r.reps != null &&
      r.reps > 0 &&
      !r.session.isRest &&
      r.poolExercise?.metric === "REPS" &&
      r.poolExercise.muscleGroup != null &&
      r.poolExercise.muscleGroup !== "CORE",
  );

/** The heat map: finished sets with reps or a hold, not on a rest day. */
export const heatSets = (rows: PersonSet[]) =>
  rows.filter(
    (r) => r.finished && ((r.reps != null && r.reps > 0) || (r.seconds != null && r.seconds > 0)) && !r.session.isRest,
  );

/** Movement stats: these movements' sets that carried a weight. */
export const statSets = (rows: PersonSet[], ids: readonly string[]) => {
  const want = new Set(ids);
  return rows.filter((r) => want.has(r.poolExerciseId) && r.weight != null);
};
