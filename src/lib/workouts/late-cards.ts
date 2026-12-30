import "server-only";
import { loadOverdueWorkoutDays, programDayTitle } from "@/lib/queries/workout-log";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { daySections, dayHeadline, dayTitle } from "@/lib/workouts/blocks";
import { asDayWorkout } from "@/lib/workouts/as-day-workout";
import { simplePlansFor } from "@/lib/workouts/cardio-run";

/**
 * A missed workout as its own entry among today's (0.882.0): the day it was
 * for, its name and parts, and how much of it is logged. Its lifts and its
 * day's warm-up count (0.921.1, as on any day); its cardio doesn't carry over.
 * The day stays late until its lifts are done, whatever the warm-up.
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
    // Its day's Warm-up, Mobility and Stretching, done or skipped (0.921.1).
    for (const p of (await simplePlansFor(userId, d.date)).filter((x) => x.category !== "CARDIO")) {
      total++;
      if (p.done || p.skipped) done++;
    }
    out.push({ date: d.date, title, parts: sections.filter((s) => s.items.length > 0).map((s) => s.title), done, total });
  }
  return out;
}
