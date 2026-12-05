import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, toDateColumn, todayISO } from "@/lib/dates";
import { Prisma } from "@/generated/prisma/client";
import { cleanCoreDay, rotationKindOf, testMovesFor } from "@/lib/workouts/core-library";
import { sportOn } from "@/lib/sport/day";
import { isExtraId } from "@/lib/workouts/day-extras";
import { setDayExtraRoutine } from "@/lib/workouts/day-extras-run";
import {
  libraryRoutinesOf,
  LIB_PREFIX,
  cleanSteps,
  libraryRoutine,
  dayFocus,
  parseWarmupChoice,
  pickWarmupId,
  withShoulderPrep,
  withoutTestHolds,
  type RoutineKind,
  type WarmupRoutine,
  type WarmupStep,
} from "@/lib/workouts/warmup-library";

/**
 * Warm-up routines (v0.622): the library's and the person's own, a Warm-up
 * plan entry's choice, and saving or deleting one's own. A routine is only
 * shown — nothing in it is logged; the Warm-up is still done with its check.
 */

type Row = { id: string; name: string; steps: unknown };

const toRoutine = (r: Row): WarmupRoutine => ({ id: r.id, name: r.name, steps: cleanSteps(r.steps), mine: true });

/** The library's routines, then the person's own (A–Z), of one kind
 *  (warm-ups, or Mobility from v0.659). */
export async function routinesFor(userId: string, kind: RoutineKind = "warmup"): Promise<WarmupRoutine[]> {
  const own = (await prisma.warmupRoutine.findMany({
    where: { ownerId: userId, kind },
    orderBy: { name: "asc" },
    select: { id: true, name: true, steps: true },
  })) as Row[];
  // With Goalie splits in the plan (v0.844), the older Front and Middle
  // splits routines are left out of the list: the program does that work.
  let lib = libraryRoutinesOf(kind);
  if (kind === "stretching") {
    const { hasSplits } = await import("@/lib/workouts/stretch-run");
    if (await hasSplits(userId)) lib = lib.filter((r) => !SPLITS_ROUTINE_IDS.includes(r.id));
  }
  return [...lib, ...own.map(toRoutine)];
}

/** The routines Goalie splits replaces (v0.844). */
const SPLITS_ROUTINE_IDS = ["lib:str-front-splits", "lib:str-middle-splits"];

/** One routine by its id, if the person may use it. */
export async function routineFor(userId: string, id: string | null | undefined): Promise<WarmupRoutine | null> {
  if (!id) return null;
  if (id.startsWith(LIB_PREFIX)) return libraryRoutine(id);
  const r = (await prisma.warmupRoutine.findFirst({
    where: { id, ownerId: userId },
    select: { id: true, name: true, steps: true },
  })) as Row | null;
  return r ? toRoutine(r) : null;
}

/** Several plan entries' routines at once (the day page), by routine id. */
export async function routinesById(userId: string, ids: (string | null)[]): Promise<Map<string, WarmupRoutine>> {
  const out = new Map<string, WarmupRoutine>();
  const own = [...new Set(ids.filter((x): x is string => !!x && !x.startsWith(LIB_PREFIX)))];
  for (const id of ids) {
    const lib = libraryRoutine(id);
    if (lib) out.set(lib.id, lib);
  }
  if (own.length) {
    const rows = (await prisma.warmupRoutine.findMany({
      where: { id: { in: own }, ownerId: userId },
      select: { id: true, name: true, steps: true },
    })) as Row[];
    for (const r of rows) out.set(r.id, toRoutine(r));
  }
  return out;
}

/**
 * The day's warm-up routines (v0.655), keyed by each entry's stored choice
 * ("" for a plain check): "match" and rotations resolved for the date, and
 * Shoulder prep added on any day with weights.
 */
/** Whether the day has weights planned, and their focus. */
async function dayStrength(userId: string, dateISO: string): Promise<{ weights: boolean; focus: ReturnType<typeof dayFocus> }> {
  const strength = (await prisma.plannedWorkout.findMany({
    where: {
      userId,
      dayOfWeek: new Date(`${dateISO}T00:00:00Z`).getUTCDay(),
      isRest: false,
      category: "WEIGHTS" as never,
      createdAt: { lt: new Date(Date.parse(`${dateISO}T00:00:00Z`) + 86_400_000) },
    },
    orderBy: { sortOrder: "asc" },
    select: { muscleGroup: true },
  })) as { muscleGroup: string | null }[];
  return { weights: strength.length > 0, focus: dayFocus(strength.map((s) => s.muscleGroup)) };
}

/**
 * The monthly test holds due on a day (v0.833): the plank on a Core day with
 * the test planned, Isometric's three holds on its day. Read off this week's
 * plan entries, so only for a date within a week of today; none otherwise.
 */
async function testHoldsOn(userId: string, dateISO: string): Promise<string[]> {
  const today = todayISO();
  if (dateISO < addDays(today, -6) || dateISO > addDays(today, 6)) return [];
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, dayOfWeek: new Date(`${dateISO}T00:00:00Z`).getUTCDay(), isRest: false, core: { not: Prisma.DbNull } },
    select: { core: true },
  })) as { core: unknown }[];
  const out: string[] = [];
  for (const r of rows) {
    const day = cleanCoreDay(r.core, today);
    if (day?.withTest) out.push(...testMovesFor(rotationKindOf(day.kind)).map((m) => m.name));
  }
  return out;
}

export async function dayWarmupRoutines(
  userId: string,
  dateISO: string,
  values: (string | null)[],
): Promise<Map<string, WarmupRoutine | null>> {
  // Warming up for the day's sport instead (v0.662): its routine, that day only.
  const sportDay = values.length > 0 ? await sportDayView(userId, dateISO) : null;
  if (sportDay?.forSport) {
    return new Map(values.map((v) => [v ?? "", sportDay.routine]));
  }
  const [{ weights, focus }, tests] = await Promise.all([dayStrength(userId, dateISO), testHoldsOn(userId, dateISO)]);
  const picked = values.map((v) => pickWarmupId(parseWarmupChoice(v), dateISO, focus));
  const byId = await routinesById(userId, picked);
  const out = new Map<string, WarmupRoutine | null>();
  values.forEach((v, i) => {
    const id = picked[i];
    out.set(v ?? "", withoutTestHolds(withShoulderPrep((id && byId.get(id)) || null, weights, dateISO), tests));
  });
  return out;
}

/** The day's Mobility (v0.659) or Stretching (v0.663) routines, keyed by each
 *  entry's stored choice: one routine or a weekly rotation; nothing added. */
export async function dayMobilityRoutines(
  userId: string,
  dateISO: string,
  values: (string | null)[],
): Promise<Map<string, WarmupRoutine | null>> {
  const picked = values.map((v) => {
    const c = parseWarmupChoice(v);
    return c?.mode === "match" ? null : pickWarmupId(c, dateISO, "full");
  });
  const byId = await routinesById(userId, picked);
  const out = new Map<string, WarmupRoutine | null>();
  values.forEach((v, i) => out.set(v ?? "", (picked[i] && byId.get(picked[i]!)) || null));
  return out;
}

/** Save the person's own routine (new without an id). */
export async function saveRoutine(
  userId: string,
  input: { id?: string | null; name: unknown; steps: unknown; kind?: RoutineKind },
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const kind: RoutineKind = input.kind ?? "warmup";
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 60) : "";
  if (name.length < 2) return { ok: false, error: kind === "mobility" ? "Name the routine." : "Name the warm-up." };
  const steps: WarmupStep[] = cleanSteps(input.steps);
  if (steps.length === 0) return { ok: false, error: "Add a step." };
  if (input.id && !input.id.startsWith(LIB_PREFIX)) {
    const n = (await prisma.warmupRoutine.updateMany({
      where: { id: input.id, ownerId: userId },
      data: { name, steps: steps as never },
    })) as { count: number };
    if (n.count === 1) return { ok: true, id: input.id };
  }
  const made = (await prisma.warmupRoutine.create({
    data: { ownerId: userId, name, steps: steps as never, kind },
    select: { id: true },
  })) as { id: string };
  return { ok: true, id: made.id };
}

/** Delete one's own routine; plan entries that used it go back to a plain check. */
export async function deleteRoutine(userId: string, id: string): Promise<void> {
  const n = (await prisma.warmupRoutine.deleteMany({ where: { id, ownerId: userId } })) as { count: number };
  if (n.count > 0) await prisma.plannedWorkout.updateMany({ where: { userId, warmup: id }, data: { warmup: null } });
}

/** A Warm-up or Mobility plan entry's routine (null: a plain check). */
export async function setPlanWarmup(userId: string, plannedWorkoutId: string, warmup: string | null): Promise<boolean> {
  // A routine added to one day (v0.667) switches to another of its kind.
  if (isExtraId(plannedWorkoutId)) return setDayExtraRoutine(userId, plannedWorkoutId, warmup);
  // One routine, "match", or "rot:<id>,…" (v0.655): every id must be usable.
  const choice = parseWarmupChoice(warmup);
  const ids = choice?.mode === "one" ? [choice.id] : choice?.mode === "rotation" ? choice.ids : [];
  for (const id of ids) if (!(await routineFor(userId, id))) return false;
  const n = (await prisma.plannedWorkout.updateMany({
    where: { id: plannedWorkoutId, userId, category: { in: ["WARMUP", "MOBILITY", "STRETCHING"] as never } },
    data: { warmup: warmup || null },
  })) as { count: number };
  return n.count === 1;
}

// --- a one-day switch (v0.711) -------------------------------------------------

const SWAP_KEY = "warmupSwap";
const SWAP_PLAIN = "-";

/** Switch one plan entry's routine for a single day; the plan and any
 *  rotation stay as they are. Null puts the plan's routine back. */
export async function setDayWarmupSwap(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  warmup: string | null,
): Promise<boolean> {
  // A routine added to one day is already day-only.
  if (isExtraId(plannedWorkoutId)) return setDayExtraRoutine(userId, plannedWorkoutId, warmup);
  if (warmup && !(await routineFor(userId, warmup))) return false;
  const plan = await prisma.plannedWorkout.findFirst({
    where: { id: plannedWorkoutId, userId, category: { in: ["WARMUP", "MOBILITY", "STRETCHING"] as never } },
    select: { id: true },
  });
  if (!plan) return false;
  const date = toDateColumn(dateISO);
  const answer = warmup || SWAP_PLAIN;
  await prisma.workoutSuggestionAnswer.upsert({
    where: { userId_date_key_slot: { userId, date, key: SWAP_KEY, slot: plannedWorkoutId } },
    create: { userId, date, key: SWAP_KEY, slot: plannedWorkoutId, answer },
    update: { answer },
  });
  return true;
}

/**
 * The day's switched routines by plan entry (null: switched to a plain
 * check), given each entry's category. A Warm-up switched for the day still
 * gets Shoulder prep on a weights day, and gives way when the day's Warm-up
 * is for its sport (v0.712).
 */
export async function daySwaps(
  userId: string,
  dateISO: string,
  entries: { id: string; category: string | null }[],
): Promise<Map<string, WarmupRoutine | null>> {
  const out = new Map<string, WarmupRoutine | null>();
  if (entries.length === 0) return out;
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: { userId, date: toDateColumn(dateISO), key: SWAP_KEY, slot: { in: entries.map((e) => e.id) } },
    select: { slot: true, answer: true },
  })) as { slot: string; answer: string }[];
  if (rows.length === 0) return out;
  const categoryOf = new Map(entries.map((e) => [e.id, e.category]));
  let warm: { forSport: boolean; weights: boolean; tests: string[] } | null = null;
  for (const r of rows) {
    const routine = r.answer === SWAP_PLAIN ? null : await routineFor(userId, r.answer);
    if (r.answer !== SWAP_PLAIN && !routine) continue;
    if (categoryOf.get(r.slot) !== "WARMUP") {
      out.set(r.slot, routine);
      continue;
    }
    warm ??= {
      forSport: (await sportDayView(userId, dateISO))?.forSport ?? false,
      weights: (await dayStrength(userId, dateISO)).weights,
      tests: await testHoldsOn(userId, dateISO),
    };
    if (warm.forSport) continue;
    out.set(r.slot, withoutTestHolds(withShoulderPrep(routine, warm.weights, dateISO), warm.tests));
  }
  return out;
}

/** The day's Warm-up, Mobility and Stretching (no movements, v0.663) plan
 *  entries and their routines (null: a plain check). */
export async function warmupsForDay(
  userId: string,
  dateISO: string,
): Promise<{ plannedWorkoutId: string; routine: WarmupRoutine | null }[]> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: {
      userId,
      dayOfWeek: new Date(`${dateISO}T00:00:00Z`).getUTCDay(),
      category: { in: ["WARMUP", "MOBILITY", "STRETCHING"] as never },
      isRest: false,
      // A Stretching entry with movements (before v0.663) logs them instead.
      exercises: { none: {} },
    },
    select: { id: true, warmup: true, category: true },
  })) as { id: string; warmup: string | null; category: string }[];
  const warm = rows.filter((r) => r.category === "WARMUP");
  const mob = rows.filter((r) => r.category !== "WARMUP");
  const [w, m, swaps] = await Promise.all([
    dayWarmupRoutines(userId, dateISO, warm.map((r) => r.warmup)),
    dayMobilityRoutines(userId, dateISO, mob.map((r) => r.warmup)),
    daySwaps(userId, dateISO, rows),
  ]);
  return rows.map((r) => ({
    plannedWorkoutId: r.id,
    routine: swaps.has(r.id) ? (swaps.get(r.id) ?? null) : ((r.category === "MOBILITY" ? m : w).get(r.warmup ?? "") ?? null),
  }));
}

// --- a sport on the day (v0.662) ----------------------------------------------

/** The warm-up for a game or skate: the library's Hockey legs. Another sport
 *  gets the Quick 5 minutes (v0.745). */
const SPORT_WARMUP: WarmupRoutine = libraryRoutine("lib:hockey-legs") as WarmupRoutine;
const OTHER_SPORT_WARMUP: WarmupRoutine = libraryRoutine("lib:quick-five") as WarmupRoutine;
const sportWarmup = (label: string) => (label === "Hockey" ? SPORT_WARMUP : OTHER_SPORT_WARMUP);
const FOR_KEY = "warmupFor";

/**
 * A day with a sport on the calendar: what it's called, whether the day's
 * Warm-up is for it instead of the planned workout (the plan's comes first
 * unless changed), and its routine. Null on a day without one.
 */
/** `state` (v0.671): the sport warm-up ticked done or skipped for the day. */
export type SportDayView = { label: string; forSport: boolean; routine: WarmupRoutine; state: "done" | "skip" | null };

export async function sportDayView(userId: string, dateISO: string): Promise<SportDayView | null> {
  const sport = await sportOn(userId, dateISO);
  if (!sport) return null;
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: { userId, date: toDateColumn(dateISO), key: { in: [FOR_KEY, STATE_KEY] }, slot: "" },
    select: { key: true, answer: true },
  })) as { key: string; answer: string }[];
  // The planned Warm-up is never handed to the sport (v0.744): a sport is its
  // own workout with its own warm-up, on its own page.
  const forSport = false;
  const st = rows.find((r) => r.key === STATE_KEY)?.answer;
  return { label: sport.title, forSport, routine: sportWarmup(sport.title), state: st === "done" || st === "skip" ? st : null };
}

const STATE_KEY = "sportWarmup";

/** The day's sport warm-up ticked done, skipped, or neither (v0.671). It is
 *  never part of the plan, so this only changes its card. */
export async function setSportWarmupState(userId: string, dateISO: string, state: "done" | "skip" | null): Promise<void> {
  const date = toDateColumn(dateISO);
  const where = { userId_date_key_slot: { userId, date, key: STATE_KEY, slot: "" } };
  if (state) {
    await prisma.workoutSuggestionAnswer.upsert({
      where,
      create: { userId, date, key: STATE_KEY, slot: "", answer: state },
      update: { answer: state },
    });
  } else {
    await prisma.workoutSuggestionAnswer.deleteMany({ where: { userId, date, key: STATE_KEY, slot: "" } });
  }
}

/** The day's Warm-up for its sport (true) or for the planned workout (false). */
export async function setWarmupForSport(userId: string, dateISO: string, forSport: boolean): Promise<void> {
  const date = toDateColumn(dateISO);
  const where = { userId_date_key_slot: { userId, date, key: FOR_KEY, slot: "" } };
  if (forSport) {
    await prisma.workoutSuggestionAnswer.upsert({
      where,
      create: { userId, date, key: FOR_KEY, slot: "", answer: "sport" },
      update: { answer: "sport" },
    });
  } else {
    await prisma.workoutSuggestionAnswer.deleteMany({ where: { userId, date, key: FOR_KEY, slot: "" } });
  }
}
