import "server-only";
import { loadOverdueWorkoutDays, programDayTitle, type TodayPlanned } from "@/lib/queries/workout-log";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { daySections, dayHeadline, type DayWorkoutIn } from "@/lib/workouts/blocks";
import type { Metric, MuscleGroup, WorkoutCategory } from "@/lib/workouts/catalog";

/**
 * A missed workout as its own entry among today's (0.882.0): the day it was
 * for, its name and parts, and how much of it is logged. Only its lifts: the
 * missed day's warm-up and cardio don't carry over.
 */
export type LateWorkoutCard = { date: string; title: string; parts: string[]; done: number; total: number };

function asDayWorkout(w: NonNullable<TodayPlanned>): DayWorkoutIn {
  return {
    id: w.plannedWorkoutId,
    name: w.name,
    category: (w.category ?? null) as WorkoutCategory | null,
    muscleGroup: (w.muscleGroup ?? null) as MuscleGroup | null,
    isRest: false,
    hasHiit: w.exercises.some((e) => !e.poolExerciseId),
    movements: w.exercises
      .filter((e) => e.poolExerciseId)
      .map((e) => ({ poolExerciseId: e.poolExerciseId, name: e.name, tracked: e.tracked !== false, metric: e.metric as Metric })),
  };
}

export async function lateWorkoutCards(userId: string, todayISO: string): Promise<LateWorkoutCard[]> {
  const days = await loadOverdueWorkoutDays(userId, todayISO);
  const out: LateWorkoutCard[] = [];
  for (const d of days) {
    const sections = daySections(d.workouts.filter((w) => !w.extra).map(asDayWorkout));
    const program = await dayProgramInfo(userId, d.date);
    const title = (program ? await programDayTitle(userId, d.date, program.name) : dayHeadline(sections)) || "Workout";
    let done = 0;
    let total = 0;
    for (const w of d.workouts) {
      for (const e of w.exercises.filter((x) => x.tracked !== false && !x.added)) {
        total++;
        if ((e.value != null && !e.open) || e.skipped) done++;
      }
    }
    out.push({ date: d.date, title, parts: sections.filter((s) => s.items.length > 0).map((s) => s.title), done, total });
  }
  return out;
}
