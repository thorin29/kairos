import "server-only";
import { prisma } from "@/lib/prisma";
import { toDateColumn } from "@/lib/dates";
import { loadActivePrograms } from "@/lib/workouts/program-run";
import { programWeek } from "@/lib/workouts/programs";
import { loadEquipment } from "@/lib/workouts/library-run";
import { settleWorkoutTask } from "@/lib/workouts/mark";
import { addUserMovementCore } from "@/lib/workouts/personal";
import { dayPlanWhereFor } from "@/lib/queries/workout-log";
import { HITT_LABEL, hittCard, hittDayCard, hittGearNeeded, hittWeek, isHittType, type HittDayCard, type HittType } from "@/lib/workouts/hitt";

/**
 * USMC HITT on a day (v0.902): which card each HITT entry is (the program's
 * week), its state as the session goes, and Finish, which logs it as a HIIT
 * session ("HITT · Warrior 3") with the primary lifts' sets under their
 * movements so they show in lift history. Rules: hitt.ts.
 */

export type HittSet = { weight: number | null; reps: number | null };
export type HittState = {
  /** Sections ticked done, by index in the shown card. */
  ticks: number[];
  /** Primary lifts' sets, by name. */
  lifts: Record<string, HittSet[]>;
  /** Circuit rounds done, by section index. */
  rounds: Record<string, number>;
};
export type HittDayEntry = { plannedWorkoutId: string; type: HittType; n: number; title: string; done: boolean; started: boolean };
export type HittSession = HittDayEntry & {
  card: HittDayCard;
  state: HittState;
  /** Each primary lift's sets last time it was done, by name. */
  last: Record<string, HittSet[]>;
  gear: { key: string; label: string; have: boolean }[];
};

const EMPTY: HittState = { ticks: [], lifts: {}, rounds: {} };

export function cleanHittState(raw: unknown): HittState {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const ticks = Array.isArray(o.ticks) ? [...new Set(o.ticks.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 20))] : [];
  const lifts: Record<string, HittSet[]> = {};
  if (o.lifts && typeof o.lifts === "object") {
    for (const [k, v] of Object.entries(o.lifts as Record<string, unknown>).slice(0, 12)) {
      if (!Array.isArray(v)) continue;
      const num = (x: unknown, max: number) => (typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= max ? x : null);
      lifts[k.slice(0, 80)] = v.slice(0, 10).map((s) => {
        const r = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
        return { weight: num(r.weight, 2000), reps: num(r.reps, 200) };
      });
    }
  }
  const rounds: Record<string, number> = {};
  if (o.rounds && typeof o.rounds === "object") {
    for (const [k, v] of Object.entries(o.rounds as Record<string, unknown>).slice(0, 20)) {
      if (/^\d{1,2}$/.test(k) && Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 20) rounds[k] = v as number;
    }
  }
  return { ticks, lifts, rounds };
}

/** The running HITT program's week on a day (1–25), or null. */
async function weekOn(userId: string, dateISO: string): Promise<number | null> {
  const active = (await loadActivePrograms(userId)).find((a) => a.program.hitt);
  if (!active || dateISO < active.blockStartedOn) return null;
  return hittWeek(programWeek(active.program, active.blockStartedOn, dateISO, active.holds));
}

/** The day's HITT entries, each with its card. */
export async function hittDay(userId: string, dateISO: string): Promise<HittDayEntry[]> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { ...(await dayPlanWhereFor(userId, dateISO)), category: "HIIT" as never, hiitWorkoutId: null },
    orderBy: { sortOrder: "asc" },
    select: { id: true, core: true },
  })) as { id: string; core: unknown }[];
  const mine = rows.flatMap((r) => {
    const t = (r.core as { hitt?: unknown } | null)?.hitt;
    return isHittType(t) ? [{ id: r.id, type: t }] : [];
  });
  if (mine.length === 0) return [];
  const n = await weekOn(userId, dateISO);
  if (n == null) return [];
  const logs = (await prisma.hittLog.findMany({
    where: { userId, date: toDateColumn(dateISO), type: { in: mine.map((m) => m.type) } },
    select: { type: true, sessionId: true, state: true },
  })) as { type: string; sessionId: string | null; state: unknown }[];
  return mine.map((m) => {
    const log = logs.find((l) => l.type === m.type);
    const st = cleanHittState(log?.state);
    return {
      plannedWorkoutId: m.id,
      type: m.type,
      n,
      title: `${HITT_LABEL[m.type]} ${n}`,
      done: !!log?.sessionId,
      started: st.ticks.length > 0 || Object.keys(st.lifts).length > 0 || Object.keys(st.rounds).length > 0,
    };
  });
}

/** Each lift's sets the last time it was logged before a day. */
async function lastLifts(userId: string, names: string[], dateISO: string): Promise<Record<string, HittSet[]>> {
  const out: Record<string, HittSet[]> = {};
  for (const name of names) {
    const row = (await prisma.sessionSet.findFirst({
      where: { poolExercise: { name: { equals: name, mode: "insensitive" } }, session: { userId, isRest: false, date: { lt: toDateColumn(dateISO) } } },
      orderBy: { session: { date: "desc" } },
      select: { sessionId: true, poolExerciseId: true },
    })) as { sessionId: string; poolExerciseId: string | null } | null;
    if (!row) continue;
    const sets = (await prisma.sessionSet.findMany({
      where: { sessionId: row.sessionId, poolExerciseId: row.poolExerciseId },
      orderBy: { setNumber: "asc" },
      select: { weight: true, reps: true },
    })) as HittSet[];
    out[name] = sets;
  }
  return out;
}

/** One entry's session: the card for the household's gear, and its state. */
export async function hittSession(userId: string, dateISO: string, plannedWorkoutId: string): Promise<HittSession | null> {
  const entry = (await hittDay(userId, dateISO)).find((e) => e.plannedWorkoutId === plannedWorkoutId);
  if (!entry) return null;
  const card = hittCard(entry.type, entry.n);
  if (!card) return null;
  const have = new Set((await loadEquipment()).filter((e) => e.have).map((e) => e.key));
  const shown = hittDayCard(card, have);
  const log = (await prisma.hittLog.findUnique({
    where: { userId_date_type: { userId, date: toDateColumn(dateISO), type: entry.type } },
    select: { state: true },
  })) as { state: unknown } | null;
  const liftNames = shown.sections.filter((s) => s.part === "lifts").flatMap((s) => s.lines.map((l) => l.standIn ?? l.name));
  return {
    ...entry,
    card: shown,
    state: log ? cleanHittState(log.state) : EMPTY,
    last: await lastLifts(userId, liftNames, dateISO),
    gear: hittGearNeeded(have),
  };
}

/** The movement to log a lift under: the household's by name ("Barbell
 *  front squat" also finds "Front squat"), else a new one of the person's. */
async function poolFor(userId: string, name: string): Promise<string | null> {
  const tries = [name, name.replace(/^barbell /i, ""), name.replace(/\s*\(barbell\)$/i, "")];
  for (const t of [...new Set(tries)]) {
    const row = (await prisma.poolExercise.findFirst({
      where: { name: { equals: t, mode: "insensitive" }, OR: [{ ownerId: null }, { ownerId: userId }] },
      select: { id: true },
    })) as { id: string } | null;
    if (row) return row.id;
  }
  return (await addUserMovementCore(userId, "WEIGHTS" as never, name)).id ?? null;
}

/**
 * Save a session as it goes; with `finish`, log it: a HIIT session named for
 * the card (replacing that day's, so Finish again updates it) holding the
 * primary lifts' sets, then settle the day's workout task.
 */
export async function saveHitt(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  rawState: unknown,
  finish: boolean,
): Promise<HittSession | null> {
  const entry = (await hittDay(userId, dateISO)).find((e) => e.plannedWorkoutId === plannedWorkoutId);
  if (!entry) return null;
  const state = cleanHittState(rawState);
  const date = toDateColumn(dateISO);
  const where = { userId_date_type: { userId, date, type: entry.type } };
  const saved = (await prisma.hittLog.upsert({
    where,
    create: { userId, date, type: entry.type, n: entry.n, state },
    update: { n: entry.n, state },
    select: { sessionId: true },
  })) as { sessionId: string | null };
  if (finish) {
    const name = `HITT \u00b7 ${entry.title}`;
    if (saved.sessionId) await prisma.workoutSession.deleteMany({ where: { id: saved.sessionId, userId } });
    const session = (await prisma.workoutSession.create({
      data: { userId, date, name, category: "HIIT" as never, workoutType: "STATIONS" as never, finished: true, isRest: false },
      select: { id: true },
    })) as { id: string };
    let n = 1;
    for (const [lift, sets] of Object.entries(state.lifts)) {
      const done = sets.filter((s) => (s.reps ?? 0) > 0);
      if (done.length === 0) continue;
      const poolExerciseId = await poolFor(userId, lift);
      for (const s of done) {
        await prisma.sessionSet.create({
          data: { sessionId: session.id, poolExerciseId, setNumber: n++, weight: s.weight, reps: s.reps, unit: "lb", finished: true },
        });
      }
    }
    await prisma.hittLog.update({ where, data: { sessionId: session.id } });
    await settleWorkoutTask(userId, dateISO, { fallbackComplete: true });
  }
  return hittSession(userId, dateISO, plannedWorkoutId);
}
