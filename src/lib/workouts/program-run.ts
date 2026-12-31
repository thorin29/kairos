import "server-only";
import { EXTRA_GROUPS, liftMoreGroup } from "@/lib/workouts/extra-lifts";
import { alternateDay, parityWhere, weekParity } from "@/lib/workouts/week-parity";
import { HITT_WEEK, hittGearNeeded } from "@/lib/workouts/hitt";
import { planDow } from "@/lib/workouts/day-swap-run";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { addDays, dayOfWeek, fromDateColumn, startOfWeek, toDateColumn, todayISO } from "@/lib/dates";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { MUSCLE_GROUP_LABEL, type MuscleGroup } from "@/lib/workouts/catalog";
import { loadWeightUnits } from "@/lib/queries/workouts";
import { getSetting, setSetting } from "@/lib/settings";
import { savePlan } from "@/lib/workouts/plan-share-run";
import { lightDaysFor } from "@/lib/workouts/light-days";
import { LIBRARY, guessPattern, nameKey } from "@/lib/workouts/library";
import { applyLibrary, loadEquipment } from "@/lib/workouts/library-run";
import { routineFor, routinesFor } from "@/lib/workouts/warmup-run";
import { cleanVersion, setupDiffers, type ProgramVersion } from "@/lib/workouts/program-version";
import { extraSlotFor } from "@/lib/workouts/day-extras-run";
import { projectedSlotScheme, setCoreDay } from "@/lib/workouts/core-run";
import { hasRotationTest, rotationKindOf, rotationLibrary } from "@/lib/workouts/core-library";
import {
  ENDURANCE_CARDIO,
  cleanOtherKind,
  hasItemKind,
  itemKinds,
  otherItems,
  enduranceName,
  enduranceOf,
  joinOther,
  otherKindOf,
  splitsRow,
  stretchRow,
  setupRow,
  splitOther,
} from "@/lib/workouts/other-days";
import { libraryRoutinesOf } from "@/lib/workouts/warmup-library";
import { previewProgramStart, startNumbers } from "@/lib/workouts/program-start";
import {
  GARAGE_FEET,
  PROGRAMS,
  SUPP_OF_MAIN,
  roundLoad,
  suppRole,
  supplementalScheme,
  cleanPlanScheme,
  stepFor,
  blocksDone,
  programByKey,
  programWeek,
  raisedMaxes,
  parseScheme,
  schemeKey,
  trainingMaxFrom,
  weekIntent,
  weekLabel,
  HARDER,
  feltEasy,
  ladderCheck,
  ladderStepAfter,
  lastHeavyWeek,
  seventhKindOf,
  withSeventh,
  waveCheck,
  type Program,
  type ProgramRole,
  type Hold,
  blockStartAfter,
} from "@/lib/workouts/programs";

type ProgramRow = {
  id: string;
  programKey: string;
  startedOn: Date;
  blockStartedOn: Date;
  days: string;
  trainingMaxes: unknown;
  previousPlan: unknown;
  cycle?: number;
  lastRaises?: unknown;
  seventhWeek?: string | null;
  nextPlan?: unknown;
  startWeights?: unknown;
  supplemental?: unknown;
};

/** BBB's 5 × 10 with another lift (0.915.0), by that lift's pool id: the
 *  main lift it follows and its own training max. */
export type Supplemental = Record<string, { of: string; tm: number }>;

export type ActiveProgram = {
  id: string;
  program: Program;
  startedOn: string;
  blockStartedOn: string;
  /** v0.876.7: the person's pauses since the block started; its weeks hold
   *  through them. */
  holds: Hold[];
  days: number[];
  trainingMaxes: Record<string, number>;
  /** v0.748: the cycle (1 at the start) and what each main lift went up by
   *  when it began. */
  cycle: number;
  lastRaises: Record<string, number>;
  /** v0.866: where rep-scheme lifts start, for their first session. */
  startWeights: Record<string, number>;
  /** v0.875: what's planned after this cycle (see `NextPlan`). */
  nextPlan: NextPlan | null;
  /** 0.915.0: a 5 × 10 done with another lift. */
  supplemental: Supplemental;
};

function supplementalOf(v: unknown): Supplemental {
  const out: Supplemental = {};
  if (v && typeof v === "object") {
    for (const [id, x] of Object.entries(v as Record<string, unknown>)) {
      const o = x as { of?: unknown; tm?: unknown } | null;
      if (o && typeof o.of === "string" && o.of && typeof o.tm === "number" && o.tm > 0) out[id] = { of: o.of, tm: o.tm };
    }
  }
  return out;
}

/** The 5 × 10 lifts' training maxes moved with their main lifts (0.915.0):
 *  each goes up or down by what its main lift did. */
export function movedSupplemental(supp: Supplemental, before: Record<string, number>, after: Record<string, number>): Supplemental {
  return Object.fromEntries(
    Object.entries(supp).map(([id, x]) => {
      const by = (after[x.of] ?? 0) && (before[x.of] ?? 0) ? after[x.of] - before[x.of] : 0;
      return [id, { of: x.of, tm: Math.max(5, Math.round((x.tm + by) * 100) / 100) }];
    }),
  );
}

/**
 * What comes after a cycle (v0.875), planned during its last week: the same
 * program again (raises still confirmed when the cycle ends), or another
 * program set up in full, which starts by itself the day after.
 */
export type NextPlan = { kind: "continue"; lifts?: NextLifts } | { kind: "switch"; input: StartProgramInput };

/**
 * Companion lifts changed for the next cycle (0.879.0), by slot
 * ("<day index>:<role key>"): the movement (a pool id, or "lib:<key>" to add
 * from the library), and its sets when changed from the slot's. Main lifts,
 * days and training maxes stay. Put into the plan when the cycle ends.
 */
export type NextLifts = { picks: Record<string, string>; schemes?: Record<string, string> };

const strMap = (v: unknown): Record<string, string> | null => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out: Record<string, string> = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) if (typeof x === "string" && x) out[k] = x;
  return out;
};

function nextLiftsOf(v: unknown): NextLifts | null {
  if (!v || typeof v !== "object") return null;
  const o = v as { picks?: unknown; schemes?: unknown };
  const picks = strMap(o.picks);
  if (!picks || Object.keys(picks).length === 0) return null;
  const schemes = strMap(o.schemes);
  return { picks, ...(schemes && Object.keys(schemes).length ? { schemes } : {}) };
}

function nextPlanOf(v: unknown): NextPlan | null {
  if (!v || typeof v !== "object") return null;
  const o = v as { kind?: unknown; input?: unknown; lifts?: unknown };
  if (o.kind === "continue") {
    const lifts = nextLiftsOf(o.lifts);
    return lifts ? { kind: "continue", lifts } : { kind: "continue" };
  }
  if (o.kind === "switch" && o.input && typeof o.input === "object" && typeof (o.input as { key?: unknown }).key === "string") {
    return { kind: "switch", input: o.input as StartProgramInput };
  }
  return null;
}

/** The person's running programs (v0.749: two can run at once), the first
 *  started first: it's the plan's own program (other days, warm-up, cardio). */
const PROGRAM_SELECT = {
  id: true,
  programKey: true,
  startedOn: true,
  blockStartedOn: true,
  days: true,
  trainingMaxes: true,
  previousPlan: true,
  cycle: true,
  lastRaises: true,
  seventhWeek: true,
  nextPlan: true,
  startWeights: true,
  supplemental: true,
} as const;

export async function loadActivePrograms(userId: string): Promise<ActiveProgram[]> {
  const rows = (await prisma.personProgram.findMany({
    where: { userId, status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
    select: PROGRAM_SELECT,
  })) as ProgramRow[];
  return withHolds(userId, rows.map(toActive).filter((p): p is ActiveProgram => !!p));
}

/**
 * The person's pauses (their own and the household's) on each program
 * (v0.876.7), so its weeks hold through them: sick for a week, the week you
 * missed is the week you come back to.
 */
async function withHolds(userId: string, progs: ActiveProgram[]): Promise<ActiveProgram[]> {
  if (progs.length === 0) return progs;
  const from = progs.map((p) => p.blockStartedOn).sort()[0];
  const { workoutPausesFor } = await import("@/lib/workouts/pause-run");
  const holds = (await workoutPausesFor(userId, from)).map((p) => ({ from: p.from, to: p.to }));
  return progs.map((p) => ({ ...p, holds: holds.filter((h) => h.to >= p.blockStartedOn) }));
}

function numbersOf(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === "object") for (const [k, n] of Object.entries(v as Record<string, unknown>)) if (typeof n === "number" && n > 0) out[k] = n;
  return out;
}

function toActive(row: ProgramRow): ActiveProgram | null {
  const base = programByKey(row.programKey);
  if (!base) return null;
  // This cycle as it runs (v0.783): a week longer when it has its 7th week.
  const program = withSeventh(base, seventhKindOf(row.seventhWeek));
  const tm: Record<string, number> = {};
  if (row.trainingMaxes && typeof row.trainingMaxes === "object") {
    for (const [k, v] of Object.entries(row.trainingMaxes as Record<string, unknown>)) {
      if (typeof v === "number" && v > 0) tm[k] = v;
    }
  }
  return {
    id: row.id,
    program,
    startedOn: fromDateColumn(row.startedOn),
    blockStartedOn: fromDateColumn(row.blockStartedOn),
    holds: [],
    days: row.days.split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6),
    trainingMaxes: tm,
    cycle: typeof row.cycle === "number" && row.cycle > 0 ? row.cycle : 1,
    lastRaises: numbersOf(row.lastRaises),
    startWeights: numbersOf(row.startWeights),
    nextPlan: nextPlanOf(row.nextPlan),
    supplemental: supplementalOf(row.supplemental),
  };
}

/** The programs running on a day, the first started first: active ones
 *  from their start, and ones changed or ended since that were running then
 *  (v0.627). */
async function programsOn(userId: string, dateISO: string): Promise<ActiveProgram[]> {
  const rows = (await prisma.personProgram.findMany({
    where: { userId, startedOn: { lte: toDateColumn(dateISO) } },
    orderBy: { createdAt: "asc" },
    select: { ...PROGRAM_SELECT, status: true, endedOn: true },
  })) as (ProgramRow & { status: string; endedOn: Date | null })[];
  const running = rows.filter((r) => (r.status === "ACTIVE" ? true : r.endedOn != null && dateISO < fromDateColumn(r.endedOn)));
  return withHolds(userId, running.map(toActive).filter((p): p is ActiveProgram => !!p && dateISO >= p.startedOn));
}

/**
 * The program a day's lifts come from (v0.749: with two running, the one that
 * put work on that weekday; entries from before programs were tagged belong
 * to the first). Null when the day has no program work.
 */
async function dayProgram(userId: string, dateISO: string, progs?: ActiveProgram[]): Promise<ActiveProgram | null> {
  const running = progs ?? (await programsOn(userId, dateISO));
  if (running.length === 0) return null;
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, dayOfWeek: await planDow(userId, dateISO), isRest: false, exercises: { some: { programRole: { not: null } } }, ...parityWhere(dateISO) },
    select: { programId: true },
  })) as { programId: string | null }[];
  if (rows.length === 0) return null;
  const owners = new Set(rows.map((r) => r.programId ?? running[0].id));
  // A program changed since that day: today's entries are the new one's, but
  // the day was the old one's.
  return running.find((p) => owners.has(p.id)) ?? running[running.length - 1];
}

/** What the day page and the Workouts page say about a person's program. */
export type ProgramInfo = {
  /** The PersonProgram row (v0.749): which program, when two run at once. */
  id: string;
  key: string;
  name: string;
  week: number;
  weeks: number;
  /** "Week 2 of 4", "Week 4 of 4 · light". */
  label: string;
  intent: "LIGHT" | "TEST" | null;
  /** A block finished and nobody chose what's next yet. */
  blockDone: boolean;
  /** Main lifts and their training maxes, for the program card; `step` is
   *  the end-of-cycle raise it starts at (10 lb lower body, 5 upper). */
  maxes: { poolExerciseId: string; name: string; weight: number; step: number; est?: number }[];
  /** 0.915.0: a 5 × 10 done with another lift, its training max, and the
   *  main lift it follows. Not raised on its own: it moves with that lift. */
  supplemental: { poolExerciseId: string; name: string; weight: number; of: string }[];
  /** v0.748: the cycle (1 at the start), and what each main lift went up by
   *  when it began (the success marks; empty on cycle 1). */
  cycle: number;
  lastRaises: Record<string, number>;
  /** With `blockDone`: each main lift's suggestion for the next cycle. */
  check: { poolExerciseId: string; suggest: number; reason: string }[];
  /** With `blockDone`, when the cycle felt easy: a harder program to try. */
  harder: { key: string; name: string; blurb: string; days: string[]; weeks: number } | null;
  /** 5/3/1's 7th week under way and not picked yet (v0.783): the day page
   *  asks Deload or TM test. */
  seventhAsk?: boolean;
  /** v0.875: this cycle's 7th week, if it has one ("ask" until picked). */
  seventh?: "ask" | "deload" | "test" | null;
  /** v0.875: the cycle's last week is under way (plan what's next now), and
   *  the cycle's last day. */
  lastWeek?: boolean;
  endsOn?: string;
  /** 5/3/1 (0.912.0): when its 7 weeks end, the 7th week's last day. On the
   *  first of the two cycles it counts the next one and its 7th week. */
  spanEndsOn?: string;
  /** v0.875: what's planned after this cycle: the same program again, or
   *  another (its name; it starts the day after `endsOn`). */
  next?: { kind: "continue" | "switch"; key: string; name: string; lifts?: NextLifts } | null;
  /** The Max test week program (v0.869): its first day, whether it's still
   *  under way, and each tested lift's best single so far with the training
   *  max it would make. `blockDone` once the week ends or every lift has one. */
  maxTest?: {
    week: string;
    inWeek: boolean;
    results: { poolExerciseId: string; name: string; tm: number | null; best: number | null; newTm: number | null }[];
  } | null;
};

/**
 * The program as the day page shows it (v0.663): only on a weekday a program
 * put work on, and the one that did. A day with only its own entries (a Core
 * day beside 5/3/1) is titled by what's planned, not by the program.
 */
export async function dayProgramInfo(userId: string, dateISO: string): Promise<ProgramInfo | null> {
  const p = await dayProgram(userId, dateISO);
  return p ? infoOf(userId, p, dateISO) : null;
}

/** The first program running that day, for the program card: a day before
 *  it started isn't part of it (v0.625), but one an earlier program covered
 *  is (v0.627). The others are `alsoPrograms`. */
export async function programInfoFor(userId: string, dateISO: string): Promise<ProgramInfo | null> {
  const [p] = await programsOn(userId, dateISO);
  return p ? infoOf(userId, p, dateISO) : null;
}

/** The programs running beside the first (v0.749), each with its setup. */
export async function alsoPrograms(userId: string): Promise<(ProgramInfo & { setup: CurrentSetup | null })[]> {
  const today = todayISO();
  const rest = (await loadActivePrograms(userId)).slice(1);
  return Promise.all(rest.map(async (p) => ({ ...(await infoOf(userId, p, today)), setup: await currentSetup(userId, p) })));
}

async function infoOf(userId: string, p: ActiveProgram, dateISO: string): Promise<ProgramInfo> {
  const week = programWeek(p.program, p.blockStartedOn, dateISO, p.holds);
  const ids = Object.keys(p.trainingMaxes);
  const suppIds = Object.keys(p.supplemental);
  const names = ids.length + suppIds.length
    ? ((await prisma.poolExercise.findMany({ where: { id: { in: [...ids, ...suppIds] } }, select: { id: true, name: true } })) as {
        id: string;
        name: string;
      }[])
    : [];
  const steps = ids.length ? await raiseSteps(userId, p.program) : {};
  const ended = blocksDone(p.program, p.blockStartedOn, dateISO, p.holds) > 0;
  const results = p.program.maxTest ? await maxTestResults(userId, p) : [];
  // The Max test week (v0.869): done when it ends, or once every lift has its single.
  const blockDone = ended || (results.length > 0 && results.every((r) => r.best != null));
  return {
    id: p.id,
    key: p.program.key,
    name: p.program.name,
    week,
    weeks: p.program.weeks,
    label: weekLabel(p.program, week),
    intent: weekIntent(p.program, week),
    blockDone,
    seventhAsk: p.program.seventhKind === "ask" && week === p.program.weeks && !blockDone,
    seventh: p.program.seventhKind ?? null,
    lastWeek: week === p.program.weeks && !blockDone && !p.program.maxTest,
    endsOn: addDays(blockStartAfter(p.program, p.blockStartedOn, Math.max(1, blocksDone(p.program, p.blockStartedOn, dateISO, p.holds)), p.holds), -1),
    ...spanOf(p, dateISO),
    next: nextOf(p),
    maxes: ids.map((id) => ({
      poolExerciseId: id,
      name: names.find((n) => n.id === id)?.name ?? "",
      weight: p.trainingMaxes[id],
      step: steps[id] ?? 5,
      // The Max test week (0.928.0): the estimated max its singles work from
      // (training max ÷ 0.9, as maxTestSets rounds it), beside the training max.
      ...(p.program.maxTest && p.trainingMaxes[id] ? { est: Math.max(5, Math.round(p.trainingMaxes[id] / 0.9 / 5) * 5) } : {}),
    })),
    supplemental: suppIds.map((id) => ({
      poolExerciseId: id,
      name: names.find((n) => n.id === id)?.name ?? "",
      weight: p.supplemental[id].tm,
      of: p.supplemental[id].of,
    })),
    cycle: p.cycle,
    lastRaises: p.lastRaises,
    ...(blockDone && !p.program.maxTest ? await cycleCheck(userId, p, steps) : { check: [], harder: null }),
    ...(p.program.maxTest ? { maxTest: { week: p.blockStartedOn, inWeek: !ended, results } } : {}),
  };
}

/** Each tested lift's heaviest made single in the Max test week (v0.869), and
 *  the training max it makes (90%, to the plate step). */
async function maxTestResults(
  userId: string,
  p: ActiveProgram,
): Promise<{ poolExerciseId: string; name: string; tm: number | null; best: number | null; newTm: number | null }[]> {
  const mains = new Set<string>();
  const planned = (await prisma.plannedExercise.findMany({
    where: { plannedWorkout: { userId, programId: p.id }, programRole: { not: null } },
    select: { poolExerciseId: true, programRole: true },
  })) as { poolExerciseId: string; programRole: string | null }[];
  for (const r of planned) {
    const role = p.program.days.flatMap((d) => d.roles).find((x) => x.key === r.programRole);
    if (role?.main) mains.add(r.poolExerciseId);
  }
  const ids = [...mains];
  if (ids.length === 0) return [];
  // The test week, a paused week added (v0.876.7).
  const maxTestEnd = blockStartAfter(p.program, p.blockStartedOn, 1, p.holds);
  const [names, allSets, steps] = await Promise.all([
    prisma.poolExercise.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }) as Promise<{ id: string; name: string }[]>,
    prisma.sessionSet.findMany({
      where: {
        poolExerciseId: { in: ids },
        reps: { gte: 1 },
        weight: { gt: 0 },
        session: { userId, isRest: false, date: { gte: toDateColumn(p.blockStartedOn), lt: toDateColumn(maxTestEnd) } },
      },
      select: { poolExerciseId: true, weight: true, session: { select: { date: true } } },
    }) as Promise<{ poolExerciseId: string | null; weight: number | null; session: { date: Date } }[]>,
    raiseSteps(userId, p.program),
  ]);
  // A single on a lighter day (v0.876) isn't a max.
  const light = await lightDaysFor(userId, p.blockStartedOn, maxTestEnd);
  const sets = allSets.filter((s) => !light.has(fromDateColumn(s.session.date)));
  return ids.map((id) => {
    const best = sets.filter((s) => s.poolExerciseId === id).reduce<number | null>((m, s) => (s.weight && (m == null || s.weight > m) ? s.weight : m), null);
    const step = (steps[id] ?? 5) >= 10 ? 5 : steps[id] === 2.5 || steps[id] === 1.25 ? 2.5 : 5;
    return {
      poolExerciseId: id,
      name: names.find((n) => n.id === id)?.name ?? "",
      tm: p.trainingMaxes[id] ?? null,
      best,
      newTm: best ? Math.round((best * 0.9) / step) * step : null,
    };
  });
}

/**
 * The Max test week's answer (v0.869), per lift: use the result as the new
 * max (the training max becomes 90% of it) or keep the training max carried
 * in. The next program starts from these.
 */
export async function answerMaxTest(userId: string, programId: string | null, use: Record<string, boolean>): Promise<boolean> {
  const all = await loadActivePrograms(userId);
  const p = (programId ? all.find((x) => x.id === programId) : all.find((x) => x.program.maxTest)) ?? null;
  if (!p?.program.maxTest) return false;
  const results = await maxTestResults(userId, p);
  const maxes = { ...p.trainingMaxes };
  for (const r of results) if (use[r.poolExerciseId] && r.newTm) maxes[r.poolExerciseId] = r.newTm;
  await prisma.personProgram.update({ where: { id: p.id }, data: { trainingMaxes: maxes } });
  return true;
}

/** Each planned program lift's raise step: 10 lb lower body, 5 upper; half in kg. */
/**
 * What switching program now carries (0.905.1): a running program whose cycle
 * ended, with nobody choosing what's next, hands on its training maxes with
 * the end-of-cycle suggestions applied, the same numbers Continue would use.
 * By program key, then lift.
 */
export async function endOfCycleRaises(userId: string): Promise<Record<string, Record<string, { suggest: number; reason: string }>>> {
  const today = todayISO();
  const out: Record<string, Record<string, { suggest: number; reason: string }>> = {};
  for (const p of await loadActivePrograms(userId)) {
    if (p.program.maxTest || blocksDone(p.program, p.blockStartedOn, today, p.holds) === 0) continue;
    if (!Object.keys(p.trainingMaxes).length) continue;
    const { check } = await cycleCheck(userId, p, await raiseSteps(userId, p.program));
    out[p.program.key] = Object.fromEntries(check.map((c) => [c.poolExerciseId, { suggest: c.suggest, reason: c.reason }]));
  }
  return out;
}

/**
 * What's next at the end of a cycle (v0.748): each main lift's suggestion
 * from the cycle just finished, and a harder program when it felt easy.
 * 5/3/1-style lifts go by the heaviest set (the + set) of the last heavy
 * week; Odd squad's by whether every ladder got done; anything else by its
 * usual step.
 */
async function cycleCheck(
  userId: string,
  p: ActiveProgram,
  steps: Record<string, number>,
): Promise<Pick<ProgramInfo, "check" | "harder">> {
  const ids = Object.keys(p.trainingMaxes);
  const start = p.blockStartedOn;
  const end = blockStartAfter(p.program, start, 1, p.holds);
  const [roles, allSets, feel, light] = (await Promise.all([
    prisma.plannedExercise.findMany({
      where: { plannedWorkout: { userId }, programRole: { not: null }, poolExerciseId: { in: ids } },
      select: { poolExerciseId: true, programRole: true },
    }),
    prisma.sessionSet.findMany({
      where: { poolExerciseId: { in: ids }, session: { userId, isRest: false, date: { gte: toDateColumn(start), lt: toDateColumn(end) } } },
      select: { poolExerciseId: true, reps: true, weight: true, setNumber: true, session: { select: { date: true } } },
    }),
    prisma.workoutFeedback.findMany({
      where: { userId, date: { gte: toDateColumn(start), lt: toDateColumn(end) } },
      select: { effort: true, slot: true, date: true },
    }),
    lightDaysFor(userId, start, end),
  ])) as [
    { poolExerciseId: string; programRole: string | null }[],
    { poolExerciseId: string | null; reps: number | null; weight: number | null; setNumber: number; session: { date: Date } }[],
    { effort: string | null; slot: string; date: Date }[],
    Set<string>,
  ];
  // A lighter day's sets (v0.876) don't count: a + set at 65% neither raises
  // the max nor drops it. A lift done only on lighter days holds.
  const sets = allSets.filter((x) => !light.has(fromDateColumn(x.session.date)));
  const allRoles = p.program.days.flatMap((d) => d.roles);
  // After a training-max test (v0.783) its top set is the one that counts.
  const heavy = p.program.seventhKind === "test" ? p.program.weeks : lastHeavyWeek(p.program);
  const check = ids.map((id) => {
    const step = steps[id] ?? 5;
    const role = allRoles.find((r) => r.key === roles.find((x) => x.poolExerciseId === id)?.programRole);
    const mine = sets.filter((x) => x.poolExerciseId === id);
    if (role?.scheme.kind === "LADDER") {
      const byWeek = new Map<number, number>();
      for (const x of mine) {
        const w = programWeek(p.program, start, fromDateColumn(x.session.date), p.holds);
        byWeek.set(w, (byWeek.get(w) ?? 0) + (x.reps ?? 0));
      }
      return { poolExerciseId: id, ...ladderCheck(step, ladderStepAfter(byWeek, p.program.weeks + 1, role.scheme.cap)) };
    }
    if (role?.scheme.kind === "WAVE") {
      const week = mine.filter((x) => programWeek(p.program, start, fromDateColumn(x.session.date), p.holds) === heavy);
      const lastDay = week.reduce<string | null>((d, x) => {
        const iso = fromDateColumn(x.session.date);
        return !d || iso > d ? iso : d;
      }, null);
      const day = week.filter((x) => fromDateColumn(x.session.date) === lastDay);
      // The + set is the day's heaviest (the last of them if several).
      const top = day.reduce<(typeof day)[number] | null>(
        (b, x) => (!b || (x.weight ?? 0) > (b.weight ?? 0) || ((x.weight ?? 0) === (b.weight ?? 0) && x.setNumber > b.setNumber) ? x : b),
        null,
      );
      // v0.754: that day felt too hard for this lift holds it; fewer reps
      // than the + set asks for drops the max 10%.
      if (!lastDay && allSets.some((x) => x.poolExerciseId === id && programWeek(p.program, start, fromDateColumn(x.session.date), p.holds) === heavy)) {
        return { poolExerciseId: id, suggest: 0, reason: "Done on a lighter day" };
      }
      const tooHard = !!lastDay && feel.some((f) => f.slot === id && fromDateColumn(f.date) === lastDay && f.effort === "TOO_HARD");
      const asked = p.program.wave?.[heavy - 1]?.find((x) => x.plus || x.top)?.reps ?? 0;
      const tm = p.trainingMaxes[id] ?? 0;
      // 10% of the max, to the lift's own step (5 or 10 lb, half in kg).
      const drop = tm > 0 ? Math.max(step, Math.round((tm * 0.1) / step) * step) : 0;
      return { poolExerciseId: id, ...waveCheck(top ? (top.reps ?? 0) : null, step, tooHard, { asked, drop }) };
    }
    return { poolExerciseId: id, suggest: step, reason: "" };
  });
  const harderKey = feltEasy(feel.map((f) => f.effort)) ? HARDER[p.program.key] : undefined;
  const h = harderKey ? programByKey(harderKey) : null;
  return {
    check,
    harder: h ? { key: h.key, name: h.name, blurb: h.blurb, days: h.days.map((d) => d.name), weeks: h.weeks } : null,
  };
}

async function raiseSteps(userId: string, program: Program): Promise<Record<string, number>> {
  const units = await loadWeightUnits();
  const rows = (await prisma.plannedExercise.findMany({
    where: { plannedWorkout: { userId }, programRole: { not: null } },
    select: { poolExerciseId: true, programRole: true, plannedWorkout: { select: { muscleGroup: true } } },
  })) as { poolExerciseId: string; programRole: string | null; plannedWorkout: { muscleGroup: string | null } }[];
  const out: Record<string, number> = {};
  for (const r of rows) {
    const role = program.days.flatMap((d) => d.roles).find((x) => x.key === r.programRole);
    const mg = r.plannedWorkout.muscleGroup as MuscleGroup | null;
    const unit = (mg && units[mg]) || "lb";
    const step = stepFor(role?.lower, unit);
    out[r.poolExerciseId] = Math.max(out[r.poolExerciseId] ?? 0, step);
  }
  return out;
}

/** LIGHT / TEST for a day in an active program's light or test week; null otherwise. */
/** The day's own program when it has program work (v0.749), else the first. */
export async function programIntentFor(userId: string, dateISO: string): Promise<"LIGHT" | "TEST" | null> {
  const running = await programsOn(userId, dateISO);
  const p = (await dayProgram(userId, dateISO, running)) ?? running[0];
  if (!p) return null;
  return weekIntent(p.program, programWeek(p.program, p.blockStartedOn, dateISO, p.holds));
}

// --- the setup screen -------------------------------------------------------------

export type ProgramChoice = {
  key: string;
  name: string;
  blurb: string;
  weeks: number;
  defaultDays: number[];
  /** Set up with the block builder (Odd squad, v0.732). */
  builder?: boolean;
  /** The Max test week (v0.869): a test can be skipped for the week. */
  maxTest?: boolean;
  /** Conditioning weekdays it suggests (v0.899). */
  conditioningDays?: number[];
  /** Easy-cardio weekdays it suggests (v0.900). */
  cardioDays?: number[];
  /** The muscle groups it trains (0.909.0), for setup's Lift more step. */
  liftGroups?: string[];
  /** USMC HITT (v0.902): the gear its cards call for, and what the
   *  household has; the missing ones get stand-ins. */
  gear?: { key: string; label: string; have: boolean }[];
  /** USMC HITT (v0.902): no lifts to pick; each day is its session card. */
  hitt?: boolean;
  days: {
    name: string;
    row: boolean;
    roles: {
      key: string;
      label: string;
      muscleGroup: MuscleGroup;
      main: boolean;
      optional: boolean;
      scheme: string;
      /** The builder's block ("A", "B", "C"). */
      block?: string;
      /** A finisher's sets by choice (option id → scheme), when they differ. */
      schemes?: Record<string, string>;
      /** The pool movement it starts with (null: nothing fits; pick one or leave it out). */
      defaultId: string | null;
      /** Movements that fit (by group, or named by the slot), with the
       *  person's heaviest logged weight on each. A companion slot also offers
       *  library movements the household has the equipment for but not yet in
       *  its pool, as "lib:<key>" with `add` (added when the program starts). */
      options: { id: string; name: string; best: number | null; timed?: boolean; add?: boolean; about?: string | null }[];
      /** BBB's main lifts (0.915.0): what its 5 × 10 can be done with
       *  instead of the same lift (a variation), library ones as "lib:<key>". */
      suppOptions?: { id: string; name: string; best: number | null; add?: boolean; about?: string | null }[];
    }[];
  }[];
};

/** Every program, with each slot's default and choices from the pool, and —
 *  for a person — the heaviest weight they've ever logged on each choice (the
 *  starting training max is 90% of it, v0.619). */
export async function loadProgramChoices(userId?: string | null, opts: { fresh?: boolean } = {}): Promise<ProgramChoice[]> {
  const pool = (await prisma.poolExercise.findMany({
    where: { isActive: true, ownerId: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true, muscleGroup: true, category: true, metric: true, pattern: true, about: true },
  })) as {
    id: string;
    name: string;
    muscleGroup: string | null;
    category: string;
    metric: string | null;
    pattern: string | null;
    about: string | null;
  }[];
  // A movement's pattern: its own tag, else the library movement of that name.
  const libByName = new Map(LIBRARY.map((e) => [nameKey(e.name), e]));
  // A movement's pattern: its own tag, else the library movement of that
  // name, else a guess from the name ("Sandbag lunge" is a squat) (v0.625).
  const patternOf = (m: { name: string; pattern: string | null }) =>
    m.pattern ?? libByName.get(nameKey(m.name))?.pattern ?? guessPattern(m.name);
  const groupOfMove = (m: { name: string; muscleGroup: string | null }) =>
    m.muscleGroup ?? libByName.get(nameKey(m.name))?.muscleGroup ?? null;
  const have = new Set((await loadEquipment()).filter((e) => e.have).map((e) => e.key));
  const inPool = new Set(pool.map((m) => nameKey(m.name)));
  const bests = new Map<string, number>();
  if (userId) {
    const rows = (await prisma.sessionSet.findMany({
      where: { poolExerciseId: { not: null }, weight: { not: null }, session: { userId, isRest: false } },
      select: { poolExerciseId: true, weight: true },
    })) as { poolExerciseId: string | null; weight: number | null }[];
    for (const r of rows) {
      if (!r.poolExerciseId || !r.weight) continue;
      if (r.weight > (bests.get(r.poolExerciseId) ?? 0)) bests.set(r.poolExerciseId, r.weight);
    }
  }
  // Fresh companion picks (v0.868): a program run before (an ended run of
  // it kept its picks) starts its companion slots from something other than
  // last time's pick — the same kind, equipment on hand, not done lately first.
  const lastPicks = new Map<string, Record<string, string | null>>();
  const recent = new Set<string>();
  if (userId && opts.fresh !== false) {
    const ended = (await prisma.personProgram.findMany({
      where: { userId, status: { not: "ACTIVE" } },
      orderBy: { startedOn: "desc" },
      select: { programKey: true, picks: true },
    })) as { programKey: string; picks: unknown }[];
    for (const e of ended) {
      if (lastPicks.has(e.programKey) || !e.picks || typeof e.picks !== "object") continue;
      if (Object.keys(e.picks as object).length) lastPicks.set(e.programKey, e.picks as Record<string, string | null>);
    }
    if (lastPicks.size) {
      const since = toDateColumn(addDays(todayISO(), -56));
      const done = (await prisma.sessionSet.findMany({
        where: { poolExerciseId: { not: null }, session: { userId, isRest: false, date: { gte: since } } },
        select: { poolExerciseId: true },
        distinct: ["poolExerciseId"],
      })) as { poolExerciseId: string | null }[];
      for (const d of done) if (d.poolExerciseId) recent.add(d.poolExerciseId);
    }
  }
  // The person's own main lifts (0.908.0): the movement a running program
  // (else the latest ended one) uses for each main slot. A new program's
  // main slot starts on it when it fits, so switching from 5/3/1 to BBB keeps
  // "Shoulder press" rather than picking "Overhead press", and its training
  // max carries.
  const myMains: string[] = [];
  if (userId) {
    const runs = (await prisma.personProgram.findMany({
      where: { userId },
      orderBy: [{ status: "asc" }, { startedOn: "desc" }],
      select: { programKey: true, picks: true, status: true },
    })) as { programKey: string; picks: unknown; status: string }[];
    const ordered = [...runs.filter((x) => x.status === "ACTIVE"), ...runs.filter((x) => x.status !== "ACTIVE")];
    for (const run of ordered) {
      const prog = PROGRAMS.find((x) => x.key === run.programKey);
      if (!prog || !run.picks || typeof run.picks !== "object") continue;
      for (const [k, id] of Object.entries(run.picks as Record<string, string | null>)) {
        const [di, rk] = k.split(":");
        const role = prog.days[Number(di)]?.roles.find((x) => x.key === rk);
        if (role?.main && typeof id === "string" && !myMains.includes(id)) myMains.push(id);
      }
    }
  }
  const mineFor = (fits: readonly { id: string }[]) => myMains.map((id) => fits.find((m) => m.id === id)).find(Boolean) ?? null;
  const owned = (name: string) => libByName.get(nameKey(name))?.equipment.every((k) => have.has(k)) ?? true;
  const norm = (s: string) => s.trim().toLowerCase().replace(/s$/, "");
  return PROGRAMS.map((p) => ({
    key: p.key,
    name: p.name,
    blurb: p.blurb,
    weeks: p.weeks,
    defaultDays: p.defaultDays,
    ...(p.builder ? { builder: true } : {}),
    ...(p.maxTest ? { maxTest: true } : {}),
    ...(p.conditioningDays ? { conditioningDays: p.conditioningDays } : {}),
    ...(p.cardioDays ? { cardioDays: p.cardioDays } : {}),
    ...(p.hitt ? { gear: hittGearNeeded(have), hitt: true } : {}),
    // The muscle groups its lifting days train (0.909.0), for setup's Lift
    // more step: each has an extra-lifts list.
    liftGroups: EXTRA_GROUPS.filter((g) => p.days.some((d) => d.roles.some((r) => liftMoreGroup(r.muscleGroup) === g))),
    days: p.days.map((d, di) => ({
      name: d.name,
      row: !!d.row,
      roles: d.roles.map((r) => {
        const names = new Set(r.match.map(norm));
        let fits: typeof pool;
        let adds: { id: string; name: string; best: null; timed?: boolean; add: true; about: string }[] = [];
        if (r.offer) {
          // Odd squad (v0.732): only the movements the slot offers, in its
          // order; library ones the household has the equipment for.
          const order = r.offer.map((x) => nameKey(x.name));
          fits = pool
            .filter((m) => order.includes(nameKey(m.name)))
            .sort((a, b) => order.indexOf(nameKey(a.name)) - order.indexOf(nameKey(b.name)));
          const libs = r.offer
            .map((x) => libByName.get(nameKey(x.name)))
            .filter((e): e is (typeof LIBRARY)[number] => !!e && !inPool.has(nameKey(e.name)) && e.equipment.every((k) => have.has(k)));
          adds = libs.map((e) => ({
            id: `lib:${e.key}`,
            name: e.name,
            best: null,
            ...(e.metric === "DURATION" ? { timed: true } : {}),
            add: true as const,
            about: e.about,
          }));
        } else if (r.patterns && !r.main) {
          // A companion slot (v0.624): movements of its kind, never one of the
          // program's main lifts, plus what the library could add.
          const mains = new Set(p.days.flatMap((x) => x.roles.filter((y) => y.main).flatMap((y) => y.match)).map((n) => nameKey(n)));
          const fitsKind = (pattern: string | null, group: string | null) =>
            !!pattern && r.patterns!.includes(pattern as never) && (!r.groups || (!!group && r.groups.includes(group as never)));
          // A weights movement with no type at all still fits by its muscle group.
          const inGroups = (group: string | null) => !!group && (r.groups ?? [r.muscleGroup]).includes(group as never);
          fits = pool.filter((m) => {
            if (mains.has(nameKey(m.name))) return false;
            if (names.has(norm(m.name))) return true;
            const pattern = patternOf(m);
            return pattern ? fitsKind(pattern, groupOfMove(m)) : m.category === "WEIGHTS" && inGroups(groupOfMove(m));
          });
          adds = LIBRARY.filter(
            (e) =>
              e.category === "WEIGHTS" &&
              !inPool.has(nameKey(e.name)) &&
              !mains.has(nameKey(e.name)) &&
              fitsKind(e.pattern, e.muscleGroup) &&
              e.equipment.every((k) => have.has(k)),
          ).map((e) => ({
            id: `lib:${e.key}`,
            name: e.name,
            best: null,
            ...(e.metric === "DURATION" ? { timed: true } : {}),
            add: true as const,
            about: e.about,
          }));
        } else {
          // Movements filed under the slot's group, and any movement the slot
          // names wherever it's filed (pull-ups kept under HIIT).
          fits = pool.filter(
            (m) => (m.category === "WEIGHTS" && m.muscleGroup === r.muscleGroup) || names.has(norm(m.name)),
          );
          // The Arnold split and PHAT (v0.903): a lift the household doesn't
          // have yet, or its home-gym stand-in, comes from the library when
          // the equipment is there.
          if (p.allProgress) {
            adds = r.match
              .map((n) => libByName.get(nameKey(n)))
              .filter((e): e is (typeof LIBRARY)[number] => !!e && !inPool.has(nameKey(e.name)) && e.equipment.every((k) => have.has(k)))
              .filter((e, i, a) => a.findIndex((x) => x.key === e.key) === i)
              .map((e) => ({
                id: `lib:${e.key}`,
                name: e.name,
                best: null,
                ...(e.metric === "DURATION" ? { timed: true } : {}),
                add: true as const,
                about: e.about,
              }));
          }
        }
        const mine = r.main && !r.offer ? mineFor(fits.filter((m) => names.has(norm(m.name)))) : null;
        const def0 = mine ?? defaultFor(r, fits) ?? (r.patterns && !r.main ? (fits[0] ?? null) : null);
        // Back to a program run before: a different companion than last time.
        const before = lastPicks.get(p.key)?.[`${di}:${r.key}`];
        const fresh =
          before && r.patterns && !r.main && !r.offer
            ? ([
                ...fits.filter((m) => m.id !== before && owned(m.name) && !recent.has(m.id)),
                ...adds,
                ...fits.filter((m) => m.id !== before && owned(m.name) && recent.has(m.id)),
              ][0] ?? null)
            : null;
        const def = fresh && !fresh.id.startsWith("lib:") ? (fits.find((m) => m.id === fresh.id) ?? def0) : def0;
        const freshLib = fresh?.id.startsWith("lib:") ? fresh.id : null;
        const libDef = !def && (!r.main || r.offer) ? (r.match.map((n) => adds.find((a) => norm(a.name) === norm(n))).find(Boolean) ?? null) : null;
        const offered = r.offer
          ? Object.fromEntries(
              [...fits.map((m) => [m.id, m.name] as const), ...adds.map((a) => [a.id, a.name] as const)].flatMap(([id, name]) => {
                const x = r.offer!.find((y) => nameKey(y.name) === nameKey(name));
                return x?.scheme ? [[id, schemeKey(x.scheme)]] : [];
              }),
            )
          : null;
        // BBB (0.915.0): its 5 × 10 with another lift of the slot's kind
        // (a front squat on squat day); library ones the equipment allows.
        const suppOptions =
          r.main && supplementalScheme(p)
            ? [
                ...fits.map((m) => ({ id: m.id, name: m.name, best: bests.get(m.id) ?? null, about: m.about ?? libByName.get(nameKey(m.name))?.about ?? null })),
                ...r.match
                  .map((n) => libByName.get(nameKey(n)))
                  .filter((e): e is (typeof LIBRARY)[number] => !!e && e.category === "WEIGHTS" && !inPool.has(nameKey(e.name)) && e.equipment.every((k) => have.has(k)))
                  .filter((e, i, a) => a.findIndex((x) => x.key === e.key) === i)
                  .map((e) => ({ id: `lib:${e.key}`, name: e.name, best: null, add: true as const, about: e.about })),
              ]
            : null;
        return {
          ...(suppOptions ? { suppOptions } : {}),
          key: r.key,
          label: r.label,
          muscleGroup: r.muscleGroup,
          main: !!r.main,
          optional: !!r.optional,
          scheme: schemeKey(r.scheme),
          ...(r.block ? { block: r.block } : {}),
          ...(offered && Object.keys(offered).length ? { schemes: offered } : {}),
          defaultId: freshLib ?? def?.id ?? libDef?.id ?? (r.offer ? (fits[0]?.id ?? adds[0]?.id ?? null) : null),
          // A timed movement (a plank) logs by time: the setup shows Time, not sets.
          options: [
            ...fits.map((m) => ({
              id: m.id,
              name: m.name,
              best: bests.get(m.id) ?? null,
              ...(m.metric === "DURATION" ? { timed: true } : {}),
              // The how-to for the ⓘ (v0.626): its own, else the library's.
              about: m.about ?? libByName.get(nameKey(m.name))?.about ?? null,
            })),
            ...adds,
          ],
        };
      }),
    })),
  }));
}

function defaultFor(role: ProgramRole, pool: readonly { id: string; name: string; muscleGroup: string | null }[]) {
  const norm = (s: string) => s.trim().toLowerCase().replace(/s$/, "");
  for (const m of role.match) {
    const hit = pool.find((p) => norm(p.name) === norm(m));
    if (hit) return hit;
  }
  return null;
}

/** What the person's plan has now, for the setup's Extras step (v0.620):
 *  whether there's a warm-up, and the weekdays with cardio or conditioning
 *  (kept as they are when the program starts). */
export type CurrentExtras = {
  warmup: boolean;
  /** The plan's warm-up routine, if it has one (v0.622). */
  warmupRoutine: string | null;
  /** Weekdays whose warm-up matches the day while the rest keep the
   *  routine (0.909.0). */
  warmupMatchDays?: number[];
  cardioDays: number[];
  conditioningDays: number[];
  /** The Core day's weekday (v0.732), for the builder; null with none. */
  coreDay?: number | null;
  /** Finishers after the lifts now (v0.866), by weekday: a new program's
   *  setup starts from them (carryFinishers). */
  finishers?: Record<number, string>;
};

const CARDIO_CATS = new Set(["CARDIO", "ROWING", "RUNNING", "RUCKING"]);
const isConditioning = (w: { category: string | null; hiitWorkoutId: string | null }) => w.category === "HIIT" || !!w.hiitWorkoutId;

export async function currentExtras(userId: string): Promise<CurrentExtras> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, isRest: false },
    select: { dayOfWeek: true, category: true, hiitWorkoutId: true, warmup: true, muscleGroup: true, core: true },
  })) as {
    dayOfWeek: number;
    category: string | null;
    hiitWorkoutId: string | null;
    warmup: string | null;
    muscleGroup: string | null;
    core: unknown;
  }[];
  const days = (f: (w: (typeof rows)[number]) => boolean) => [...new Set(rows.filter(f).map((w) => w.dayOfWeek))].sort();
  return {
    warmup: rows.some((w) => w.category === "WARMUP"),
    // The routine most days use; the days on "match" beside it (0.909.0).
    warmupRoutine:
      rows.find((w) => w.category === "WARMUP" && w.warmup && w.warmup !== "match")?.warmup ??
      rows.find((w) => w.category === "WARMUP" && w.warmup)?.warmup ??
      null,
    warmupMatchDays: rows.some((w) => w.category === "WARMUP" && w.warmup && w.warmup !== "match")
      ? days((w) => w.category === "WARMUP" && w.warmup === "match")
      : [],
    cardioDays: days((w) => !!w.category && CARDIO_CATS.has(w.category)),
    conditioningDays: days(isConditioning),
    coreDay: rows.find((w) => w.core != null && w.muscleGroup === "CORE")?.dayOfWeek ?? null,
    finishers: finishersOf(
      rows,
      days((w) => w.category === "WEIGHTS" && w.core == null),
    ),
  };
}

/** The running program as its setup would show it (v0.626): its days, the
 *  movement in each slot (slots left out are `removed`), companion sets, and
 *  the other lifts on its days as added ones. For "Make changes" at the end of
 *  a cycle, so the setup opens on the plan as it is now. */
export type CurrentSetup = {
  key: string;
  days: number[];
  picks: Record<string, string | null>;
  removed: string[];
  schemes: Record<string, string>;
  added: { day: number; poolExerciseId: string; scheme: string | null }[];
  maxes: Record<string, number>;
  /** Finishers after the lifts (v0.754), by weekday. */
  finishers?: Record<number, string>;
};

export async function currentSetup(userId: string, loaded?: ActiveProgram | null): Promise<CurrentSetup | null> {
  const p = loaded === undefined ? ((await loadActivePrograms(userId))[0] ?? null) : loaded;
  if (!p || p.days.length !== p.program.days.length) return null;
  const rows = (
    (await prisma.plannedWorkout.findMany({
      where: { userId, isRest: false },
      orderBy: [{ dayOfWeek: "asc" }, { sortOrder: "asc" }],
      select: {
        dayOfWeek: true,
        category: true,
        programId: true,
        core: true,
        exercises: { orderBy: { sortOrder: "asc" }, select: { poolExerciseId: true, scheme: true, programRole: true } },
      },
    })) as {
      dayOfWeek: number;
      category: string | null;
      programId: string | null;
      core: unknown;
      exercises: { poolExerciseId: string; scheme: string | null; programRole: string | null }[];
    }[]
  ).filter((w) => !w.programId || w.programId === p.id); // another program's entries aren't this one's (v0.749)
  const picks: Record<string, string | null> = {};
  const schemes: Record<string, string> = {};
  const added: CurrentSetup["added"] = [];
  const indexFor = (dow: number, role?: string) =>
    p.days.findIndex((d, i) => d === dow && (!role || p.program.days[i].roles.some((r) => r.key === role)));
  for (const w of rows) {
    for (const e of w.exercises) {
      // A 5 × 10 with another lift (0.915.0): "<day>:<main role>:supp".
      if (e.programRole?.endsWith(":supp")) {
        const i = indexFor(w.dayOfWeek, e.programRole.slice(0, -5));
        if (i >= 0) picks[`${i}:${e.programRole}`] = e.poolExerciseId;
        continue;
      }
      if (e.programRole) {
        const i = indexFor(w.dayOfWeek, e.programRole);
        if (i < 0) continue;
        const k = `${i}:${e.programRole}`;
        if (picks[k]) continue;
        picks[k] = e.poolExerciseId;
        const role = p.program.days[i].roles.find((r) => r.key === e.programRole);
        if (role && !role.main && e.scheme && e.scheme !== schemeKey(role.scheme)) schemes[k] = e.scheme;
      } else if ((w.category === "WEIGHTS" || w.category == null) && w.core == null) {
        // A rotation on a program day is a finisher, not added lifts (v0.754).
        const i = indexFor(w.dayOfWeek);
        if (i >= 0) added.push({ day: i, poolExerciseId: e.poolExerciseId, scheme: e.scheme });
      }
    }
  }
  const removed: string[] = [];
  p.program.days.forEach((d, i) =>
    d.roles.forEach((r) => {
      const k = `${i}:${r.key}`;
      if (!picks[k]) {
        picks[k] = null;
        removed.push(k);
      }
    }),
  );
  return {
    key: p.program.key,
    days: p.days,
    picks,
    removed,
    schemes,
    added,
    // The 5 × 10 lifts' own training maxes too (0.915.0).
    maxes: { ...p.trainingMaxes, ...Object.fromEntries(Object.entries(p.supplemental).map(([id, x]) => [id, x.tm])) },
    finishers: finishersOf(rows, p.days),
  };
}

// --- your version (v0.666) -------------------------------------------------------

/** Keep the running program's setup as the person's version of it, when it's
 *  changed from the default (a newer one replaces the older). Before the
 *  program ends: it reads the plan as it is. Never throws. */
async function snapshotVersion(userId: string): Promise<void> {
  try {
    const p = (await loadActivePrograms(userId))[0];
    // A builder program starts over when picked again (v0.732): no version.
    if (!p || p.program.builder) return;
    const setup = await currentSetup(userId, p);
    if (!setup) return;
    const choice = (await loadProgramChoices(userId, { fresh: false })).find((c) => c.key === p.program.key);
    if (!choice || !setupDiffers(setup, choice)) return;
    const extras = await currentExtras(userId);
    const data = { setup: { setup, extras } as never, savedOn: toDateColumn(todayISO()) };
    await prisma.programVersion.upsert({
      where: { userId_programKey: { userId, programKey: p.program.key } },
      create: { userId, programKey: p.program.key, ...data },
      update: data,
    });
  } catch {
    // Best effort: ending a program never fails over this.
  }
}

/** The person's own versions, by program, made fit to start from today. */
export async function versionsFor(userId: string, choices?: ProgramChoice[]): Promise<Record<string, ProgramVersion>> {
  const rows = (await prisma.programVersion.findMany({
    where: { userId },
    select: { programKey: true, setup: true, savedOn: true },
  })) as { programKey: string; setup: unknown; savedOn: Date }[];
  if (rows.length === 0) return {};
  const list = choices ?? (await loadProgramChoices(userId));
  const pool = (await prisma.poolExercise.findMany({ where: { isActive: true }, select: { id: true } })) as { id: string }[];
  const poolIds = new Set(pool.map((m) => m.id));
  const out: Record<string, ProgramVersion> = {};
  for (const r of rows) {
    const choice = list.find((c) => c.key === r.programKey);
    const saved = r.setup as { setup?: CurrentSetup; extras?: CurrentExtras } | null;
    if (!choice || !saved?.setup || !saved.extras) continue;
    const v = cleanVersion({ savedOn: fromDateColumn(r.savedOn), setup: saved.setup, extras: saved.extras }, choice, poolIds);
    if (v) out[r.programKey] = v;
  }
  return out;
}

/** Forget the person's version of a program. */
export async function forgetVersion(userId: string, programKey: string): Promise<void> {
  await prisma.programVersion.deleteMany({ where: { userId, programKey } });
}

// --- start, end, next block -------------------------------------------------------

type PlanSnapshot = {
  rotationActive: boolean;
  workouts: {
    dayOfWeek: number;
    name: string;
    category: string | null;
    muscleGroup: string | null;
    isRest: boolean;
    hiitWorkoutId: string | null;
    sortOrder: number;
    warmup?: string | null;
    /** A Core, Arms or Isometric rotation (v0.732); those rows stay in place. */
    core?: unknown;
    exercises: {
      poolExerciseId: string;
      tracked: boolean;
      metric: string | null;
      sortOrder: number;
      scheme: string | null;
      programRole: string | null;
    }[];
  }[];
};

async function snapshotPlan(userId: string): Promise<PlanSnapshot> {
  const [rows, rotation] = (await Promise.all([
    prisma.plannedWorkout.findMany({
      where: { userId },
      orderBy: [{ dayOfWeek: "asc" }, { sortOrder: "asc" }],
      select: {
        dayOfWeek: true,
        name: true,
        category: true,
        muscleGroup: true,
        isRest: true,
        hiitWorkoutId: true,
        sortOrder: true,
        warmup: true,
        core: true,
        exercises: {
          orderBy: { sortOrder: "asc" },
          select: { poolExerciseId: true, tracked: true, metric: true, sortOrder: true, scheme: true, programRole: true },
        },
      },
    }),
    prisma.workoutRotation.findUnique({ where: { userId }, select: { isActive: true } }),
  ])) as [PlanSnapshot["workouts"], { isActive: boolean } | null];
  return { rotationActive: !!rotation?.isActive, workouts: rows };
}


/**
 * Core, Arms and Isometric days (v0.732): they stay where they are when a
 * program starts or ends, rotation and monthly test included, rather than
 * being cleared with the rest of the plan. Returns their ids, and a test for
 * a saved plan's row that stood for one of them (older saves didn't keep the
 * rotation, so a row on the same day and group is taken as that day).
 */
async function keptRotations(userId: string): Promise<{ ids: string[]; covers: (w: PlanSnapshot["workouts"][number]) => boolean }> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId },
    select: { id: true, dayOfWeek: true, muscleGroup: true, category: true, core: true },
  })) as { id: string; dayOfWeek: number; muscleGroup: string | null; category: string | null; core: unknown }[];
  const kept = rows.filter((r) => r.core != null);
  return {
    ids: kept.map((r) => r.id),
    covers: (w) =>
      w.core != null ||
      kept.some((r) => r.dayOfWeek === w.dayOfWeek && r.muscleGroup === w.muscleGroup && r.category === w.category),
  };
}

async function writePlan(userId: string, snap: PlanSnapshot["workouts"]): Promise<void> {
  for (const w of snap) {
    await prisma.plannedWorkout.create({
      data: {
        userId,
        dayOfWeek: w.dayOfWeek,
        name: w.name,
        category: w.category as never,
        muscleGroup: w.muscleGroup as never,
        isRest: w.isRest,
        hiitWorkoutId: w.hiitWorkoutId,
        sortOrder: w.sortOrder,
        warmup: w.warmup ?? null,
        exercises: {
          create: w.exercises.map((e) => ({
            poolExerciseId: e.poolExerciseId,
            tracked: e.tracked,
            metric: e.metric as never,
            sortOrder: e.sortOrder,
            scheme: e.scheme,
            programRole: e.programRole,
          })),
        },
      },
    });
  }
}

export type StartProgramInput = {
  key: string;
  /** Weekday for each program day, in day order. */
  days: number[];
  /** Chosen movement per slot, keyed "<day index>:<role key>"; null leaves it out. */
  picks: Record<string, string | null>;
  /** A recent top weight per main-lift movement; its training max is 90%. */
  tops: Record<string, number>;
  /** Training maxes as set on the setup (v0.620); win over `tops`. */
  maxes?: Record<string, number>;
  /** Starting weights as set on the setup's Weights step (v0.866), by pool
   *  id. Unset or missing ones are worked out (previewProgramStart). */
  startWeights?: Record<string, number>;
  /** A companion lift's sets in place of the program's, "<day>:<slot>" → scheme. */
  schemes?: Record<string, string>;
  /** Companion lifts added on a program day (by index). */
  added?: { day: number; poolExerciseId: string; scheme: string | null }[];
  /** Extras (v0.620). Unset: none, as before. A day the old plan had cardio
   *  or conditioning on keeps what it had; a new day gets "any cardio" or
   *  conditioning picked on the day. */
  warmup?: boolean;
  /** The warm-up's routine (v0.622): "lib:<key>", a routine id, or "" for a
   *  plain check. Unset keeps the old plan's warm-up as it was. */
  warmupRoutine?: string | null;
  /** Weekdays (0 = Sunday) whose warm-up is "match" instead (0.909.0). */
  warmupMatchDays?: number[];
  cardioDays?: number[];
  conditioningDays?: number[];
  /** The builder's Core day (v0.732): the Core day moves to this weekday,
   *  rotation and test as they are, or one is made there. */
  coreDay?: number | null;
  /** The days the program doesn't use (v0.748), by weekday: "rest", "skip",
   *  "core", "arms", "iso", "mobility", "stretching", "cardio",
   *  "conditioning", "strength:<GROUP>" or "custom" (as it is). A day whose
   *  choice matches what it holds now keeps it as it is (rotation and all);
   *  a changed day gets the new kind fresh. Unset: as before (older apps). */
  other?: Record<string, string>;
  /** Finishers after the lifts (v0.754), by program weekday: "none", or
   *  "core" / "iso" (Holds) / "carry" with the window's picks
   *  ("carry@id,id", "core@id|test"). A day whose finisher is unchanged keeps
   *  it, rotation and all. Unset: as before. */
  finishers?: Record<string, string>;
  /** Another program alongside the running one (v0.749): only its own days,
   *  lifts and maxes; the plan's other days, warm-up, cardio and
   *  conditioning stay with the first program. */
  add?: boolean;
  /** Which running program this changes or replaces (v0.749); the first one
   *  when unset. */
  programId?: string;
  /** The next cycle of the running program, with changes (v0.626): the program
   *  carries on (same start, the next block, these maxes) and plan entries the
   *  setup doesn't cover — a workout on another day, stretching, a sport — stay. */
  next?: boolean;
  /** v0.875: don't start it; plan it to start when the running program's
   *  cycle ends (`programId`, else the first). */
  plan?: boolean;
};

/**
 * Start a program: it writes the person's weekly plan (an ordinary plan they
 * can edit) and keeps the old plan to go back to. A rotation is switched off,
 * not deleted. Any program already running ends first.
 */
export async function startProgram(userId: string, input: StartProgramInput): Promise<"ok" | "bad_request"> {
  const program = programByKey(input.key);
  if (!program) return "bad_request";
  if (input.plan) {
    const { plan: _plan, ...rest } = input;
    void _plan;
    return (await planNext(userId, input.programId ?? null, { kind: "switch", input: rest })) ? "ok" : "bad_request";
  }
  if (input.days.length !== program.days.length) return "bad_request";
  // Two program days may share a weekday (v0.620).
  const okDay = (d: number) => Number.isInteger(d) && d >= 0 && d <= 6;
  if (!input.days.every(okDay)) return "bad_request";
  // The Max test week (v0.869): a lift left out sits the week out, its day
  // with it (no companions); that day shares a tested day's weekday, so it
  // holds nothing of its own.
  if (program.maxTest) {
    const tested = (i: number) => program.days[i].roles.some((r) => r.main && input.picks[`${i}:${r.key}`]);
    const live = program.days.map((_, i) => i).filter(tested);
    if (live.length === 0) return "bad_request";
    input.days = input.days.map((d, i) => (tested(i) ? d : input.days[live[0]]));
    program.days.forEach((d, i) => {
      if (tested(i)) return;
      for (const r of d.roles) input.picks[`${i}:${r.key}`] = null;
    });
    input.added = (input.added ?? []).filter((a) => tested(a.day));
  }
  const added = (input.added ?? []).filter(
    (a) => Number.isInteger(a.day) && a.day >= 0 && a.day < program.days.length && typeof a.poolExerciseId === "string" && a.poolExerciseId,
  );
  // Library movements chosen in the setup ("lib:<key>") join the household's
  // pool first, then stand in for their ids (v0.624).
  const libKeys = [
    ...new Set(
      [...Object.values(input.picks), ...added.map((a) => a.poolExerciseId)]
        .filter((v): v is string => !!v && v.startsWith("lib:"))
        .map((v) => v.slice(4)),
    ),
  ];
  if (libKeys.length) {
    await applyLibrary(libKeys);
    const rows = (await prisma.poolExercise.findMany({
      where: { libraryKey: { in: libKeys }, ownerId: null },
      select: { id: true, libraryKey: true },
    })) as { id: string; libraryKey: string | null }[];
    const byKey = new Map(rows.map((r) => [`lib:${r.libraryKey}`, r.id]));
    for (const k of Object.keys(input.picks)) {
      const v = input.picks[k];
      if (v && v.startsWith("lib:")) input.picks[k] = byKey.get(v) ?? null;
    }
    for (const a of added) if (a.poolExerciseId.startsWith("lib:")) a.poolExerciseId = byKey.get(a.poolExerciseId) ?? "";
  }
  const pickIds = [
    ...new Set([...Object.values(input.picks).filter((v): v is string => !!v), ...added.map((a) => a.poolExerciseId).filter(Boolean)]),
  ];
  const pool = pickIds.length
    ? ((await prisma.poolExercise.findMany({
        where: { id: { in: pickIds } },
        select: { id: true, name: true, metric: true, muscleGroup: true, category: true },
      })) as { id: string; name: string; metric: string | null; muscleGroup: string | null; category: string }[])
    : [];
  const known = new Set(pool.map((p) => p.id));
  // An added lift files under its own group (a movement outside Weights under Full body).
  const groupOf = new Map(pool.map((p) => [p.id, p.category === "WEIGHTS" && p.muscleGroup ? p.muscleGroup : "FULL_BODY"]));
  // A timed movement (a plank) keeps logging by time, with no set structure.
  const timed = new Set(pool.filter((p) => p.metric === "DURATION").map((p) => p.id));
  // A bodyweight movement (push-ups, pull-ups kept under HIIT) logs reps, not a
  // weight (v0.629); a weighted version is its own movement.
  const repsOnly = new Set(
    pool.filter((p) => p.metric === "REPS" || (p.category !== "WEIGHTS" && p.metric !== "DURATION")).map((p) => p.id),
  );

  const prev = await snapshotPlan(userId);
  // The running program again (the next cycle with changes, or set up again
  // from Change program): it carries on — same start, same weeks — rather
  // than starting over at week 1 (v0.627).
  // Two programs can run at once (v0.749): this one carries on when it's
  // running already (same key), or replaces the one named (else the first),
  // or runs alongside (`add`).
  const actives = await loadActivePrograms(userId);
  const first = actives[0] ?? null;
  const running =
    actives.find((a) => a.program.key === program.key && (!input.programId || a.id === input.programId)) ?? null;
  const next = !!running;
  // A new program's starting numbers (v0.866): training maxes carried or from
  // real sets, and each rep-scheme lift's first weight; what the setup set wins.
  const startNums = next
    ? null
    : await previewProgramStart(userId, {
        key: input.key,
        days: input.days,
        picks: input.picks,
        added,
        schemes: input.schemes,
        maxes: input.maxes,
        startWeights: input.startWeights,
      }).then((d) => (d ? startNumbers(d) : null));
  const replacing = !next && !input.add ? ((input.programId ? actives.find((a) => a.id === input.programId) : first) ?? null) : null;
  const ownId = running?.id ?? replacing?.id ?? null;
  // Alongside another: only this program's own days change.
  const alongside = !!first && (input.add ? !next : ownId !== first.id);
  const otherPrograms = actives.filter((a) => a.id !== ownId).map((a) => a.id);
  // The plan being replaced goes to My plans (unless it's empty or already there).
  if (!alongside) {
    await savePlan(userId, `${shortDate(todayISO())} · before ${next ? "changes" : program.name}`, { auto: true }).catch(
      () => null,
    );
  }
  const prevActive = replacing ? { id: replacing.id, previousPlan: null as unknown } : null;
  if (prevActive) {
    const row = (await prisma.personProgram.findUnique({ where: { id: prevActive.id }, select: { previousPlan: true } })) as {
      previousPlan: unknown;
    } | null;
    prevActive.previousPlan = row?.previousPlan ?? null;
  }
  const today = todayISO();
  if (prevActive) {
    if (replacing && replacing.id === first?.id) await snapshotVersion(userId);
    await prisma.personProgram.update({
      where: { id: prevActive.id },
      data: { status: "ENDED", endedOn: toDateColumn(today) },
    });
  }
  if (alongside) {
    // The plan-wide steps belong to the first program.
    input.warmup = false;
    input.cardioDays = [];
    input.conditioningDays = [];
    input.other = undefined;
    input.coreDay = null;
  }

  const rotations = await keptRotations(userId);
  // The other days (v0.748): a day that stays the same keeps what it holds;
  // a changed one is made fresh below. A new program's rotations go unless a
  // day keeps them.
  const otherIn = cleanOther(input.other, input.days);
  const finIn = cleanFinishers(input.finishers, input.days);
  let keepIds = rotations.ids;
  const changedOther: [number, string][] = [];
  const finishersToMake: [number, string][] = [];
  if (otherIn) {
    const every = (await prisma.plannedWorkout.findMany({
      where: { userId },
      select: { id: true, name: true, dayOfWeek: true, category: true, muscleGroup: true, isRest: true, hiitWorkoutId: true, core: true, programId: true },
    })) as { id: string; name: string; dayOfWeek: number; category: string | null; muscleGroup: string | null; isRest: boolean; hiitWorkoutId: string | null; core: unknown; programId: string | null }[];
    // The program being replaced (v0.846): its own entries never count as a
    // day's other part, so a day it leaves is kept as the rest of the plan has it.
    const all = replacing ? every.filter((r) => r.programId !== replacing.id) : every;
    const onProgram = new Set(input.days);
    keepIds = [];
    for (let d = 0; d < 7; d++) {
      const rows = all.filter((r) => r.dayOfWeek === d);
      if (onProgram.has(d)) {
        if (finIn) {
          // Finishers (v0.754): one unchanged stays; any other is made fresh.
          const want = finIn.get(d) ?? "none";
          const have = rows.filter((r) => r.core != null);
          if (want !== "none" && have.length === 1 && sameFinisher(want, have[0].core)) keepIds.push(have[0].id);
          else if (want !== "none") finishersToMake.push([d, want]);
        } else if (next) {
          // The same program again: its days keep their rotations.
          keepIds.push(...rows.filter((r) => r.core != null).map((r) => r.id));
        }
        continue;
      }
      const want = otherIn.get(d) ?? "skip";
      if (want === "custom" || want === otherKindOf(rows)) keepIds.push(...rows.filter((r) => !setupRow(r)).map((r) => r.id));
      else changedOther.push([d, want]);
    }
  }
  if (alongside) {
    // Only this program's own entries go (none when it's new).
    if (ownId) await prisma.plannedWorkout.deleteMany({ where: { userId, programId: ownId } });
  } else {
    // Another running program's entries always stay.
    const theirs = otherPrograms.length
      ? ((await prisma.plannedWorkout.findMany({ where: { userId, programId: { in: otherPrograms } }, select: { id: true } })) as {
          id: string;
        }[])
      : [];
    // Goalie splits (v0.843) and General stretching (v0.844) are their own
    // parts of the plan: they outlive a lifting change.
    const splits = ((await prisma.plannedWorkout.findMany({ where: { userId }, select: { id: true, core: true } })) as {
      id: string;
      core: unknown;
    }[]).filter((r) => splitsRow(r) || stretchRow(r));
    await prisma.plannedWorkout.deleteMany({
      where: { userId, id: { notIn: [...keepIds, ...theirs.map((t) => t.id), ...splits.map((t) => t.id)] } },
    });
  }
  if (prev.rotationActive && !alongside) {
    await prisma.workoutRotation.updateMany({ where: { userId }, data: { isActive: false } });
  }
  if (typeof input.coreDay === "number" && okDay(input.coreDay)) await placeCoreDay(userId, input.coreDay);

  const units = await loadWeightUnits();
  const maxes: Record<string, number> = {};
  const mainIds = new Set<string>();
  const order = new Map<number, number>();
  const nextOrder = (dow: number) => {
    const n = order.get(dow) ?? 0;
    order.set(dow, n + 1);
    return n;
  };
  // This program's own entries, tagged with it below (v0.749).
  const ownRows: string[] = [];
  // Warm-up on each workout day (v0.748: the other days with work too).
  const warmOther = otherIn
    ? [...otherIn.entries()]
        .filter(([, v]) => itemKinds(v).some((k) => k === "core" || k === "arms" || k === "iso" || k === "custom" || k.startsWith("strength:")))
        .map(([d]) => d)
    : [];
  const programDays = [...new Set([...input.days, ...warmOther])].sort();

  // Warm-up first on each program day: the old plan's own, else an empty one.
  if (input.warmup) {
    const own = prev.workouts.find((w) => w.category === "WARMUP");
    const routine =
      input.warmupRoutine === undefined
        ? undefined
        : input.warmupRoutine === "match" || (input.warmupRoutine && (await routineFor(userId, input.warmupRoutine)))
          ? input.warmupRoutine
          : null;
    // Days picked to match their workout instead (0.909.0).
    const matchDays = new Set(input.warmupMatchDays ?? []);
    for (const dow of programDays) {
      const r = matchDays.has(dow) ? "match" : routine;
      if (own) {
        await writePlan(userId, [
          { ...own, dayOfWeek: dow, sortOrder: nextOrder(dow), ...(r !== undefined ? { warmup: r } : {}) },
        ]);
      } else {
        await prisma.plannedWorkout.create({
          data: { userId, dayOfWeek: dow, name: "Warm-up", category: "WARMUP", sortOrder: nextOrder(dow), warmup: r ?? null },
        });
      }
    }
  }

  // Cardio: a day the old plan had cardio on keeps it; a program's rowing day
  // gets "Rowing · <program>", so the Cardio card says it's the program's.
  const rowDays = new Set(program.days.flatMap((d, i) => (d.row ? [input.days[i]] : [])));
  const otherOf = (k: string) => (otherIn ? [...otherIn.entries()].filter(([, v]) => hasItemKind(v, k)).map(([d]) => d) : []);
  const cardioDays = [...new Set([...(input.cardioDays ?? []).filter(okDay), ...otherOf("cardio")])].sort();
  for (const dow of cardioDays) {
    if (rowDays.has(dow)) {
      await prisma.plannedWorkout.create({
        data: { userId, dayOfWeek: dow, name: `Rowing · ${program.name}`, category: "ROWING", sortOrder: nextOrder(dow) },
      });
      continue;
    }
    // The same program's next cycle keeps a day's cardio as it was; a new
    // program puts in plain Cardio (0.911.0): nothing from the old plan comes
    // along that the setup didn't show.
    const had = next ? prev.workouts.filter((w) => w.dayOfWeek === dow && !w.isRest && w.category && CARDIO_CATS.has(w.category)) : [];
    if (had.length) await writePlan(userId, had.map((w) => ({ ...w, sortOrder: nextOrder(dow) })));
    else await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Cardio", category: "CARDIO", sortOrder: nextOrder(dow) } });
  }
  // Older clients send no extras: the program's rowing as before.
  if (input.cardioDays == null && !alongside) {
    for (const dow of rowDays) {
      await prisma.plannedWorkout.create({
        data: { userId, dayOfWeek: dow, name: `Rowing · ${program.name}`, category: "ROWING", sortOrder: nextOrder(dow) },
      });
    }
  }

  type Pick = { poolExerciseId: string; scheme: string | null; programRole: string | null; group: MuscleGroup };
  const suppScheme = supplementalScheme(program);
  const suppPairs: { id: string; of: string; unit: string }[] = [];
  /** The 5 × 10 lifts and their training maxes (0.915.0): as set on the
   *  setup, else what this program had for it, else 85% of the main lift's. */
  const suppMap = (had: Supplemental): Supplemental =>
    Object.fromEntries(
      suppPairs
        .filter((x) => maxes[x.of] != null || had[x.id] != null || (input.maxes?.[x.id] ?? 0) > 0)
        .map((x) => {
          const set = input.maxes?.[x.id];
          const tm =
            typeof set === "number" && set > 0
              ? set
              : had[x.id]?.tm ?? startNums?.maxes[x.id] ?? roundLoad((maxes[x.of] ?? 0) * SUPP_OF_MAIN, x.unit);
          return [x.id, { of: x.of, tm }];
        })
        .filter(([, v]) => (v as { tm: number }).tm > 0),
    );
  const picksFor = (i: number): Pick[] => {
    const day = program.days[i];
    const picks: Pick[] = [];
    for (const r of day.roles) {
      const id = input.picks[`${i}:${r.key}`];
      if (!id || !known.has(id) || picks.some((e) => e.poolExerciseId === id)) continue;
      const own = !r.main ? input.schemes?.[`${i}:${r.key}`] : undefined;
      // A slot that offers its own list (Odd squad): the choice's own sets
      // (a carry, a hold, clubs), else the slot's.
      const name = pool.find((p) => p.id === id)?.name ?? "";
      const offered = r.offer?.find((x) => nameKey(x.name) === nameKey(name))?.scheme;
      const scheme = own !== undefined ? cleanPlanScheme(own, today) : schemeKey(offered ?? r.scheme);
      // Filed under the movement's own group when it has one (a good morning
      // under Legs), else the slot's (pull-ups kept under HIIT go to Back).
      const ownGroup = groupOf.get(id);
      const group = (ownGroup && ownGroup !== "FULL_BODY" ? ownGroup : r.muscleGroup) as MuscleGroup;
      picks.push({ poolExerciseId: id, scheme: r.main ? schemeKey(r.scheme) : scheme?.startsWith("wave") ? null : scheme, programRole: r.key, group });
      // BBB's 5 × 10 with another lift (0.915.0): right after the main lift,
      // in its group, with its own training max.
      const suppId = r.main && suppScheme ? input.picks[`${i}:${suppRole(r.key)}`] : null;
      if (suppId && suppId !== id && known.has(suppId) && !picks.some((e) => e.poolExerciseId === suppId)) {
        picks.push({ poolExerciseId: suppId, scheme: schemeKey(suppScheme!), programRole: suppRole(r.key), group });
        if (!suppPairs.some((x) => x.id === suppId)) suppPairs.push({ id: suppId, of: id, unit: units[r.muscleGroup] ?? "lb" });
      }
      const top = input.tops[id];
      const tm = input.maxes?.[id];
      const unit = units[r.muscleGroup] ?? "lb";
      if (r.main) mainIds.add(id);
      if (r.main && typeof tm === "number" && tm > 0) maxes[id] = tm;
      else if (r.main && startNums?.maxes[id]) maxes[id] = startNums.maxes[id];
      else if (r.main && typeof top === "number" && top > 0 && maxes[id] == null) maxes[id] = trainingMaxFrom(top, unit);
    }
    for (const a of added.filter((x) => x.day === i)) {
      if (!known.has(a.poolExerciseId) || picks.some((e) => e.poolExerciseId === a.poolExerciseId)) continue;
      const scheme = cleanPlanScheme(a.scheme ?? "", today);
      picks.push({
        poolExerciseId: a.poolExerciseId,
        scheme: scheme?.startsWith("wave") ? null : scheme,
        programRole: null,
        group: (groupOf.get(a.poolExerciseId) ?? "FULL_BODY") as MuscleGroup,
      });
    }
    return picks;
  };
  const weekRows = async (dow: number, picks: Pick[], parity: number | null, letter = "") => {
    // One planned workout per muscle group, in the order the day lists them.
    const groups: MuscleGroup[] = [];
    for (const p of picks) if (!groups.includes(p.group)) groups.push(p.group);
    for (const g of groups) {
      const exercises = picks.filter((p) => p.group === g);
      const made = await prisma.plannedWorkout.create({
        data: {
          userId,
          dayOfWeek: dow,
          name: `${MUSCLE_GROUP_LABEL[g] ?? "Strength"}${letter ? ` \u00b7 ${letter}` : ""}`,
          category: "WEIGHTS",
          muscleGroup: g,
          sortOrder: nextOrder(dow),
          ...(parity != null ? { weekParity: parity } : {}),
          exercises: {
            create: exercises.map((e, k) => ({
              poolExerciseId: e.poolExerciseId,
              tracked: true,
              metric: timed.has(e.poolExerciseId) ? "DURATION" : repsOnly.has(e.poolExerciseId) ? "REPS" : "WEIGHT",
              sortOrder: k,
              // A timed movement logs by time; a program's timed hold keeps its sets.
              scheme: timed.has(e.poolExerciseId) && !e.scheme?.startsWith("hold:") ? null : e.scheme,
              programRole: e.programRole,
            })),
          },
        },
      });
      ownRows.push(made.id);
    }
  };
  // Alternating programs (v0.898): slots are A, B, A this week and flip next
  // week, so each weekday also holds the other workout, for the other weeks.
  // A muscle group done the same in both (the squat) is one entry every week.
  const thisWeek = weekParity(today);
  for (let i = 0; i < program.days.length; i++) {
    const dow = input.days[i];
    // USMC HITT (v0.902): the day is that week's session card.
    if (program.hitt) {
      const made = await prisma.plannedWorkout.create({
        data: { userId, dayOfWeek: dow, name: `HITT \u00b7 ${program.days[i].name}`, category: "HIIT", sortOrder: nextOrder(dow), core: { hitt: HITT_WEEK[i] } },
      });
      ownRows.push(made.id);
      continue;
    }
    const picks = picksFor(i);
    if (!program.alternate) {
      await weekRows(dow, picks, null);
      continue;
    }
    const other = picksFor(alternateDay(i));
    const sig = (ps: Pick[]) => ps.map((p) => `${p.poolExerciseId}|${p.scheme ?? ""}`).join(",");
    const shared: Pick[] = [];
    const mine: Pick[] = [];
    for (const p of picks) {
      const same = sig(picks.filter((x) => x.group === p.group)) === sig(other.filter((x) => x.group === p.group));
      (same ? shared : mine).push(p);
    }
    const theirs = other.filter((p) => !shared.some((x) => x.group === p.group));
    await weekRows(dow, shared, null);
    // "Chest · A": the plan shows both, each week shows its own.
    const letterOf = (d: number) => program.days[d].name.split(" ").pop() ?? "";
    await weekRows(dow, mine, thisWeek, letterOf(i));
    await weekRows(dow, theirs, 1 - thisWeek, letterOf(alternateDay(i)));
  }

  // Conditioning last: a day that had some keeps it; a new day picks on the day.
  for (const dow of [...new Set([...(input.conditioningDays ?? []).filter(okDay), ...otherOf("conditioning")])].sort()) {
    const had = next ? prev.workouts.filter((w) => w.dayOfWeek === dow && !w.isRest && isConditioning(w)) : [];
    if (had.length) await writePlan(userId, had.map((w) => ({ ...w, sortOrder: nextOrder(dow) })));
    else await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Conditioning", category: "HIIT", sortOrder: nextOrder(dow) } });
  }

  // The other days that changed (v0.748), made fresh.
  // A day can hold several (0.905): each made in turn, in the order picked.
  for (const [dow, raw] of changedOther) for (const item of otherItems(raw)) await makeOtherDay(userId, dow, item, nextOrder(dow));

  // Finishers after the lifts (v0.754): a Core, Holds or Carries rotation at
  // the end of the lift day, the program's own.
  for (const [dow, raw] of finishersToMake) {
    const { kind, ids, test } = splitOther(raw);
    const rk = rotationKindOf(kind);
    const lib = rotationLibrary(rk)[0]?.id;
    const t = test ?? hasRotationTest(rk);
    const made = ids.length ? await setCoreDay(userId, { day: dow, rotation: ids, test: t, kind: rk }) : null;
    const r = made?.ok ? made : lib ? await setCoreDay(userId, { day: dow, rotation: [lib], test: t, kind: rk }) : null;
    if (r?.ok) ownRows.push(r.id);
  }

  // The next cycle with changes: what the setup doesn't cover comes back as it
  // was (a workout on another day, a stretch, a sport, a rest day), then the
  // program carries on into its next block with the maxes as set. With other
  // days (v0.748) those stayed in place instead.
  if (next && running) {
    const programDays = new Set(input.days);
    const kept = prev.workouts.filter((w) => {
      // Core days never left (v0.732).
      if (rotations.covers(w)) return false;
      // The setup set these: a warm-up on each program day, cardio and conditioning days.
      if (w.category === "WARMUP" && programDays.has(w.dayOfWeek)) return false;
      if ((w.category && CARDIO_CATS.has(w.category)) || isConditioning(w)) return false;
      if (w.exercises.some((e) => e.programRole)) return false;
      // Weights on a program day came back through the setup as added lifts.
      if (programDays.has(w.dayOfWeek) && (w.category === "WEIGHTS" || w.category == null) && !w.isRest) return false;
      if (w.isRest && programDays.has(w.dayOfWeek)) return false;
      return true;
    });
    if (!otherIn && !alongside && otherPrograms.length === 0) {
      await writePlan(userId, kept.map((w) => ({ ...w, sortOrder: nextOrder(w.dayOfWeek) })));
    }
    // The next cycle moves on a block; set up again mid-cycle keeps the week.
    const done = input.next ? blocksDone(running.program, running.blockStartedOn, today, running.holds) : 0;
    const blockStart = done >= 1 ? blockStartAfter(running.program, running.blockStartedOn, done, running.holds) : running.blockStartedOn;
    // A new cycle (v0.748): its number and what each lift went up by.
    const newMaxes: Record<string, number> = {
      ...Object.fromEntries(Object.entries(running.trainingMaxes).filter(([id]) => mainIds.has(id))),
      ...maxes,
    };
    const cycleData =
      done >= 1
        ? {
            cycle: running.cycle + 1,
            seventhWeek: nextSeventh(running),
            lastRaises: Object.fromEntries(
              Object.entries(newMaxes)
                .map(([id, w]) => [id, Math.round((w - (running.trainingMaxes[id] ?? w)) * 100) / 100] as const)
                .filter(([, by]) => by > 0),
            ),
          }
        : {};
    await prisma.personProgram.update({
      where: { id: running.id },
      data: {
        ...cycleData,
        days: input.days.join(","),
        // A main lift left blank keeps the training max it had.
        trainingMaxes: {
          ...Object.fromEntries(Object.entries(running.trainingMaxes).filter(([id]) => mainIds.has(id))),
          ...maxes,
        },
        // A new cycle moves the 5 × 10 lifts with their main lifts (0.915.0).
        // One set on the setup stays as set.
        supplemental: (() => {
          const m = suppMap(running.supplemental);
          if (done < 1) return m;
          const moved = movedSupplemental(m, running.trainingMaxes, newMaxes);
          return Object.fromEntries(Object.entries(m).map(([id, x]) => [id, (input.maxes?.[id] ?? 0) > 0 ? x : moved[id]]));
        })() as never,
        blockStartedOn: toDateColumn(blockStart),
      },
    });
    await prisma.plannedWorkout.updateMany({ where: { id: { in: ownRows } }, data: { programId: running.id } });
    await generateWorkoutTasks();
    return "ok";
  }

  // The block starts on the Sunday of this week, so weeks turn over with the
  // calendar week.
  const start = startOfWeek(today);
  const madeProgram = await prisma.personProgram.create({
    data: {
      userId,
      programKey: program.key,
      status: "ACTIVE",
      startedOn: toDateColumn(today),
      blockStartedOn: toDateColumn(start),
      days: input.days.join(","),
      trainingMaxes: maxes,
      supplemental: suppMap({}) as never,
      startWeights: startNums?.startWeights ?? {},
      // Kept for fresh companion picks when it's run again (v0.868).
      picks: input.picks as never,
      // Starting over from one program to another keeps the plan from before
      // the first, so "go back" means the person's own plan.
      previousPlan: (prevActive?.previousPlan as object | null) ?? (prev as unknown as object),
    },
    select: { id: true },
  });
  await prisma.plannedWorkout.updateMany({ where: { id: { in: ownRows } }, data: { programId: madeProgram.id } });
  await generateWorkoutTasks();
  return "ok";
}

/** Put the Core day on `dow` (v0.732): the one there is moves, rotation and
 *  monthly test as they are; with none, one is made with the first core workout. */
/** What each weekday holds now, as an Other days choice (v0.748), Sunday
 *  first: the setup starts from these for the same program, and from the
 *  rest days alone for a new one. */
export async function currentOtherDays(userId: string, opts: { withoutPrograms?: boolean } = {}): Promise<string[]> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId },
    select: { name: true, dayOfWeek: true, category: true, muscleGroup: true, isRest: true, hiitWorkoutId: true, core: true, programId: true },
  })) as { name: string; dayOfWeek: number; category: string | null; muscleGroup: string | null; isRest: boolean; hiitWorkoutId: string | null; core: unknown; programId: string | null }[];
  // A new program (v0.846) keeps the plan's other parts: each day as it is
  // without any program's own entries.
  const all = opts.withoutPrograms ? rows.filter((r) => !r.programId) : rows;
  return Array.from({ length: 7 }, (_, d) => otherKindOf(all.filter((r) => r.dayOfWeek === d)));
}

/** The setup's finishers (v0.754), by program weekday; null when none were sent. */
function cleanFinishers(raw: unknown, programDays: readonly number[]): Map<number, string> | null {
  if (!raw || typeof raw !== "object") return null;
  const out = new Map<number, string>();
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const d = Number(k);
    if (typeof v !== "string" || !Number.isInteger(d) || !programDays.includes(d)) continue;
    const { kind, ids, test } = splitOther(v);
    if (kind === "none") out.set(d, "none");
    else if (kind === "core" || kind === "iso" || kind === "carry") out.set(d, joinOther(kind, ids, test));
  }
  return out;
}

/** A finisher choice that matches the rotation a day has now. */
function sameFinisher(want: string, core: unknown): boolean {
  const { kind, ids, test } = splitOther(want);
  const day = core as { kind?: string; rotation?: string[]; test?: boolean } | null;
  if (!day || rotationKindOf(day.kind) !== rotationKindOf(kind)) return false;
  if (ids.length === 0) return true;
  return ids.join(",") === (day.rotation ?? []).join(",") && (test == null || test === !!day.test);
}

/** The finishers a program's days have now (v0.754), by weekday: what the
 *  setup's Finishers step starts from. */
function finishersOf(rows: readonly { dayOfWeek: number; core: unknown }[], programDays: readonly number[]): Record<number, string> {
  const out: Record<number, string> = {};
  for (const d of programDays) {
    const day = rows.find((r) => r.dayOfWeek === d && r.core != null)?.core as { kind?: string; rotation?: string[]; test?: boolean } | undefined;
    if (!day) continue;
    const k = rotationKindOf(day.kind);
    if (k !== "core" && k !== "iso" && k !== "carry") continue;
    out[d] = joinOther(k, day.rotation ?? [], hasRotationTest(k) ? !!day.test : null);
  }
  return out;
}

/** The setup's other-day choices, by weekday, for days the program doesn't
 *  use; null when the setup sent none (an older app). */
function cleanOther(raw: unknown, programDays: readonly number[]): Map<number, string> | null {
  if (!raw || typeof raw !== "object") return null;
  const out = new Map<number, string>();
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const d = Number(k);
    const kind = cleanOtherKind(v);
    if (Number.isInteger(d) && d >= 0 && d <= 6 && !programDays.includes(d) && kind) out.set(d, kind);
  }
  return out;
}

/** A fresh other day (v0.748): Rest, a Core / Arms / Isometric rotation from
 *  the library, a Mobility or Stretching routine, or a muscle group's day.
 *  Cardio and conditioning come from their own steps. */
async function makeOtherDay(userId: string, dow: number, raw: string, sortOrder: number): Promise<void> {
  // What the kind's window picked (v0.753), else the library's first.
  const { kind, ids, test } = splitOther(raw);
  if (kind === "rest") {
    await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Rest", isRest: true, sortOrder } });
  } else if (kind === "core" || kind === "arms" || kind === "iso") {
    const picked = ids.length ? await setCoreDay(userId, { day: dow, rotation: ids, test: test ?? kind !== "arms", kind }) : null;
    if (!picked?.ok) await setCoreDay(userId, { day: dow, rotation: [rotationLibrary(kind)[0].id], test: test ?? kind !== "arms", kind });
  } else if (kind === "endurance") {
    // Endurance (v0.754): Long steady or Intervals as a named cardio entry,
    // or circuits to rotate through.
    const pick = enduranceOf(ids);
    if (pick.mode === "circuit") {
      const r = await setCoreDay(userId, { day: dow, rotation: pick.ids, test: false, kind: "endurance" });
      if (!r.ok) await setCoreDay(userId, { day: dow, rotation: [rotationLibrary("endurance")[0].id], test: false, kind: "endurance" });
    } else {
      const category = ENDURANCE_CARDIO.find((c) => c.key === pick.cardio)?.category ?? "CARDIO";
      await prisma.plannedWorkout.create({
        data: { userId, dayOfWeek: dow, name: enduranceName(pick), category: category as never, sortOrder },
      });
    }
  } else if (kind === "mobility" || kind === "stretching") {
    // Mobility rotates (0.905): the routines picked, in order, one a week.
    const known = new Set((await routinesFor(userId, kind)).map((r) => r.id));
    const mine = ids.filter((id) => known.has(id));
    const list = kind === "mobility" ? mine.slice(0, 12) : mine.slice(0, 1);
    const routine = list[0] ?? libraryRoutinesOf(kind)[0]?.id ?? null;
    await prisma.plannedWorkout.create({
      data: {
        userId,
        dayOfWeek: dow,
        name: kind === "mobility" ? "Mobility" : "Stretching",
        category: (kind === "mobility" ? "MOBILITY" : "STRETCHING") as never,
        warmup: routine,
        sortOrder,
        ...(list.length > 1 ? { routineRotation: { ids: list, at: 0, since: todayISO() } } : {}),
      },
    });
  } else if (kind.startsWith("strength:")) {
    const group = kind.slice(9) as MuscleGroup;
    const pool = ids.length
      ? ((await prisma.poolExercise.findMany({ where: { id: { in: ids } }, select: { id: true, metric: true } })) as {
          id: string;
          metric: string | null;
        }[])
      : [];
    const moves = ids.map((id) => pool.find((p) => p.id === id)).filter((p): p is (typeof pool)[number] => !!p);
    await prisma.plannedWorkout.create({
      data: {
        userId,
        dayOfWeek: dow,
        name: MUSCLE_GROUP_LABEL[group] ?? "Strength",
        category: "WEIGHTS",
        muscleGroup: group as never,
        sortOrder,
        ...(moves.length
          ? {
              exercises: {
                create: moves.map((m, k) => ({
                  poolExerciseId: m.id,
                  tracked: true,
                  metric: (m.metric ?? "WEIGHT") as never,
                  sortOrder: k,
                })),
              },
            }
          : {}),
      },
    });
  }
}

async function placeCoreDay(userId: string, dow: number): Promise<void> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, category: "WEIGHTS" as never, muscleGroup: "CORE" as never },
    select: { id: true, dayOfWeek: true, core: true },
  })) as { id: string; dayOfWeek: number; core: unknown }[];
  const core = rows.find((r) => r.core != null);
  if (core) {
    if (core.dayOfWeek !== dow) await prisma.plannedWorkout.update({ where: { id: core.id }, data: { dayOfWeek: dow } });
    return;
  }
  await setCoreDay(userId, { day: dow, rotation: [rotationLibrary("core")[0].id], test: true });
}

/** The garage's length in feet, for a shuttle carry's lengths (v0.732). */
const GARAGE_KEY = "workouts.garageFeet";
export async function loadGarageFeet(): Promise<number> {
  const n = Number(await getSetting(GARAGE_KEY));
  return Number.isFinite(n) && n >= 5 && n <= 200 ? n : GARAGE_FEET;
}
export async function saveGarageFeet(feet: unknown): Promise<number> {
  const n = Math.round(Number(feet));
  const v = Number.isFinite(n) && n >= 5 && n <= 200 ? n : GARAGE_FEET;
  await setSetting(GARAGE_KEY, String(v));
  return v;
}

/** End the program. `restore` puts back the plan it replaced; otherwise the
 *  program's plan stays as the person's own. */
export async function endProgram(userId: string, restore: boolean, programId?: string): Promise<void> {
  const actives = await loadActivePrograms(userId);
  // With two running (v0.749), ending one takes only its own days.
  if (actives.length > 1) {
    const one = actives.find((a) => a.id === programId) ?? actives[actives.length - 1];
    await prisma.personProgram.update({ where: { id: one.id }, data: { status: "ENDED", endedOn: toDateColumn(todayISO()) } });
    await prisma.plannedWorkout.deleteMany({ where: { userId, programId: one.id } });
    await generateWorkoutTasks();
    return;
  }
  const row = (await prisma.personProgram.findFirst({
    where: { userId, status: "ACTIVE" },
    select: { id: true, previousPlan: true },
  })) as { id: string; previousPlan: unknown } | null;
  if (!row) return;
  // Kept, its entries become the plan's own.
  await prisma.plannedWorkout.updateMany({ where: { userId, programId: row.id }, data: { programId: null } });
  await snapshotVersion(userId);
  await prisma.personProgram.update({
    where: { id: row.id },
    data: { status: "ENDED", endedOn: toDateColumn(todayISO()) },
  });
  const snap = row.previousPlan as PlanSnapshot | null;
  if (restore && snap && Array.isArray(snap.workouts)) {
    // Core days stay as they are now (v0.732).
    const rotations = await keptRotations(userId);
    await prisma.plannedWorkout.deleteMany({ where: { userId, id: { notIn: rotations.ids } } });
    await writePlan(userId, snap.workouts.filter((w) => !rotations.covers(w)));
    if (snap.rotationActive) {
      await prisma.workoutRotation.updateMany({ where: { userId }, data: { isActive: true } });
    }
  }
  await generateWorkoutTasks();
}

/** End of a block: start the next one, raising the training maxes a step or
 *  repeating them. `raises` (v0.620) sets each lift's raise (0 holds it). */
export async function nextBlock(
  userId: string,
  raise: boolean,
  raises?: Record<string, number>,
  programId?: string,
): Promise<void> {
  const all = await loadActivePrograms(userId);
  const p = (programId ? all.find((a) => a.id === programId) : all[0]) ?? null;
  if (!p) return;
  const today = todayISO();
  const done = blocksDone(p.program, p.blockStartedOn, today, p.holds);
  if (done < 1) return;
  // Lifts changed for this cycle that the timer hasn't put in yet (0.879.0).
  if (p.nextPlan?.kind === "continue" && p.nextPlan.lifts) await applyNextLifts(userId, p, p.nextPlan.lifts);
  const start = blockStartAfter(p.program, p.blockStartedOn, done, p.holds);
  let maxes = p.trainingMaxes;
  if (raises) {
    maxes = Object.fromEntries(
      Object.entries(maxes).map(([id, w]) => {
        const by = raises[id];
        // A raise, or a drop of up to a fifth after a missed + set (v0.754).
        return [id, typeof by === "number" && Number.isFinite(by) && by !== 0 && by <= 100 && by >= -w * 0.2 ? w + by : w];
      }),
    );
  } else if (raise) {
    const lower = new Set<string>();
    const kg = new Set<string>();
    const units = await loadWeightUnits();
    const rows = (await prisma.plannedExercise.findMany({
      where: { plannedWorkout: { userId }, programRole: { not: null } },
      select: { poolExerciseId: true, programRole: true, plannedWorkout: { select: { muscleGroup: true } } },
    })) as { poolExerciseId: string; programRole: string | null; plannedWorkout: { muscleGroup: string | null } }[];
    for (const r of rows) {
      const role = p.program.days.flatMap((d) => d.roles).find((x) => x.key === r.programRole);
      if (role?.lower) lower.add(r.poolExerciseId);
      const mg = r.plannedWorkout.muscleGroup as MuscleGroup | null;
      if (mg && units[mg] === "kg") kg.add(r.poolExerciseId);
    }
    // Each lift in its own unit: a kg group steps half as far.
    const lb = Object.fromEntries(Object.entries(maxes).filter(([id]) => !kg.has(id)));
    const metric = Object.fromEntries(Object.entries(maxes).filter(([id]) => kg.has(id)));
    maxes = { ...raisedMaxes(lb, lower, "lb"), ...raisedMaxes(metric, lower, "kg") };
  }
  // The next cycle (v0.748): its number, and what each lift went up by.
  const lastRaises = Object.fromEntries(
    Object.entries(maxes)
      .map(([id, w]) => [id, Math.round((w - (p.trainingMaxes[id] ?? w)) * 100) / 100] as const)
      .filter(([, by]) => by > 0),
  );
  await prisma.personProgram.update({
    where: { id: p.id },
    data: {
      blockStartedOn: toDateColumn(start),
      trainingMaxes: maxes,
      // The 5 × 10 lifts go up with their main lifts (0.915.0).
      supplemental: movedSupplemental(p.supplemental, p.trainingMaxes, maxes) as never,
      cycle: p.cycle + 1,
      lastRaises,
      seventhWeek: nextSeventh(p),
      nextPlan: Prisma.DbNull,
    },
  });
}

/** What's planned next, for the card (v0.875). */
function nextOf(p: ActiveProgram): ProgramInfo["next"] {
  const n = p.nextPlan;
  if (!n) return null;
  if (n.kind === "continue") return { kind: "continue", key: p.program.key, name: p.program.name, ...(n.lifts ? { lifts: n.lifts } : {}) };
  const prog = programByKey(n.input.key);
  return prog ? { kind: "switch", key: prog.key, name: prog.name } : null;
}

/**
 * Plan what comes after a cycle (v0.875): continue, another program's full
 * setup (`input`, started by itself when the cycle ends), or nothing (clears
 * it). Only while the cycle's last week is under way or it has ended.
 */
export async function planNext(userId: string, programId: string | null, plan: NextPlan | null): Promise<boolean> {
  const all = await loadActivePrograms(userId);
  const p = (programId ? all.find((x) => x.id === programId) : all[0]) ?? null;
  if (!p || p.program.maxTest) return false;
  const today = todayISO();
  const week = programWeek(p.program, p.blockStartedOn, today, p.holds);
  const done = blocksDone(p.program, p.blockStartedOn, today, p.holds) > 0;
  if (plan && !done && week !== p.program.weeks) return false;
  if (plan?.kind === "switch" && !programByKey(plan.input.key)) return false;
  if (plan?.kind === "continue" && plan.lifts) {
    const lifts = await checkedLifts(userId, p, plan.lifts);
    if (lifts === false) return false;
    plan = lifts ? { kind: "continue", lifts } : { kind: "continue" };
  }
  const stored = plan?.kind === "switch" ? { kind: "switch", input: { ...plan.input, programId: p.id, next: false, add: false } } : plan;
  await prisma.personProgram.update({ where: { id: p.id }, data: { nextPlan: (stored as Prisma.InputJsonValue | null) ?? Prisma.DbNull } });
  return true;
}

/**
 * Next cycle's lift changes, checked (0.879.0): each slot a companion slot of
 * this program that has a lift now, each movement one of that slot's own
 * choices, sets that parse. Changes back to what's there now are dropped.
 * False when something doesn't fit; null when nothing is left to change.
 */
async function checkedLifts(userId: string, p: ActiveProgram, lifts: NextLifts): Promise<NextLifts | null | false> {
  const choice = (await loadProgramChoices(userId)).find((c) => c.key === p.program.key);
  const setup = await currentSetup(userId, p);
  if (!choice || !setup) return false;
  const picks: Record<string, string> = {};
  const schemes: Record<string, string> = {};
  for (const [k, id] of Object.entries(lifts.picks)) {
    const [di, key] = k.split(":");
    const role = choice.days[Number(di)]?.roles.find((r) => r.key === key);
    if (!role || role.main || !role.options.some((o) => o.id === id)) return false;
    const now = setup.picks[k];
    if (!now) return false;
    const scheme = lifts.schemes?.[k];
    if (scheme !== undefined && !parseScheme(scheme)) return false;
    if (id !== now) picks[k] = id;
    if (scheme !== undefined && scheme !== (setup.schemes[k] ?? role.scheme)) {
      schemes[k] = scheme;
      if (!picks[k]) picks[k] = id; // sets changed on the same lift
    }
  }
  if (Object.keys(picks).length === 0) return null;
  return { picks, ...(Object.keys(schemes).length ? { schemes } : {}) };
}

/**
 * Put next cycle's lift changes into the plan (0.879.0): each slot's planned
 * lift on that program day becomes the new one, with its own sets if they
 * were changed (else the slot's sets as planned). A lift already on that day
 * can't be there twice, so that slot stays as it was. Library lifts join the
 * pool first. Returns how many changed.
 */
async function applyNextLifts(userId: string, p: ActiveProgram, lifts: NextLifts): Promise<number> {
  const today = todayISO();
  const libKeys = [...new Set(Object.values(lifts.picks).filter((v) => v.startsWith("lib:")).map((v) => v.slice(4)))];
  const byLib = new Map<string, string>();
  if (libKeys.length) {
    await applyLibrary(libKeys);
    const rows = (await prisma.poolExercise.findMany({
      where: { libraryKey: { in: libKeys }, ownerId: null },
      select: { id: true, libraryKey: true },
    })) as { id: string; libraryKey: string | null }[];
    for (const r of rows) byLib.set(`lib:${r.libraryKey}`, r.id);
  }
  let changed = 0;
  for (const [k, raw] of Object.entries(lifts.picks)) {
    const [di, role] = k.split(":");
    const dow = p.days[Number(di)];
    const id = raw.startsWith("lib:") ? byLib.get(raw) : raw;
    if (dow === undefined || !id) continue;
    const row = (await prisma.plannedExercise.findFirst({
      where: { programRole: role, plannedWorkout: { userId, dayOfWeek: dow, OR: [{ programId: p.id }, { programId: null }] } },
      select: { id: true, plannedWorkoutId: true, poolExerciseId: true },
    })) as { id: string; plannedWorkoutId: string; poolExerciseId: string } | null;
    if (!row) continue;
    const scheme = lifts.schemes?.[k];
    if (row.poolExerciseId !== id) {
      const taken = await prisma.plannedExercise.findFirst({ where: { plannedWorkoutId: row.plannedWorkoutId, poolExerciseId: id }, select: { id: true } });
      if (taken) continue;
    }
    await prisma.plannedExercise.update({
      where: { id: row.id },
      data: { poolExerciseId: id, ...(scheme !== undefined ? { scheme: cleanPlanScheme(scheme, today) } : {}) },
    });
    changed++;
  }
  if (changed) await generateWorkoutTasks();
  return changed;
}

/**
 * Planned programs whose cycle has ended start by themselves (v0.875): the
 * background timer runs this. The planned setup replaces the program it was
 * planned on, as starting it by hand would.
 */
export async function startPlannedPrograms(): Promise<void> {
  const rows = (await prisma.personProgram.findMany({
    where: { status: "ACTIVE", NOT: { nextPlan: { equals: Prisma.DbNull } } },
    select: { id: true, userId: true },
  })) as { id: string; userId: string }[];
  const today = todayISO();
  for (const r of rows) {
    // One that throws doesn't stop the rest (0.877.2).
    try {
      const p = (await loadActivePrograms(r.userId)).find((x) => x.id === r.id);
      if (!p || !p.nextPlan) continue;
      if (blocksDone(p.program, p.blockStartedOn, today, p.holds) < 1) continue;
      // Continuing with changed lifts (0.879.0): they go into the plan the day
      // the cycle ends, raises or not; the plan stays "continue".
      if (p.nextPlan.kind === "continue") {
        if (p.nextPlan.lifts) {
          await applyNextLifts(r.userId, p, p.nextPlan.lifts);
          await prisma.personProgram.update({ where: { id: p.id }, data: { nextPlan: { kind: "continue" } } });
        }
        continue;
      }
      // A switch planned in the last week (0.905.1) saved the training maxes
      // before the cycle ended: one still equal to the old program's carries
      // on raised, as switching by hand now would; one set by hand stays.
      const input = { ...p.nextPlan.input, programId: p.id };
      const raises = (await endOfCycleRaises(r.userId))[p.program.key] ?? {};
      if (input.maxes) {
        input.maxes = Object.fromEntries(
          Object.entries(input.maxes).map(([id, w]) => [id, w === p.trainingMaxes[id] && raises[id] ? w + raises[id].suggest : w]),
        );
      }
      const res = await startProgram(r.userId, input);
      if (res !== "ok") {
        // A plan that can't start (a lift gone, say) is dropped; the person picks again.
        await prisma.personProgram.update({ where: { id: p.id }, data: { nextPlan: Prisma.DbNull } });
        console.warn(`[programs] planned start failed for ${r.userId}; cleared`);
      }
    } catch (e) {
      console.warn(`[programs] planned start threw for one person: ${(e as Error).message}`);
    }
  }
}

/**
 * The Action items row for a program (v0.875): its last week with nothing
 * planned ("plan"), or its cycle over and waiting on the person ("done";
 * `continuing`: the raises are left to confirm). A planned switch needs nothing.
 */
export type ProgramPlanItem = { name: string; endsOn: string; state: "plan" | "done"; continuing: boolean };

export async function programPlanItem(userId: string, today: string): Promise<ProgramPlanItem | null> {
  for (const p of await loadActivePrograms(userId)) {
    const done = blocksDone(p.program, p.blockStartedOn, today, p.holds);
    const endsOn = addDays(blockStartAfter(p.program, p.blockStartedOn, done > 0 ? done : 1, p.holds), -1);
    const n = p.nextPlan;
    if (done > 0 && n?.kind !== "switch") return { name: p.program.name, endsOn, state: "done", continuing: n?.kind === "continue" };
    const last = done === 0 && programWeek(p.program, p.blockStartedOn, today, p.holds) === p.program.weeks && !p.program.maxTest;
    if (last && !n) return { name: p.program.name, endsOn, state: "plan", continuing: false };
  }
  return null;
}

/** When a 5/3/1 program's 7 weeks end (0.912.0): this cycle's end if it has
 *  the 7th week, else the next cycle's (3 weeks, then the 7th). */
function spanOf(p: ActiveProgram, dateISO: string): { spanEndsOn?: string } {
  const base = programByKey(p.program.key);
  if (!base?.seventh) return {};
  const ends = addDays(blockStartAfter(p.program, p.blockStartedOn, Math.max(1, blocksDone(p.program, p.blockStartedOn, dateISO, p.holds)), p.holds), -1);
  return { spanEndsOn: p.program.seventhKind ? ends : addDays(ends, (base.weeks + 1) * 7) };
}

/** The next cycle's 7th week (v0.783): 5/3/1 has one every other cycle. */
function nextSeventh(p: ActiveProgram): string | null {
  const base = programByKey(p.program.key);
  if (!base?.seventh) return null;
  return p.program.seventhKind ? null : "ask";
}

/** Pick this cycle's 7th week (v0.783): a deload or a training-max test.
 *  Only while the cycle has one; it can change until the cycle ends. */
export async function setSeventhWeek(userId: string, programId: string | null, kind: string): Promise<boolean> {
  if (kind !== "deload" && kind !== "test") return false;
  const all = await loadActivePrograms(userId);
  const p = (programId ? all.find((x) => x.id === programId) : all.find((x) => x.program.seventhKind)) ?? null;
  if (!p || !p.program.seventhKind) return false;
  await prisma.personProgram.update({ where: { id: p.id }, data: { seventhWeek: kind } });
  await generateWorkoutTasks();
  return true;
}

/** Set (or clear, with 0) one lift's training max, on the program that has
 *  that lift (v0.749: two can run), else the first. */
export async function setTrainingMax(userId: string, poolExerciseId: string, weight: number): Promise<void> {
  const all = await loadActivePrograms(userId);
  // A 5 × 10 lift's own (0.915.0).
  const withSupp = all.find((x) => poolExerciseId in x.supplemental);
  if (withSupp) {
    if (!(weight > 0)) return;
    const supp = { ...withSupp.supplemental, [poolExerciseId]: { ...withSupp.supplemental[poolExerciseId], tm: weight } };
    await prisma.personProgram.update({ where: { id: withSupp.id }, data: { supplemental: supp as never } });
    return;
  }
  const p = all.find((x) => poolExerciseId in x.trainingMaxes) ?? all[0];
  if (!p || !poolExerciseId) return;
  const maxes = { ...p.trainingMaxes };
  if (weight > 0) maxes[poolExerciseId] = weight;
  else delete maxes[poolExerciseId];
  await prisma.personProgram.update({ where: { id: p.id }, data: { trainingMaxes: maxes } });
}

/** The planned entry a slot comes from on a day (its scheme and program slot). */
export async function plannedSlotFor(
  userId: string,
  dateISO: string,
  slot: string,
): Promise<{ scheme: string | null; programRole: string | null; muscleGroup: string | null; programId?: string | null } | null> {
  const rows = (await prisma.plannedExercise.findMany({
    where: { poolExerciseId: slot, plannedWorkout: { userId, dayOfWeek: await planDow(userId, dateISO), ...parityWhere(dateISO) } },
    select: { scheme: true, programRole: true, plannedWorkout: { select: { muscleGroup: true, programId: true } } },
  })) as { scheme: string | null; programRole: string | null; plannedWorkout: { muscleGroup: string | null; programId: string | null } }[];
  // Goalie splits moved by hockey this week (v0.844): the moved workout's sets.
  const { splitsMoveScheme } = await import("@/lib/workouts/splits-run");
  const moved = await splitsMoveScheme(userId, dateISO, slot);
  if (moved) return { scheme: moved, programRole: null, muscleGroup: null };
  const r = rows.find((x) => x.scheme) ?? rows[0];
  if (r) return { scheme: r.scheme, programRole: r.programRole, muscleGroup: r.plannedWorkout.muscleGroup, programId: r.plannedWorkout.programId };
  // An isometric workout added to the day (v0.667) brings its own sets.
  const extra = await extraSlotFor(userId, dateISO, slot);
  if (extra) return { scheme: extra, programRole: null, muscleGroup: null };
  // A rotation day ahead (v0.815.3): the workout it will hold then.
  const ahead = await projectedSlotScheme(userId, dateISO, slot);
  return ahead ? { scheme: ahead.scheme, programRole: null, muscleGroup: ahead.muscleGroup } : null;
}

/** "Nov 3" for a saved plan's name. */
function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

// --- the invite -------------------------------------------------------------------

const inviteKey = (userId: string) => `workouts.invite.${userId}`;

/**
 * "Start a workout program?" for someone with no plan, no program and nothing
 * logged in 30 days. "Not now" asks again in 30 days; "Don't ask again" stops it.
 */
export async function inviteFor(userId: string, today = todayISO()): Promise<boolean> {
  const snooze = await getSetting(inviteKey(userId));
  if (snooze === "never") return false;
  if (snooze && /^\d{4}-\d{2}-\d{2}$/.test(snooze) && snooze > today) return false;
  const [program, plans, rotation, recent] = (await Promise.all([
    prisma.personProgram.count({ where: { userId, status: "ACTIVE" } }),
    prisma.plannedWorkout.count({ where: { userId, isRest: false } }),
    prisma.workoutRotation.count({ where: { userId, isActive: true } }),
    prisma.workoutSession.count({
      where: { userId, isRest: false, date: { gte: toDateColumn(addDays(today, -30)) } },
    }),
  ])) as [number, number, number, number];
  return program === 0 && plans === 0 && rotation === 0 && recent === 0;
}

export async function answerInvite(userId: string, answer: "later" | "never"): Promise<void> {
  await setSetting(inviteKey(userId), answer === "never" ? "never" : addDays(todayISO(), 30));
}
