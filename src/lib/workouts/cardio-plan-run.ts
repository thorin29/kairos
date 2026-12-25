import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { programWeek, steadySession } from "@/lib/workouts/programs";
import { weekParity } from "@/lib/workouts/week-parity";
import { getSetting, setSetting } from "@/lib/settings";
import { CARDIO_CATEGORIES } from "@/lib/workouts/blocks";
import { enduranceCardioRow } from "@/lib/workouts/other-days";
import {
  cardioPlanProgress,
  cardioSessionName,
  isCardioPlan,
  sessionsByWeekday,
  type CardioPlanKey,
} from "@/lib/workouts/cardio-plans";

/** A person's cardio program (v0.847): which, and the day it started. */
export type CardioPlan = { key: CardioPlanKey; startedOn: string };

const settingKey = (userId: string) => `workouts.cardioPlan.${userId}`;

export async function cardioPlanOf(userId: string): Promise<CardioPlan | null> {
  const raw = await getSetting(settingKey(userId));
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    if (isCardioPlan(o.key) && typeof o.startedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.startedOn)) return { key: o.key, startedOn: o.startedOn };
  } catch {
    /* an unreadable setting is no plan */
  }
  return null;
}

/** Start a cardio program, keep the running one (same key), or stop it (null). */
export async function setCardioPlan(userId: string, key: CardioPlanKey | null): Promise<void> {
  const now = await cardioPlanOf(userId);
  if (key && now?.key === key) return;
  await setSetting(settingKey(userId), key ? JSON.stringify({ key, startedOn: todayISO() }) : "");
  await syncCardioPlan(userId);
}

type Row = { id: string; dayOfWeek: number; name: string; category: string | null; programId: string | null };

async function cardioRows(userId: string): Promise<Row[]> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, category: "CARDIO" as never, programId: null },
    select: { id: true, dayOfWeek: true, name: true, category: true, programId: true },
  })) as Row[];
  return rows.filter((r) => !enduranceCardioRow(r));
}

/** Days with cardio logged since the plan started, today included. */
async function cardioDays(userId: string, from: string, today: string): Promise<string[]> {
  const sessions = (await prisma.workoutSession.findMany({
    where: { userId, isRest: false, date: { gte: toDateColumn(from), lte: toDateColumn(today) }, category: { in: CARDIO_CATEGORIES as never } },
    select: { date: true },
  })) as { date: Date }[];
  return [...new Set(sessions.map((s) => fromDateColumn(s.date)))];
}

/** How far through the plan a person is: sessions done, and "week 3 of 9". */
export async function cardioPlanStatus(userId: string): Promise<{ plan: CardioPlan; done: number; line: string } | null> {
  const plan = await cardioPlanOf(userId);
  if (!plan) return null;
  const done = (await cardioDays(userId, plan.startedOn, todayISO())).length;
  return { plan, done, line: cardioPlanProgress(plan.key, done) };
}

/**
 * Keep the Cardio entries named for the sessions due (v0.847): the next plan
 * day from today gets the next session, the one after it the one after, and
 * a day already logged today keeps the session it was. With no plan, an
 * entry named for one goes back to "Cardio". Writes only what changed.
 */
export async function syncCardioPlan(userId: string): Promise<void> {
  const rows = await cardioRows(userId);
  if (!rows.length) return;
  const plan = await cardioPlanOf(userId);
  const today = todayISO();
  let want: (r: Row) => string = () => "Cardio";
  // A program's steady session (Operator, v0.900), when no cardio plan runs:
  // each Cardio day named for its next date's session.
  const steady = plan ? null : await steadyOf(userId);
  if (steady) {
    want = (r) => {
      const next = addDays(today, (r.dayOfWeek - dayOfWeek(today) + 7) % 7);
      const week = programWeek(steady.program, steady.blockStartedOn, next, steady.holds);
      return `Cardio \u00b7 ${steadySession(week, weekParity(next), steady.rower)}`;
    };
  }
  if (plan) {
    const days = await cardioDays(userId, plan.startedOn, today);
    const byDow = sessionsByWeekday(
      rows.map((r) => r.dayOfWeek),
      dayOfWeek(today),
      days.includes(today),
      days.length,
    );
    want = (r) => cardioSessionName(plan.key, byDow.get(r.dayOfWeek) ?? days.length);
  }
  for (const r of rows) {
    const name = want(r);
    if (r.name !== name && (plan || steady || r.name.includes(" · "))) await prisma.plannedWorkout.update({ where: { id: r.id }, data: { name } });
  }
}

/** The running program with a steady session, and whether there's a rower. */
async function steadyOf(userId: string) {
  const { loadActivePrograms } = await import("@/lib/workouts/program-run");
  const active = (await loadActivePrograms(userId)).find((a) => a.program.steady);
  if (!active) return null;
  const { loadEquipment } = await import("@/lib/workouts/library-run");
  const rower = (await loadEquipment()).some((e) => e.key === "rower" && e.have);
  return { program: active.program, blockStartedOn: active.blockStartedOn, holds: active.holds, rower };
}
