import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, fromDateColumn, toDateColumn } from "@/lib/dates";
import { loadOverdueWorkoutDays, loadTodayPlannedWorkouts, programDayTitle, type OverdueWorkoutDay } from "@/lib/queries/workout-log";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { daySections, dayHeadline, dayTitle } from "@/lib/workouts/blocks";
import { asDayWorkout } from "@/lib/workouts/as-day-workout";
import { simplePlansFor } from "@/lib/workouts/cardio-run";

/**
 * A missed workout as its own entry among today's (0.882.0): the day it was
 * for, its name and parts, and how much of it is done. Everything on its day
 * counts (0.924.0): lifts, warm-up and cardio, the same as on its day. The day
 * stays late until all of it is done or skipped (loadOverdueWorkoutDays).
 * `finished` (0.924.0): logged late and done, shown on the day it was done on.
 */
export type LateWorkoutCard = { date: string; title: string; parts: string[]; done: number; total: number; finished?: boolean };

async function cardFor(userId: string, date: string, workouts: OverdueWorkoutDay["workouts"]): Promise<LateWorkoutCard> {
  const sections = daySections(workouts.filter((w) => !w.extra).map(asDayWorkout));
  const program = await dayProgramInfo(userId, date);
  const simple = await simplePlansFor(userId, date);
  const title =
    (program ? await programDayTitle(userId, date, program.name) : dayTitle(sections) || dayHeadline(sections)) ||
    simple.map((p) => p.name).join(" \u00b7 ") ||
    "Workout";
  let done = 0;
  let total = 0;
  for (const w of workouts.filter((x) => !x.extra)) {
    for (const e of w.exercises.filter((x) => x.tracked !== false && !x.added)) {
      total++;
      if ((e.value != null && !e.open) || e.skipped) done++;
    }
  }
  // Its day's Warm-up, Mobility, Stretching and Cardio, done or skipped.
  for (const p of simple) {
    total++;
    if (p.done || p.skipped) done++;
  }
  const parts = sections.filter((s) => s.items.length > 0).map((s) => s.title);
  if (simple.some((p) => p.category === "CARDIO") && !parts.includes("Cardio")) parts.push("Cardio");
  return { date, title, parts, done, total };
}

export async function lateWorkoutCards(userId: string, todayISO: string): Promise<LateWorkoutCard[]> {
  const days = await loadOverdueWorkoutDays(userId, todayISO);
  return Promise.all(days.map((d) => cardFor(userId, d.date, d.workouts)));
}

/**
 * Late workouts done on a day (0.924.0), for that day's page ever after: each
 * earlier day logged on it and no longer late, as a "logged late" card.
 */
export async function doneLateCards(userId: string, dayISO: string, todayISO: string): Promise<LateWorkoutCard[]> {
  const still = dayISO === todayISO ? new Set((await loadOverdueWorkoutDays(userId, todayISO)).map((d) => d.date)) : new Set<string>();
  const out: LateWorkoutCard[] = [];
  for (const d of await finishedLateOn(userId, dayISO)) {
    if (still.has(d)) continue;
    const workouts = (await loadTodayPlannedWorkouts(userId, d, { withExtras: true })).filter((w) => w.exercises.length > 0);
    out.push({ ...(await cardFor(userId, d, workouts)), finished: true });
  }
  return out;
}

/** The days a day's workout was logged late on (0.924.0), for its own page. */
export async function loggedLateOn(userId: string, dayISO: string): Promise<string[]> {
  const rows = (await prisma.workoutSession.findMany({
    where: { userId, isRest: false, date: toDateColumn(dayISO), completedOn: { gt: toDateColumn(dayISO) } },
    select: { completedOn: true },
  })) as { completedOn: Date | null }[];
  return [...new Set(rows.flatMap((r) => (r.completedOn ? [fromDateColumn(r.completedOn)] : [])))].sort();
}

/**
 * Earlier days logged on a day (0.923.0 for today; any day since 0.924.0):
 * sessions with `completedOn` that day for a day up to a week before. Today,
 * such a day's page stays open for Lift more; on any day, it's listed.
 */
export async function finishedLateOn(userId: string, todayISO: string): Promise<string[]> {
  const rows = (await prisma.workoutSession.findMany({
    where: {
      userId,
      isRest: false,
      completedOn: toDateColumn(todayISO),
      date: { lt: toDateColumn(todayISO), gte: toDateColumn(addDays(todayISO, -6)) },
    },
    select: { date: true },
  })) as { date: Date }[];
  return [...new Set(rows.map((r) => fromDateColumn(r.date)))].sort();
}

/** Whether a past day's workout was logged late today (0.923.0). */
export async function loggedLateToday(userId: string, dateISO: string, todayISO: string): Promise<boolean> {
  if (dateISO >= todayISO) return false;
  const n = await prisma.workoutSession.count({
    where: { userId, isRest: false, date: toDateColumn(dateISO), completedOn: toDateColumn(todayISO) },
  });
  return n > 0;
}
