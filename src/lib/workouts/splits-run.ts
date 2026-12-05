import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { cleanCoreDay } from "@/lib/workouts/core-library";
import { setCoreDay, syncCoreDays } from "@/lib/workouts/core-run";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { splitsRow } from "@/lib/workouts/other-days";
import {
  cleanSplitsRoles,
  proposeSplitsWeek,
  splitsRoleOf,
  splitsRotationFor,
  type SplitsDayInfo,
  type SplitsDayPlan,
  type SplitsRole,
} from "@/lib/workouts/splits-plan";

/** What Kairos looked at, for the "where it fits" step. */
export type SplitsSetup = {
  /** The week's proposal, or the person's current roles once it's set up. */
  days: (SplitsDayPlan & { holds: string })[];
  /** True once Goalie splits is in the plan. */
  active: boolean;
  /** "Your weekly plan, rest days and 12 weeks of hockey". */
  lookedAt: string;
};

type Row = { id: string; dayOfWeek: number; name: string; category: string | null; muscleGroup: string | null; isRest: boolean; core: unknown };

async function planRows(userId: string): Promise<Row[]> {
  return (await prisma.plannedWorkout.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, dayOfWeek: true, name: true, category: true, muscleGroup: true, isRest: true, core: true },
  })) as Row[];
}

/** Each weekday as the proposal sees it. */
async function weekInfo(userId: string, rows: Row[]): Promise<SplitsDayInfo[]> {
  const today = todayISO();
  const sports = (await prisma.workoutSession.findMany({
    where: { userId, category: "SPORT" as never, date: { gte: toDateColumn(addDays(today, -84)), lte: toDateColumn(today) } },
    select: { date: true },
  })) as { date: Date }[];
  const perDow = new Array(7).fill(0) as number[];
  for (const s of sports) perDow[dayOfWeek(fromDateColumn(s.date))]++;
  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const own = rows.filter((r) => r.dayOfWeek === dow && !splitsRow(r));
    return {
      dow,
      rest: own.some((r) => r.isRest),
      groups: own.filter((r) => r.category === "WEIGHTS" && r.muscleGroup).map((r) => r.muscleGroup as string),
      sports: perDow[dow],
      busy: own.some((r) => !r.isRest && r.category !== "WARMUP"),
    };
  });
}

/** What's on each day besides splits: "Legs", "Chest · Back", "Rest". */
function holdsOf(rows: Row[], dow: number): string {
  const own = rows.filter((r) => r.dayOfWeek === dow && !splitsRow(r) && r.category !== "WARMUP" && r.category !== "CARDIO" && r.category !== "ROWING");
  if (own.some((r) => r.isRest)) return "Rest";
  const names = [...new Set(own.map((r) => r.name.split(" · ")[0]))];
  return names.length ? names.join(" · ").slice(0, 40) : "Nothing planned";
}

export async function splitsSetup(userId: string): Promise<SplitsSetup> {
  const rows = await planRows(userId);
  const mine = rows.filter(splitsRow);
  let days: SplitsDayPlan[];
  if (mine.length) {
    const today = todayISO();
    days = [0, 1, 2, 3, 4, 5, 6].map((dow) => {
      const r = mine.find((x) => x.dayOfWeek === dow);
      const day = r ? cleanCoreDay(r.core, today) : null;
      return { dow, role: day ? splitsRoleOf(day.rotation) : ("off" as SplitsRole), why: "" };
    });
  } else {
    days = proposeSplitsWeek(await weekInfo(userId, rows));
  }
  return {
    days: days.map((d) => ({ ...d, holds: holdsOf(rows, d.dow) })),
    active: mine.length > 0,
    lookedAt: "Your weekly plan, rest days and the last 12 weeks of hockey.",
  };
}

/**
 * Put Goalie splits in the plan (or change it): one entry per day that has a
 * role, after that day's other workouts. All roles off takes it out.
 */
export async function applySplits(userId: string, raw: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const roles = cleanSplitsRoles(raw);
  const rows = await planRows(userId);
  const old = rows.filter(splitsRow);
  if (old.length) await prisma.plannedWorkout.deleteMany({ where: { id: { in: old.map((r) => r.id) } } });
  let longs = 0;
  for (let dow = 0; dow < 7; dow++) {
    const role = roles[dow];
    if (role === "off") continue;
    const rotation = splitsRotationFor(role, role === "long" ? longs++ : 0);
    const r = await setCoreDay(userId, { day: dow, rotation, test: false, kind: "splits" });
    if (!r.ok) return r;
  }
  await syncCoreDays(userId);
  await generateWorkoutTasks();
  return { ok: true };
}
