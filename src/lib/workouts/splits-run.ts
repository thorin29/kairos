import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, todayISO } from "@/lib/dates";
import { cleanCoreDay, coreDayMoves, coreMetric, coreScheme, rotationLabel } from "@/lib/workouts/core-library";
import { coreWorkoutFor, resolveMoves, setCoreDay, syncCoreDays } from "@/lib/workouts/core-run";
import { mondayOfWeek } from "@/lib/workouts/day-swap";
import { sportDaysBetween } from "@/lib/sport/day";
import { DAY_NAMES } from "@/lib/days";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { splitsRow } from "@/lib/workouts/other-days";
import {
  cleanSplitsRoles,
  proposeSplitsWeek,
  splitsRoleOf,
  splitsRotationFor,
  splitsWithHockey,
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
  /** "Your weekly plan, rest days and hockey on your calendar…". */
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

/** Hockey on the person's calendar per weekday over the next 4 weeks
 *  (v0.844; it used to be the last 12 weeks logged). Events they made for
 *  someone else don't count. */
export async function upcomingSportsByDow(userId: string): Promise<number[]> {
  const today = todayISO();
  const perDow = new Array(7).fill(0) as number[];
  for (const s of await sportDaysBetween(userId, today, addDays(today, 27), { playingOnly: true })) perDow[dayOfWeek(s.date)]++;
  return perDow;
}

/** Each weekday as the proposal sees it. */
async function weekInfo(userId: string, rows: Row[]): Promise<SplitsDayInfo[]> {
  const perDow = await upcomingSportsByDow(userId);
  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const own = rows.filter((r) => r.dayOfWeek === dow && !splitsRow(r));
    return {
      dow,
      rest: own.some((r) => r.isRest),
      groups: own.filter((r) => r.category === "WEIGHTS" && r.muscleGroup).map((r) => r.muscleGroup as string),
      sports: perDow[dow],
      busy: own.some((r) => !r.isRest && r.category !== "WARMUP" && !(r.core && typeof r.core === "object" && (r.core as { kind?: unknown }).kind === "stretch")),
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
    lookedAt: "Your weekly plan, rest days and hockey on your calendar for the next 4 weeks.",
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
  // General stretching skips what splits works: its days follow the new roles.
  const { refreshStretchRotations } = await import("@/lib/workouts/stretch-run");
  await refreshStretchRotations(userId);
  await syncCoreDays(userId);
  await generateWorkoutTasks();
  return { ok: true };
}

/** A splits entry changed for one day by hockey (v0.844). */
export type SplitsMove = { rowId: string; workoutId: string; name: string };

/**
 * The splits entry a day holds once this week's hockey is on the calendar:
 * a long session on a hockey day becomes practice, and moves to another day
 * (splitsWithHockey). Null when the day is as planned.
 */
export async function splitsMoveOn(userId: string, dayISO: string): Promise<SplitsMove | null> {
  const rows = await planRows(userId);
  const splits = rows.filter(splitsRow);
  if (!splits.some((r) => splitsRoleOf(cleanCoreDay(r.core, dayISO)?.rotation ?? []) === "long")) return null;
  if (!splits.some((r) => r.dayOfWeek === dayOfWeek(dayISO))) return null;
  const mon = mondayOfWeek(dayISO);
  const dates = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => addDays(mon, i));
  const sport = new Set((await sportDaysBetween(userId, dates[0], dates[7], { playingOnly: true })).map((s) => s.date));
  const groups = (dow: number) =>
    rows.filter((r) => r.dayOfWeek === dow && !splitsRow(r) && r.category === "WEIGHTS" && r.muscleGroup).map((r) => r.muscleGroup as string);
  const legs = (dow: number) => groups(dow).some((g) => g === "LEGS" || g === "FULL_BODY");
  const rowOn = (dow: number) => splits.find((r) => r.dayOfWeek === dow) ?? null;
  const week = dates.slice(0, 7).map((iso, i) => {
    const dow = dayOfWeek(iso);
    const r = rowOn(dow);
    return {
      dow,
      role: r ? splitsRoleOf(cleanCoreDay(r.core, dayISO)?.rotation ?? []) : ("off" as SplitsRole),
      sport: sport.has(iso),
      sportNext: sport.has(dates[i + 1]),
      legs: legs(dow),
      deadlift: groups(dow).includes("DEADLIFT"),
      legsNext: legs((dow + 1) % 7),
    };
  });
  const out = splitsWithHockey(week).find((d) => d.dow === dayOfWeek(dayISO));
  const row = rowOn(dayOfWeek(dayISO));
  if (!out || !row) return null;
  if (out.hockey) return { rowId: row.id, workoutId: "lib:splits-short", name: "Splits · Split holds · hockey today" };
  if (out.from != null) {
    const from = rowOn(out.from);
    const day = from ? cleanCoreDay(from.core, dayISO) : null;
    const id = day ? day.rotation[day.at] : null;
    const w = id ? await coreWorkoutFor(userId, id) : null;
    if (!w) return null;
    return { rowId: row.id, workoutId: w.id, name: `${rotationLabel("splits")} · ${w.name} · from ${DAY_NAMES[out.from].slice(0, 3)}`.slice(0, 40) };
  }
  return null;
}

/** The moved workout's movements, in a plan entry's shape. */
export async function splitsMoveExercises(userId: string, move: SplitsMove) {
  const w = await coreWorkoutFor(userId, move.workoutId);
  const moves = await resolveMoves(userId, coreDayMoves(w, false, "splits"));
  return moves.map((m) => ({
    poolExerciseId: m.poolExerciseId,
    metric: coreMetric(m),
    scheme: coreScheme(m),
    tracked: true as const,
    poolExercise: { name: m.name },
  }));
}

/** A slot's planned sets on a day hockey changed (v0.844), or null. */
export async function splitsMoveScheme(userId: string, dayISO: string, slot: string): Promise<string | null> {
  const move = await splitsMoveOn(userId, dayISO);
  if (!move) return null;
  return (await splitsMoveExercises(userId, move)).find((x) => x.poolExerciseId === slot)?.scheme ?? null;
}
