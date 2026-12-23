import type { TodayPlanned } from "@/lib/queries/workout-log";
import type { DayWorkoutIn } from "@/lib/workouts/blocks";
import type { Metric, MuscleGroup, WorkoutCategory } from "@/lib/workouts/catalog";

/** A day's planned workout in the shape the day's sections are laid out from
 *  (blocks.ts). A one-result plan (HIIT) carries a single movement with no id.
 *  One copy (0.884.0; the phone API, late workouts and Swap day each had one). */
export function asDayWorkout(w: NonNullable<TodayPlanned>): DayWorkoutIn {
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
