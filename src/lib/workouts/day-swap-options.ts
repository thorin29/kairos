import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, toDateColumn } from "@/lib/dates";
import { loadTodayPlannedWorkouts, planHasLog, programDayTitle, type TodayPlanned } from "@/lib/queries/workout-log";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { daySections, dayHeadline, type DayWorkoutIn } from "@/lib/workouts/blocks";
import type { Metric, MuscleGroup, WorkoutCategory } from "@/lib/workouts/catalog";
import { mondayOfWeek, swappedWith } from "@/lib/workouts/day-swap";
import { swapDays, swapsFor } from "@/lib/workouts/day-swap-run";
import { sportDaysBetween } from "@/lib/sport/day";

/**
 * Swap day (0.883.0): trade today's workout with a later day this week, by
 * choice (the game card's swap, v0.677, was the only way in). This week only,
 * through the same swaps the game card writes, so a program keeps its week.
 * Days already logged don't move, and a day swapped once is undone first.
 */
export type SwapOption = { dow: number; date: string; label: string; title: string; game: boolean };

const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

async function titleOf(userId: string, iso: string, workouts: NonNullable<TodayPlanned>[]): Promise<string> {
  const real = workouts.filter((w) => !w.extra);
  if (real.length === 0) return "Rest day";
  const program = await dayProgramInfo(userId, iso);
  if (program) return programDayTitle(userId, iso, program.name);
  return dayHeadline(daySections(real.map(asDayWorkout))) || "Workout";
}

async function loggedOn(userId: string, iso: string): Promise<boolean> {
  const n = await prisma.workoutSession.count({ where: { userId, date: toDateColumn(iso), isRest: false } });
  return n > 0;
}

/** Whether today can be swapped, and with which days. */
export async function swapOptions(userId: string, todayISO: string): Promise<{ canSwap: boolean; options: SwapOption[] }> {
  const swaps = await swapsFor(userId);
  if (swappedWith(swaps, todayISO) != null) return { canSwap: false, options: [] };
  const today = await loadTodayPlannedWorkouts(userId, todayISO);
  if ((await loggedOn(userId, todayISO)) || today.some((w) => planHasLog(w))) return { canSwap: false, options: [] };
  const sunday = addDays(mondayOfWeek(todayISO), 6);
  const games = new Set(
    (await sportDaysBetween(userId, todayISO, sunday, { playingOnly: true })).filter((s) => s.kind === "GAME").map((s) => s.date),
  );
  const todayTitle = await titleOf(userId, todayISO, today);
  const options: SwapOption[] = [];
  for (let d = addDays(todayISO, 1); d <= sunday; d = addDays(d, 1)) {
    if (swappedWith(swaps, d) != null || (await loggedOn(userId, d))) continue;
    const title = await titleOf(userId, d, await loadTodayPlannedWorkouts(userId, d));
    // Two rest days, or the same workout, change nothing.
    if (title === "Rest day" && todayTitle === "Rest day") continue;
    options.push({ dow: dayOfWeek(d), date: d, label: SHORT[dayOfWeek(d)], title, game: games.has(d) });
  }
  return { canSwap: options.length > 0, options };
}

/** Swap today with one of its options; false when that day isn't one. */
export async function swapToday(userId: string, todayISO: string, withDow: number): Promise<boolean> {
  const { options } = await swapOptions(userId, todayISO);
  if (!options.some((o) => o.dow === withDow)) return false;
  await swapDays(userId, todayISO, withDow);
  return true;
}
