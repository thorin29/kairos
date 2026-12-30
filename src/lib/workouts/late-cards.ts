import "server-only";
import { loadOverdueWorkoutDays, programDayTitle } from "@/lib/queries/workout-log";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { daySections, dayHeadline, dayTitle } from "@/lib/workouts/blocks";
import { asDayWorkout } from "@/lib/workouts/as-day-workout";

/**
 * A missed workout as its own entry among today's (0.882.0): the day it was
 * for, its name and parts, and how much of it is logged. Its lifts count; the
 * missed day's warm-up shows when it's opened (0.921.0) but isn't counted, and
 * its cardio doesn't carry over.
 */
export type LateWorkoutCard = { date: string; title: string; parts: string[]; done: number; total: number };


export async function lateWorkoutCards(userId: string, todayISO: string): Promise<LateWorkoutCard[]> {
  const days = await loadOverdueWorkoutDays(userId, todayISO);
  const out: LateWorkoutCard[] = [];
  for (const d of days) {
    const sections = daySections(d.workouts.filter((w) => !w.extra).map(asDayWorkout));
    const program = await dayProgramInfo(userId, d.date);
    const title = (program ? await programDayTitle(userId, d.date, program.name) : dayTitle(sections) || dayHeadline(sections)) || "Workout";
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
