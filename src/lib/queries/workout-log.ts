import "server-only";
import { pyramidSide, pyramidSideText } from "@/lib/workouts/pyramid";
import { flowFor, type WorkoutFlow } from "@/lib/workouts/core-library";
import { DAY_NOTE, dayNotesFor, getDayNote, setDayNote } from "@/lib/workouts/day-notes";
import { calculatorStock } from "@/lib/workouts/library-run";
import { bestStrength, MAX_TEST_DROP, maxTestSets } from "@/lib/workouts/strength";
import { loadableAtOrUnder, ownedPlates } from "@/lib/workouts/plates";
import { trackedItems, type TrackedItem } from "@/lib/workouts/tracked-count";
import { repeatsByPlan } from "@/lib/workouts/day-repeats";
import { splitsRow } from "@/lib/workouts/other-days";
import { planDow, swapsFor } from "@/lib/workouts/day-swap-run";
import { swapName } from "@/lib/workouts/day-swap";
import { prisma } from "@/lib/prisma";
import { cardioCover } from "@/lib/workouts/cardio-cover";
import { dayNumbers, isFixedWeight } from "@/lib/workouts/lift-stats";
import { bodyweightSeries } from "@/lib/queries/bodyweight";
import { slotForDate } from "@/lib/workouts/rotation";
import { fmtClock, rowSummary } from "@/lib/workouts/concept2";
import { CARDIO_CATEGORIES, blockKind, isSimpleCategory } from "@/lib/workouts/blocks";
import { dayLabel, groupHistory, type HistorySession } from "@/lib/workouts/history";
import { loadProgramSpans, sportLabels } from "@/lib/workouts/history-run";
import { formatHiitMovement, WORKOUT_TYPE_LABEL, METRIC_LABEL_SHORT, defaultMetricFor, metricChoicesFor, MUSCLE_GROUPS, MUSCLE_GROUP_LABEL, CATEGORY_LABEL, METRIC_ONLY_CATEGORIES, hiitResult, EFFORT_LABEL } from "@/lib/workouts/catalog";
import type { WorkoutType } from "@/generated/prisma/client";
import { addDays, todayISO, dayOfWeek, fromDateColumn, toDateColumn, daysBetween, startOfWeek, dayEndsAt } from "@/lib/dates";
import { metricUnit, type Metric, type MuscleGroup } from "@/lib/workouts/catalog";
import { loadWorkoutPlanNames, loadWorkoutUnitSystem, loadWeightUnits } from "@/lib/queries/workouts";
import { doneOn, loadMovementStats, type MovementStats } from "@/lib/queries/movement-stats";
import { loadStaleContext } from "@/lib/chores/stale";
import { groupsFor, navRegionFor, shownGroup } from "@/lib/workouts/involvement";
import { sportDaysBetween, sportNamer, sportsForDay } from "@/lib/sport/day";
import { setsSummary, topSet } from "@/lib/workouts/sets";
import { lastTestsFor, testDaysFor } from "@/lib/workouts/test-history";
import { repRecords, REP_BANDS, bandPoints, weeksInARow, type RepRecord } from "@/lib/workouts/records";
import {
  type Hold,
  parseScheme,
  programWeek,
  roundLoad,
  HAND_WAVE,
  trainingMaxFrom,
  schemeChoiceKey,
  SCHEME_CHOICES,
  schemeLabel,
  targetsFor,
  stepFor,
  missesInARow,
  type LastSet,
  liftIntent,
  weekIntent,
  weekLabel,
  weekSchemeLabel,
  ladderStepAfter,
  type Program,
} from "@/lib/workouts/programs";
import {
  dayProgramInfo,
  loadActivePrograms,
  loadGarageFeet,
  plannedSlotFor,
  programInfoFor,
  type ProgramInfo,
} from "@/lib/workouts/program-run";
import { lightDaysFor } from "@/lib/workouts/light-days";
import { dayAddedIds, dayAdjust, dayIntentFor, dayLightFactor, daySuggestionFor, movementSuggestionFor } from "@/lib/workouts/suggest-run";
import { soreSpotsFor } from "@/lib/workouts/sore-run";
import { pauseOn, pauseText, pausedDays, workoutPausesFor } from "@/lib/workouts/pause-run";

import { ADJUST_FACTOR, adjustKeep, loadsArea, type Adjust } from "@/lib/workouts/adjust";
import { LIBRARY, isWeightedHold, nameKey } from "@/lib/workouts/library";

const LIB_BY_NAME = new Map(LIBRARY.map((e) => [nameKey(e.name), e]));
const libraryEntryByName = (name: string) => LIB_BY_NAME.get(nameKey(name)) ?? null;
import type { Suggestion } from "@/lib/workouts/suggest";
import type { HeatMap } from "@/lib/workouts/heat";
import { loadHeat } from "@/lib/workouts/heat-run";
import { coreDayView, coreWorkoutsFor, projectedRotation, syncCoreDays } from "@/lib/workouts/core-run";
import { isExtraId } from "@/lib/workouts/day-extras";
import { dayExtrasFor, extraPlanRows } from "@/lib/workouts/day-extras-run";
import { parityWhere } from "@/lib/workouts/week-parity";
import { aboutWithBellNote } from "@/lib/workouts/bells";
import { bellSizesFor } from "@/lib/workouts/library-run";
import {
  cleanCoreDay,
  coreMoveLabel,
  worksEachSide,
  rotationKindOf,
  switchesSides,
  testCountFor,
  testTitleFor,
  withoutLaterTest,
  type CoreWorkout,
} from "@/lib/workouts/core-library";

/**
 * The exercises scheduled for a person on a day, with any weight/reps already
 * logged — the same set the web personal view's scheduled-lift prompt shows
 * (queries/workouts.ts `today.scheduled`), pulled for one person without running
 * the whole household board. Phase 1 logs weight × reps per exercise, matching
 * that prompt; other metrics / multi-set / HIIT come later.
 */
export type TodayLogExercise = {
  exerciseId: string;
  name: string;
  unit: string;
  metric: string;
  logged: { weight: number | null; reps: number | null } | null;
};

export async function loadTodayExercises(
  userId: string,
  dayISO: string,
): Promise<TodayLogExercise[]> {
  const dow = await planDow(userId, dayISO);

  const [exercises, schedules, sets] = await Promise.all([
    prisma.exercise.findMany({
      where: { userId, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, unit: true, metric: true },
    }),
    prisma.workoutSchedule.findMany({
      where: { userId, isActive: true },
      select: {
        exerciseId: true,
        dayOfWeek: true,
        isPaused: true,
        endDate: true,
      },
    }),
    prisma.sessionSet.findMany({
      where: {
        session: { userId, date: toDateColumn(dayISO) },
        exerciseId: { not: null },
        setNumber: 1,
      },
      select: { exerciseId: true, weight: true, reps: true },
    }),
  ]);

  const sched = new Map<
    string,
    { days: number[]; paused: boolean; endDate: string | null }
  >();
  for (const s of schedules) {
    const e = sched.get(s.exerciseId) ?? {
      days: [],
      paused: false,
      endDate: null,
    };
    e.days.push(s.dayOfWeek);
    e.paused = e.paused || s.isPaused;
    e.endDate = s.endDate ? fromDateColumn(s.endDate) : e.endDate;
    sched.set(s.exerciseId, e);
  }

  const logged = new Map<string, Pick<LoggedSet, "weight" | "reps">>(
    sets
      .filter((s) => s.exerciseId)
      .map((s) => [
        s.exerciseId as string,
        s as Pick<LoggedSet, "weight" | "reps">,
      ]),
  );

  return exercises
    .filter((e) => {
      const sc = sched.get(e.id);
      return (
        !!sc &&
        !sc.paused &&
        sc.days.includes(dow) &&
        (!sc.endDate || sc.endDate >= dayISO)
      );
    })
    .map((e) => {
      const l = logged.get(e.id);
      return {
        exerciseId: e.id,
        name: e.name,
        unit: e.unit,
        metric: e.metric as string,
        logged: l ? { weight: l.weight ?? null, reps: l.reps ?? null } : null,
      };
    });
}

/**
 * Today's planned workout for a person (e.g. "Legs") with its pool movements —
 * the model most people schedule with. Each movement logs a single value typed
 * by its metric, with the unit resolved from the household unit system, and any
 * value already logged today prefilled.
 */
export type PlannedMovement = {
  poolExerciseId: string;
  name: string;
  metric: string;
  unit: string;
  value: number | null;
  /** When this slot was logged with a SWAPPED movement for the day, what was
   *  actually done. Null means the planned movement itself. Lets the client show
   *  "Front squat (instead of Back squat)" with its value rather than a blank. */
  loggedAs?: { poolExerciseId: string; name: string } | null;
  /** Added to the day from a suggestion (v0.676): never holds up completion. */
  added?: boolean;
  /** A three-line history summary for the card: the record, the best rep count
   *  at any weight, and the most recent set. Null for anything not measured in
   *  weight, and for a movement with nothing logged yet.
   *
   *  Computed here rather than in each client so the web and the phone can't
   *  disagree about what someone's best lift is. */
  stats?: MovementStats | null;
  /** False for a movement the plan lists but doesn't ask a number for. It never
   *  holds up the day's completion. Absent = tracked. */
  tracked?: boolean;
  /** Reps logged with a WEIGHT value, so a reopened day refills both boxes. */
  reps?: number | null;
  /** Skipped for this day. Counts as done for this movement. */
  skipped?: boolean;
  /** Sets logged but the movement not finished (v0.716): sets still to tick
   *  and Log not pressed. Doesn't count as done yet. */
  open?: boolean;
  /** Planned on an earlier card the same day (v0.736): that card's name. Off
   *  this card for the day; counts as skipped here (day-repeats.ts). */
  repeatOf?: string;
};

/** The day-scoped marker for a movement left with sets to go (v0.716). */
export const openSlot = (plannedWorkoutId: string, slotId: string) => `${plannedWorkoutId}|${slotId}`;


export type TodayPlanned = {
  plannedWorkoutId: string;
  name: string;
  /** Used to group same-muscle plans onto one card (Chest + Chest together). */
  muscleGroup: string | null;
  /** The plan's category, which decides its section on the day page. */
  category?: string | null;
  /** A Core day (v0.639): its movements log together on one screen. */
  core?: boolean;
  /** On a core day with the monthly plank test, the plank's pool id (v0.644):
   *  it gets its own card, apart from the workout. */
  coreTest?: string | null;
  /** The month's test movements (v0.661): the plank on a Core day, three
   *  holds on an Isometric one; empty when it isn't due. */
  coreTests?: string[];
  /** "Plank test" or "Monthly test". */
  coreTestName?: string | null;
  /** Added to this day only from "+ Additional" (v0.667): optional. */
  extra?: boolean;
  /** A past rotation day showing the workout it logged, not the current one (v0.672). */
  asLogged?: boolean;
  exercises: PlannedMovement[];
  /** The plan's own session exists for the day: how a plan with nothing to
   *  enter (every movement untracked) shows that it was marked complete. */
  sessionLogged?: boolean;
} | null;

/**
 * Each running program's share of a day (v0.749), when two or more have work
 * on it: each is its own workout on the day page and in the home card's
 * count. Its planned entries, done (every movement logged or skipped),
 * skipped (every movement skipped), and how many movements are done. The
 * plan's own entries (warm-up, cardio) go with the first program. Empty with
 * fewer than two.
 */
export type DayProgramBlock = {
  programId: string;
  name: string;
  plannedWorkoutIds: string[];
  parts: string[];
  done: boolean;
  skipped: boolean;
  doneCount: number;
  total: number;
};

export async function dayProgramBlocks(userId: string, dateISO: string): Promise<DayProgramBlock[]> {
  const [plans, rows, actives] = await Promise.all([
    loadTodayPlannedWorkouts(userId, dateISO),
    prisma.plannedWorkout.findMany({ where: await dayPlanWhereFor(userId, dateISO), select: { id: true, programId: true } }) as Promise<
      { id: string; programId: string | null }[]
    >,
    loadActivePrograms(userId),
  ]);
  const owner = new Map(rows.map((r) => [r.id, r.programId]));
  const running = actives.filter((a) => rows.some((r) => r.programId === a.id));
  if (running.length < 2) return [];
  return running.map((a, i) => {
    const mine = plans.filter((p): p is NonNullable<TodayPlanned> => {
      if (!p) return false;
      const o = owner.get(p.plannedWorkoutId) ?? null;
      return o === a.id || (i === 0 && (o == null || !running.some((r) => r.id === o)));
    });
    const moves = mine.flatMap((p) => p.exercises.filter((e) => e.tracked !== false && !e.added));
    return {
      programId: a.id,
      name: a.program.name,
      plannedWorkoutIds: mine.map((p) => p.plannedWorkoutId),
      parts: [...new Set(mine.map((p) => p.name))],
      done: mine.length > 0 && mine.every(planDone),
      skipped: moves.length > 0 && moves.every((e) => !!e.skipped),
      doneCount: moves.filter((e) => (e.value != null && !e.open) || !!e.skipped).length,
      total: moves.length,
    };
  });
}

/** The skip slot for a plan logged as one result (a named HIIT workout), which
 *  has no movement id of its own. */
export function planSlot(plannedWorkoutId: string): string {
  return `plan:${plannedWorkoutId}`;
}

/**
 * Whether one planned workout is done for its day: every movement it asks a
 * number for is logged or skipped. A plan that asks for none is done once it
 * was marked complete, or when everything on it was skipped.
 *
 * The one rule for "is this workout finished". The day's task, the overdue
 * list, and both clients' ticks all read it, so none of them can call a day
 * complete that another still shows as open.
 */
export function planDone(w: NonNullable<TodayPlanned>): boolean {
  // A movement added from a suggestion (v0.676) never holds the plan open.
  const tracked = w.exercises.filter((e) => e.tracked !== false && !e.added);
  if (tracked.length === 0) {
    return (
      !!w.sessionLogged ||
      (w.exercises.length > 0 && w.exercises.every((e) => e.skipped))
    );
  }
  return tracked.every((e) => (e.value != null && !e.open) || !!e.skipped);
}

/** Anything actually recorded against this plan for its day. */
export function planHasLog(w: NonNullable<TodayPlanned>): boolean {
  return !!w.sessionLogged || w.exercises.some((e) => e.value != null);
}

type SlotLog = LoggedSet & {
  poolExerciseId: string | null;
  swappedFromId: string | null;
  poolExercise: { name: string } | null;
};

type LoggedSet = {
  weight: number | null;
  reps: number | null;
  distance: number | null;
  meters: number | null;
  seconds: number | null;
};

function valueForMetric(
  s: LoggedSet,
  metric: string,
): number | null {
  switch (metric) {
    case "WEIGHT":
      return s.weight;
    case "REPS":
      return s.reps;
    case "DISTANCE":
      return s.distance;
    case "METERS":
      return s.meters;
    case "DURATION":
      return s.seconds;
    default:
      return null;
  }
}

export async function loadTodayPlannedWorkout(
  userId: string,
  dayISO: string,
): Promise<TodayPlanned> {
  const dow = await planDow(userId, dayISO);
  const system = await loadWorkoutUnitSystem();

  const plan = await prisma.plannedWorkout.findFirst({
    where: { userId, dayOfWeek: dow, isRest: false, ...parityWhere(dayISO) },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      muscleGroup: true,
      hiitWorkoutId: true,
      hiitWorkout: { select: { type: true, movements: { select: { poolExercise: { select: { name: true } } } } } },
      exercises: {
        orderBy: { sortOrder: "asc" },
        select: {
          poolExerciseId: true,
          metric: true,
          poolExercise: { select: { name: true } },
        },
      },
    },
  });
  if (!plan) return null;

  // HIIT/CrossFit workouts log a single result whose metric follows the workout
  // type: for-time/stations/pyramid -> a time, AMRAP -> rounds, the rest -> total
  // reps. Mirrors the web's hiitResult().
  const hiit = plan as unknown as {
    hiitWorkoutId: string | null;
    hiitWorkout: { type: string } | null;
  };
  if (hiit.hiitWorkoutId && hiit.hiitWorkout) {
    const res = hiitResult(hiit.hiitWorkout.type as WorkoutType);
    const unit = metricUnit(res.metric, system);
    const prior = await prisma.sessionSet.findFirst({
      where: { session: { userId, date: toDateColumn(dayISO) }, poolExerciseId: null },
      select: { weight: true, reps: true, distance: true, meters: true, seconds: true },
    });
    const value = prior ? valueForMetric(prior, res.metric) : null;
    return {
      plannedWorkoutId: plan.id,
      name: plan.name,
      muscleGroup: (plan as { muscleGroup?: string | null }).muscleGroup ?? null,
      exercises: [{ poolExerciseId: "", name: res.label, metric: res.metric, unit, value }],
    };
  }

  if (plan.exercises.length === 0) return null;

  const sets = await prisma.sessionSet.findMany({
    where: {
      session: { userId, date: toDateColumn(dayISO) },
      poolExerciseId: { not: null },
    },
    select: {
      poolExerciseId: true,
      weight: true,
      reps: true,
      distance: true,
      meters: true,
      seconds: true,
    },
  });
  const loggedByPool = new Map<string, LoggedSet>(
    sets
      .filter((s) => s.poolExerciseId)
      .map((s) => [s.poolExerciseId as string, s as LoggedSet]),
  );

  const exercises: PlannedMovement[] = plan.exercises.map((pe) => {
    const metric = (pe.metric ?? "WEIGHT") as string;
    const unit = metricUnit(metric as Metric, system);
    const logged = loggedByPool.get(pe.poolExerciseId);
    return {
      poolExerciseId: pe.poolExerciseId,
      name: pe.poolExercise.name,
      metric,
      unit,
      value: logged ? valueForMetric(logged, metric) : null,
    };
  });

  return {
    plannedWorkoutId: plan.id,
    name: plan.name,
    muscleGroup: (plan as { muscleGroup?: string | null }).muscleGroup ?? null,
    exercises,
  };
}

/** The plans that count for a day. Only workouts that existed on this day count
 *  for it, so a plan built later never makes a past day look "overdue" (it was
 *  scheduled under a different, already-logged plan). Mirrors the generator's
 *  trainsSince clamp. */
export function dayPlanWhere(userId: string, dayISO: string, dow: number = dayOfWeek(dayISO)) {
  return {
    userId,
    dayOfWeek: dow,
    isRest: false,
    createdAt: { lt: dayEndsAt(dayISO) },
    // Alternating workouts (v0.898): this week's half of the weekday.
    AND: [parityWhere(dayISO)],
  };
}

/** dayPlanWhere for the weekday the day follows this week (a swapped day,
 *  v0.677). */
export async function dayPlanWhereFor(userId: string, dayISO: string) {
  return dayPlanWhere(userId, dayISO, await planDow(userId, dayISO));
}

/**
 * How far through its plan a day is, for settling the day's workout task.
 *
 * `done`: every plan is done (planDone). A plan with nothing at all to enter —
 * a run or a swim logged as one number — is done once logged or skipped; those
 * plans are left out of loadTodayPlannedWorkouts, so they are read here.
 * `logged`: anything recorded against a plan. `planNames`: every plan's name
 * (cut to 40), so a session under any other name is known to be unplanned.
 * `planCount` 0 means nothing was planned.
 */
export async function loadDayPlanProgress(
  userId: string,
  dayISO: string,
): Promise<{
  done: boolean;
  logged: boolean;
  planNames: string[];
  planCount: number;
  pickConditioning: boolean;
  /** What's left (v0.716): open movements by name (or the plan's name when
   *  none of it is done), then warm-ups, cardio and the like. */
  remaining: string[];
  /** What's left as workouts (0.924.1, workoutKey): to tell when each comes
   *  back up on a later day. */
  openKeys: string[];
}> {
  const day = toDateColumn(dayISO);
  const [movementPlans, allPlans, skipRows, sessionRows] = (await Promise.all([
    loadTodayPlannedWorkouts(userId, dayISO),
    prisma.plannedWorkout.findMany({
      where: await dayPlanWhereFor(userId, dayISO),
      select: {
        id: true,
        name: true,
        category: true,
        hiitWorkoutId: true,
        _count: { select: { exercises: true } },
      },
    }),
    prisma.workoutMovementSkip.findMany({
      where: { userId, date: day },
      select: { slot: true },
    }),
    prisma.workoutSession.findMany({
      where: { userId, date: day, isRest: false },
      select: { name: true, category: true },
    }),
  ])) as [
    NonNullable<TodayPlanned>[],
    {
      id: string;
      name: string;
      category: string | null;
      hiitWorkoutId: string | null;
      _count: { exercises: number };
    }[],
    { slot: string }[],
    { name: string | null; category: string | null }[],
  ];
  const skipped = new Set(skipRows.map((r) => r.slot));
  const sessionKeys = new Set(
    sessionRows
      .filter((r) => r.name)
      .map((r) => `${(r.name as string).slice(0, 40)}|${r.category ?? ""}`),
  );
  // Warm-up and Cardio plans count too (v0.716): the day is done when they're
  // done or skipped, like everything else. A conditioning pick an adjustment
  // dropped doesn't hold it open (v0.658).
  const adj = await dayAdjust(userId, dayISO);
  const soloPlans = allPlans.filter(
    (p) =>
      !p.hiitWorkoutId &&
      p._count.exercises === 0 &&
      (!adj || adjustKeep(adj, [{ category: p.category, exercises: [] }])[0].stays),
  );
  // A Cardio plan (or an older Rowing / Running / Rucking one) is done by any
  // cardio that day: a Concept2 row, a run, jump rope. One cardio covers every
  // workout trained that day (0.924.0), late ones included (cardioCover).
  const anyCardio = soloPlans.some((p) => p.category != null && CARDIO_CATEGORIES.includes(p.category))
    ? (await cardioCover(userId, dayISO)).done
    : false;
  // A Conditioning plan with no workout chosen ahead (v0.617) is done by any
  // conditioning that day.
  const anyHiit = sessionRows.some((r) => r.category === "HIIT");
  const isPick = (p: { category: string | null }) => p.category === "HIIT";
  const soloLogged = soloPlans.map((p) =>
    p.category != null && CARDIO_CATEGORIES.includes(p.category)
      ? anyCardio
      : isPick(p)
        ? anyHiit
        : sessionKeys.has(`${p.name.slice(0, 40)}|${p.category ?? ""}`),
  );
  const soloDone = soloPlans.map(
    (p, i) => soloLogged[i] || skipped.has(planSlot(p.id)),
  );
  // A sport's warm-up beside the planned one goes with the game, not the
  // workout (v0.720): it never holds the day open or lists as remaining. When
  // the day's Warm-up is for the sport, it's that plan entry and counts as one.
  const remaining: string[] = [];
  for (const p of movementPlans) {
    if (planDone(p)) continue;
    const tracked = p.exercises.filter((e) => e.tracked !== false && !e.added);
    const left = tracked.filter((e) => !e.skipped && (e.value == null || e.open));
    if (left.length === tracked.length) remaining.push(p.name);
    else remaining.push(...left.map((e) => e.loggedAs?.name || e.name));
  }
  soloPlans.forEach((p, i) => {
    if (!soloDone[i]) remaining.push(p.name);
  });
  const openKeys = [
    ...movementPlans.filter((p) => !planDone(p)).map((p) => workoutKey(p)),
    ...soloPlans.filter((_, i) => !soloDone[i]).map((p) => workoutKey(p)),
  ];
  return {
    done: movementPlans.every(planDone) && soloDone.every(Boolean),
    logged: movementPlans.some(planHasLog) || soloLogged.some(Boolean),
    planNames: allPlans.map((p) => p.name.slice(0, 40)),
    planCount: movementPlans.length + soloPlans.length,
    pickConditioning: soloPlans.some(isPick),
    remaining: [...new Set(remaining)],
    openKeys: [...new Set(openKeys)],
  };
}

/**
 * Which workout a plan entry is (0.924.1), to tell when it comes back up:
 * lifting by its muscle group (else its name), cardio as cardio, anything
 * else by its kind. Chest on Tuesday and Chest on Friday are one workout.
 */
export function workoutKey(p: { category?: string | null; muscleGroup?: string | null; name: string }): string {
  const c = p.category ?? "";
  if (CARDIO_CATEGORIES.includes(c)) return "CARDIO";
  if (c === "WARMUP" || c === "MOBILITY" || c === "STRETCHING" || c === "HIIT") return c;
  return `${c}:${p.muscleGroup ?? p.name.slice(0, 40).toLowerCase()}`;
}

/**
 * Whether a late day's workout is now just missed (0.924.1): everything still
 * open on it has come back up on a later day, through today (Tuesday's chest
 * once Friday's chest is due, its cardio once another day's cardio is), or a
 * new program or cycle started after it.
 */
async function nowMissed(userId: string, iso: string, openKeys: string[], todayISO: string): Promise<boolean> {
  const restarted = await prisma.personProgram.count({
    where: {
      userId,
      OR: [
        { startedOn: { gt: toDateColumn(iso), lte: toDateColumn(todayISO) } },
        { blockStartedOn: { gt: toDateColumn(iso), lte: toDateColumn(todayISO) } },
      ],
    },
  });
  if (restarted > 0) return true;
  if (openKeys.length === 0) return false;
  const left = new Set(openKeys);
  for (let d = addDays(iso, 1); d <= todayISO && left.size > 0; d = addDays(d, 1)) {
    const plans = (await prisma.plannedWorkout.findMany({
      where: await dayPlanWhereFor(userId, d),
      select: { name: true, category: true, muscleGroup: true },
    })) as { name: string; category: string | null; muscleGroup: string | null }[];
    for (const p of plans) left.delete(workoutKey(p));
  }
  return left.size === 0;
}

/** All of a person's planned workouts for the day (a day can have several, e.g.
 *  Core AND Arms). Same per-plan shape as loadTodayPlannedWorkout, but every
 *  non-empty plan is returned so the card/logger can show them all. */
/** The plank test's pool id when a Core entry plans it (it's always first).
 *  Isometric's test is in coreTestsOf only, so an older phone doesn't call
 *  it a plank test. */
function coreTestOf(core: unknown, exercises: { poolExerciseId: string }[]): string | null {
  if (core == null) return null;
  const d = cleanCoreDay(core, todayISO());
  return d?.withTest && rotationKindOf(d.kind) === "core" ? (exercises[0]?.poolExerciseId ?? null) : null;
}

/** The month's test movements on a rotation day (they come first). */
function coreTestsOf(core: unknown, exercises: { poolExerciseId: string }[]): string[] {
  if (core == null) return [];
  const d = cleanCoreDay(core, todayISO());
  return exercises.slice(0, testCountFor(d)).map((e) => e.poolExerciseId);
}

/** The day's entries with an adjustment applied (v0.658). */
function trimForAdjust(
  adj: Adjust,
  out: NonNullable<TodayPlanned>[],
  parts: Map<string, string[]>,
): NonNullable<TodayPlanned>[] {
  const keep = adjustKeep(
    adj,
    out.map((e) => ({ ...e, parts: parts.get(e.plannedWorkoutId) ?? [] })),
  );
  // Hurt's stand-ins (v0.675) show as the day's swap until something is logged.
  const standIn = new Map((adj.mode === "hurt" ? (adj.swaps ?? []) : []).map((s) => [s.from, s]));
  return out
    .map((e, i) => ({ e, k: keep[i] }))
    .filter(({ k }) => k.stays)
    .map(({ e, k }) => ({
      ...e,
      exercises: e.exercises
        .filter((x) => k.keep.includes(x.poolExerciseId))
        .map((x) => {
          const s = standIn.get(x.poolExerciseId);
          return s && !x.loggedAs && x.value == null ? { ...x, loggedAs: { poolExerciseId: s.to, name: s.name } } : x;
        }),
    }));
}

export async function loadTodayPlannedWorkouts(
  userId: string,
  dayISO: string,
  /** Leave an adjusted day untrimmed (v0.658): to plan the adjustment.
   *  `withExtras` (v0.667): the day's isometric extras too, for the day's
   *  cards; never for what completes the day. */
  opts: { full?: boolean; withExtras?: boolean } = {},
): Promise<NonNullable<TodayPlanned>[]> {
  await syncCoreDays(userId);
  // A cardio program's entries named for the sessions due (v0.847).
  const { syncCardioPlan } = await import("@/lib/workouts/cardio-plan-run");
  await syncCardioPlan(userId);
  const system = await loadWorkoutUnitSystem();

  const planRows = await prisma.plannedWorkout.findMany({
    where: await dayPlanWhereFor(userId, dayISO),
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      category: true,
      muscleGroup: true,
      core: true,
      hiitWorkoutId: true,
      hiitWorkout: { select: { type: true } },
      exercises: {
        orderBy: { sortOrder: "asc" },
        select: {
          poolExerciseId: true,
          metric: true,
          tracked: true,
          poolExercise: { select: { name: true } },
        },
      },
    },
  });

  const withExtraRows = opts.withExtras
    ? [...planRows, ...((await extraPlanRows(userId, dayISO)) as unknown as typeof planRows)]
    : planRows;
  // A past rotation day (v0.672): the core / arms / isometric entry holds the
  // rotation's CURRENT workout, so a past day would show this week's workout
  // and read as not done. When that day logged another workout of the
  // rotation, the entry is that workout, as it was logged.
  // A rotation day ahead (v0.815.3): the workout it will hold then, not now's.
  const rotationPlans =
    dayISO < todayISO()
      ? await asLoggedRotation(userId, dayISO, withExtraRows)
      : dayISO > todayISO()
        ? await asProjectedRotation(userId, dayISO, withExtraRows)
        : withExtraRows;
  const plans = await withSplitsMove(userId, dayISO, rotationPlans);

  // The day's skips and its sessions, read once for every plan below.
  const day = toDateColumn(dayISO);
  const [skipRows, sessionRows, openRows] = (await Promise.all([
    prisma.workoutMovementSkip.findMany({
      where: { userId, date: day },
      select: { slot: true },
    }),
    prisma.workoutSession.findMany({
      where: { userId, date: day, isRest: false },
      select: { name: true, category: true },
    }),
    prisma.workoutSuggestionAnswer.findMany({
      where: { userId, date: day, key: DAY_NOTE.openMove },
      select: { slot: true },
    }),
  ])) as [{ slot: string }[], { name: string | null; category: string | null }[], { slot: string }[]];
  const skipped = new Set(skipRows.map((r) => r.slot));
  const openSlots = new Set(openRows.map((r) => r.slot));
  // A HIIT plan's name is cut to 40 characters and its session's to 60, so
  // compare on the shorter.
  const sessionKeys = new Set(
    sessionRows
      .filter((r) => r.name)
      .map((r) => `${(r.name as string).slice(0, 40)}|${r.category ?? ""}`),
  );
  const hasSession = (p: { name: string; category: string | null }) =>
    sessionKeys.has(`${p.name.slice(0, 40)}|${p.category ?? ""}`);

  // Every weight movement in the day's plans, in one read. Per-plan or
  // per-movement queries would multiply by however many cards the day holds.
  const statIds = [
    ...new Set(
      (plans as unknown as { exercises: { poolExerciseId: string }[] }[])
        .flatMap((p) => p.exercises.map((e) => e.poolExerciseId))
        .filter(Boolean),
    ),
  ];
  const statsById = await loadMovementStats(userId, statIds);

  const out: NonNullable<TodayPlanned>[] = [];
  for (const plan of plans) {
    const hiit = plan as unknown as {
      hiitWorkoutId: string | null;
      hiitWorkout: { type: string } | null;
    };
    if (hiit.hiitWorkoutId && hiit.hiitWorkout) {
      const res = hiitResult(hiit.hiitWorkout.type as WorkoutType);
      const unit = metricUnit(res.metric, system);
      const prior = await prisma.sessionSet.findFirst({
        where: { session: { userId, date: toDateColumn(dayISO) }, poolExerciseId: null },
        select: { weight: true, reps: true, distance: true, meters: true, seconds: true },
      });
      const value = prior ? valueForMetric(prior, res.metric) : null;
      out.push({
        plannedWorkoutId: plan.id,
        name: plan.name,
        muscleGroup: (plan as { muscleGroup?: string | null }).muscleGroup ?? null,
        category: (plan as { category?: string | null }).category ?? null,
        exercises: [
          {
            poolExerciseId: "",
            name: res.label,
            metric: res.metric,
            unit,
            value,
            tracked: true,
            reps: null,
            skipped: skipped.has(planSlot(plan.id)),
          },
        ],
        sessionLogged: hasSession(plan as { name: string; category: string | null }),
      });
      continue;
    }
    if (plan.exercises.length === 0) continue;

    const sets = await prisma.sessionSet.findMany({
      where: { session: { userId, date: toDateColumn(dayISO) }, poolExerciseId: { not: null } },
      select: {
        poolExerciseId: true,
        swappedFromId: true,
        poolExercise: { select: { name: true } },
        weight: true,
        reps: true,
        distance: true,
        meters: true,
        seconds: true,
      },
    });
    // A set logged for a one-day swap belongs to the PLANNED slot it replaced,
    // so key by that; otherwise the planned row comes back blank and the day
    // looks unlogged even though it isn't.
    // A movement logged set by set has several: the slot shows its top set,
    // the same rule as everywhere else (topSet), not whichever came last.
    const slotSets = new Map<string, SlotLog[]>();
    for (const s of sets) {
      if (!s.poolExerciseId) continue;
      const slot = (s.swappedFromId ?? s.poolExerciseId) as string;
      const list = slotSets.get(slot) ?? [];
      list.push(s as unknown as SlotLog);
      slotSets.set(slot, list);
    }
    const loggedBySlot = new Map<string, SlotLog>();
    for (const [slot, list] of slotSets) {
      const top = topSet(list);
      if (top) loggedBySlot.set(slot, top);
    }
    type PlanEx = { poolExerciseId: string; metric: string | null; tracked?: boolean; poolExercise: { name: string } };
    const exercises: PlannedMovement[] = (plan.exercises as PlanEx[]).map((pe: PlanEx) => {
      const metric = (pe.metric ?? "WEIGHT") as string;
      const unit = metricUnit(metric as Metric, system);
      const logged = loggedBySlot.get(pe.poolExerciseId);
      const swapped =
        logged && logged.poolExerciseId && logged.poolExerciseId !== pe.poolExerciseId
          ? { poolExerciseId: logged.poolExerciseId, name: logged.poolExercise?.name ?? "" }
          : null;
      return {
        poolExerciseId: pe.poolExerciseId,
        name: pe.poolExercise.name,
        metric,
        unit,
        value: logged ? valueForMetric(logged, metric) : null,
        loggedAs: swapped,
        // Only weights carry a record worth printing; a plank's "best" is a
        // duration and belongs in a different shape than this card has.
        stats: metric === "WEIGHT" ? (statsById[pe.poolExerciseId] ?? null) : null,
        tracked: (pe as { tracked?: boolean }).tracked !== false,
        // Sent back so a reopened day refills the reps box as well as the
        // weight. Without it the phone came back with the weight alone.
        reps: metric === "WEIGHT" && logged ? logged.reps : null,
        skipped: skipped.has(pe.poolExerciseId),
        open: !!logged && openSlots.has(openSlot(plan.id, pe.poolExerciseId)),
      };
    });
    out.push({
      plannedWorkoutId: plan.id,
      name: plan.name,
      muscleGroup: (plan as { muscleGroup?: string | null }).muscleGroup ?? null,
      category: (plan as { category?: string | null }).category ?? null,
      core: (plan as { core?: unknown }).core != null,
      coreTest: coreTestOf((plan as { core?: unknown }).core, exercises),
      coreTests: coreTestsOf((plan as { core?: unknown }).core, exercises),
      coreTestName: (plan as { core?: unknown }).core != null
        ? testTitleFor(rotationKindOf(cleanCoreDay((plan as { core?: unknown }).core, todayISO())?.kind))
        : null,
      exercises,
      sessionLogged: hasSession(plan as { name: string; category: string | null }),
      ...(isExtraId(plan.id) ? { extra: true } : {}),
      ...((plan as { asLogged?: boolean }).asLogged ? { asLogged: true } : {}),
    });
  }
  // A movement on two cards today (v0.736) stays on the first; the later
  // card drops it, so it can't show the first card's sets as its own.
  const repeats = repeatsByPlan(out.map((w) => ({ id: w.plannedWorkoutId, name: w.name, exercises: w.exercises })));
  for (let i = 0; i < out.length; i++) {
    const r = repeats.get(out[i].plannedWorkoutId);
    if (!r) continue;
    out[i] = {
      ...out[i],
      exercises: out[i].exercises.map((e) =>
        r.has(e.poolExerciseId)
          ? { ...e, value: null, loggedAs: null, reps: null, open: false, skipped: true, repeatOf: r.get(e.poolExerciseId) }
          : e,
      ),
    };
  }
  // Adjust today (v0.658): what an adjustment drops is gone for the day —
  // from the cards and from what completes it. Extras added that day stay.
  const adj = opts.full ? null : await dayAdjust(userId, dayISO);
  if (adj) {
    const extras = out.filter((w) => w.extra);
    const parts = new Map(
      (plans as unknown as { id: string; hiitWorkout: { movements?: { poolExercise: { name: string } }[] } | null }[]).map(
        (p) => [p.id, (p.hiitWorkout?.movements ?? []).map((m) => m.poolExercise.name)],
      ),
    );
    return withAdded(userId, dayISO, [...trimForAdjust(adj, out.filter((w) => !w.extra), parts), ...extras], system);
  }
  return withAdded(userId, dayISO, out, system);
}

/**
 * A movement added to the day from a suggestion (v0.676; "Add a row today?"):
 * on the first strength entry, logged into it, and never holding up the day.
 */
async function withAdded(
  userId: string,
  dayISO: string,
  out: NonNullable<TodayPlanned>[],
  system: Awaited<ReturnType<typeof loadWorkoutUnitSystem>>,
): Promise<NonNullable<TodayPlanned>[]> {
  const ids = await dayAddedIds(userId, dayISO);
  const host = out.find((w) => w.category === "WEIGHTS" && !w.extra && !w.core);
  if (ids.length === 0 || !host) return out;
  const have = new Set(out.flatMap((w) => w.exercises.map((e) => e.poolExerciseId)));
  const add = ids.filter((id) => !have.has(id));
  if (add.length === 0) return out;
  const [pool, sets] = (await Promise.all([
    prisma.poolExercise.findMany({ where: { id: { in: add } }, select: { id: true, name: true, metric: true } }),
    prisma.sessionSet.findMany({
      where: { session: { userId, date: toDateColumn(dayISO) }, poolExerciseId: { in: add } },
      select: { poolExerciseId: true, swappedFromId: true, poolExercise: { select: { name: true } }, weight: true, reps: true, distance: true, meters: true, seconds: true },
    }),
  ])) as [{ id: string; name: string; metric: string | null }[], SlotLog[]];
  const moves: PlannedMovement[] = pool.map((p) => {
    const metric = p.metric ?? "WEIGHT";
    const top = topSet(sets.filter((s) => s.poolExerciseId === p.id));
    return {
      poolExerciseId: p.id,
      name: p.name,
      metric,
      unit: metricUnit(metric as Metric, system),
      value: top ? valueForMetric(top, metric) : null,
      loggedAs: null,
      stats: null,
      tracked: true,
      reps: metric === "WEIGHT" && top ? top.reps : null,
      skipped: false,
      added: true,
    };
  });
  return out.map((w) => (w === host ? { ...w, exercises: [...w.exercises, ...moves] } : w));
}

/**
 * A person's workout history and per-movement weight progress, for the Workouts
 * page. Series = max weight per day per pool movement (the graph); history =
 * recent sessions with a short label and result line.
 */
/** value = the day's heaviest weight (the record); reps = that set's rep count
 *  when it was logged, carried as context, never as the record itself. */
export type GraphPoint = {
  date: string;
  value: number;
  reps?: number | null;
  /** LIGHT or TEST: a program's light or test day, drawn hollow (v0.611). */
  intent?: string | null;
  /** The day's estimated max from every set, volume, total reps, seconds
   *  and reps a minute (v0.732, lift-stats dayNumbers). */
  est?: number | null;
  volume?: number;
  total?: number;
  seconds?: number;
  density?: number | null;
};
/** Body-map facts for one movement, in the shape the clients consume. */
function bodyMapFor(name: string, filed: string | null) {
  const g = groupsFor(name, filed as MuscleGroup | null);
  return {
    navRegion: navRegionFor(name, filed as MuscleGroup | null),
    shadePrimary: g.primary,
    shadeSecondary: g.secondary,
    view: g.view,
  };
}

export type ProgressSeries = {
  poolExerciseId: string;
  name: string;
  /** The muscle group this movement is planned under, for grouping. */
  muscleGroup?: string | null;
  /** True when a plan marks this movement tracked; false for history-only
   *  movements (a rotation or plan-less person has only these). */
  tracked?: boolean;
  unit: string;
  points: GraphPoint[];
  /** Heaviest set ever logged for this movement — the record, plus the reps it
   *  was done for. Null until something is logged. */
  best?: { date: string; value: number; reps: number | null } | null;
  /** Best weight actually lifted at each rep count. Real sets only. */
  repMaxes?: { reps: number; value: number; date: string }[];
  /** The same line for one rep range at a time ("4–6 reps"), so sets are
   *  compared with sets like them (v0.610). Only ranges with a point. */
  bands?: { key: string; label: string; points: GraphPoint[] }[];
  /**
   * Body-map facts, resolved HERE so the two clients cannot drift. The
   * involvement table is a single TypeScript file; reimplementing it in Kotlin
   * would mean two tables to keep honest about what a deadlift works.
   *
   * navRegion — the one region that selects this movement.
   * shadePrimary / shadeSecondary — the groups it lights, strongly and faintly.
   * view — which figure it shows on.
   */
  navRegion?: string | null;
  shadePrimary?: string | null;
  shadeSecondary?: string[];
  view?: string;
  /** Sandbags and clubs (v0.732): the chart follows reps, density or time. */
  fixed?: boolean;
  /** A main lift in the running program: its training max, the program's
   *  week and when it started (v0.732). */
  program?: { name: string; label: string; tm: number | null; since: string } | null;
};
export type WorkoutHistoryEntry = {
  id: string;
  /** Every session that day: an entry is the day (v0.627). */
  ids: string[];
  date: string;
  label: string;
  result: string;
  isRest: boolean;
  /** Opens the elevation profile (v0.823). */
  elevId?: string | null;
};
export type WorkoutProgress = {
  series: ProgressSeries[];
  /** Weekdays (0 = Sunday) that get a grid row: the plan's days, or the
   *  rotation's working days, or the days actually trained. Empty = hide. */
  planDays?: { day: number; groups: string[] }[];
  /** Muscle group the body map opens on: today's plan, today's rotation slot,
   *  or the most recently trained group. */
  defaultGroup?: string | null;
  /** Which movement to show by default: today's tracked weights, or the next
   *  day that has one. Null when there's nothing to graph. */
  defaultId: string | null;
  history: WorkoutHistoryEntry[];
  /** The body map's heat view: counted sets a week per muscle, per range (v0.635). */
  heat?: HeatMap;
};

export async function loadWorkoutProgress(
  userId: string,
  todayISO: string,
): Promise<WorkoutProgress> {
  const system = await loadWorkoutUnitSystem();
  const weightUnit = metricUnit("WEIGHT" as Metric, system);
  const dow = await planDow(userId, todayISO);

  const [plans, recent, rotationRow] = await Promise.all([
    prisma.plannedWorkout.findMany({
      where: { userId },
      select: {
        dayOfWeek: true,
        isRest: true,
        category: true,
        muscleGroup: true,
        exercises: {
          orderBy: { sortOrder: "asc" },
          select: {
            poolExerciseId: true,
            tracked: true,
            metric: true,
            poolExercise: {
              select: { name: true, category: true, muscleGroup: true },
            },
          },
        },
      },
    }),
    prisma.workoutSession.findMany({
      where: { userId },
      // Ordered and taken by DUE date because that is all Postgres can sort on
      // here (no COALESCE in a Prisma orderBy). Over-fetched, then re-sorted
      // and trimmed below on the day each one was actually done — a workout due
      // three weeks ago but caught up on yesterday has to survive the `take` to
      // appear at the top of the list where it belongs.
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 60,
      select: {
        id: true,
        date: true,
        completedOn: true,
        name: true,
        isRest: true,
        category: true,
        sourceEventId: true,
        track: { select: { activity: true } },
        sets: {
          orderBy: { setNumber: "asc" },
          select: {
            weight: true,
            reps: true,
            unit: true,
            distance: true,
            meters: true,
            seconds: true,
            poolExercise: { select: { name: true } },
          },
        },
      },
    }),
    prisma.workoutRotation.findUnique({
      where: { userId },
      select: {
        isActive: true,
        anchorDate: true,
        restMask: true,
        slots: {
          orderBy: { position: "asc" },
          select: { position: true, name: true, category: true, muscleGroup: true, isRest: true },
        },
      },
    }),
  ]);

  // The person's tracked weight movements (the only ones graphed / selectable).
  const isWeight = (poolCat: string | null, metric: string | null) =>
    poolCat === "WEIGHTS" || metric === "WEIGHT";
  const trackedNames = new Map<string, string>();
  // The plan's muscle group names the card on the logging screen ("Core"), so
  // it names the progress block too; the movement's own group is the fallback
  // for a plan that never set one.
  const trackedGroups = new Map<string, string | null>();
  for (const p of plans) {
    const planGroup = (p as { muscleGroup?: string | null }).muscleGroup ?? null;
    for (const e of p.exercises) {
      if (e.tracked && isWeight(e.poolExercise.category, e.metric)) {
        trackedNames.set(e.poolExerciseId, e.poolExercise.name);
        const own =
          (e.poolExercise as { muscleGroup?: string | null }).muscleGroup ?? null;
        if (!trackedGroups.get(e.poolExerciseId)) {
          trackedGroups.set(e.poolExerciseId, planGroup ?? own);
        }
      }
    }
  }

  // Snapshot of what the PLAN tracks, taken before history widens the map
  // below, so `tracked` means "a plan asked for this" and not "this exists".
  const plannedIds = new Set(trackedNames.keys());
  const trackedIds = [...trackedNames.keys()];

  // Max weight per day. The universe is every movement with a logged weight
  // set, NOT just the ones a plan marks tracked: a person on a rotation has no
  // planned movements at all (a rotation slot carries a muscle group and no
  // exercises), and a person with no plan has nothing either. Restricting to
  // tracked left both with an empty progress view while their history sat in
  // the table. `tracked` survives as a flag on each series so a planned
  // movement can still be preferred in the UI.
  const wSets = await prisma.sessionSet.findMany({
    where: { session: { userId }, weight: { not: null } },
    select: {
      weight: true,
      reps: true,
      seconds: true,
      createdAt: true,
      poolExerciseId: true,
      poolExercise: { select: { name: true, muscleGroup: true, equipment: true } },
      session: { select: { date: true, completedOn: true, intent: true } },
    },
  });
  // A movement seen only in history still needs a name and a group.
  for (const s of wSets) {
    if (!s.poolExerciseId || !s.poolExercise) continue;
    if (!trackedNames.has(s.poolExerciseId)) {
      trackedNames.set(s.poolExerciseId, s.poolExercise.name);
    }
    if (!trackedGroups.get(s.poolExerciseId)) {
      trackedGroups.set(
        s.poolExerciseId,
        (s.poolExercise as { muscleGroup?: string | null }).muscleGroup ?? null,
      );
    }
  }

  // Which weekdays get a row in the attendance grid, worked out once here so
  // both clients agree. Three kinds of person, three sources:
  //   weekly plan  -> the weekdays the plan uses
  //   rotation     -> every weekday that is not a fixed rest day (a rotation is
  //                   still a plan; what it lacks is a weekly shape)
  //   neither      -> the weekdays that actually carry a logged session, so it
  //                   is not seven mostly-empty rows
  // Nothing at all leaves this empty and the clients hide the card.
  const rot = rotationRow as unknown as {
    isActive: boolean;
    anchorDate: Date;
    restMask: number;
    slots: { position: number; name: string; category: string | null; muscleGroup: string | null; isRest: boolean }[];
  } | null;
  const rotationShape =
    rot && rot.isActive && rot.slots.length > 0
      ? {
          anchorISO: fromDateColumn(rot.anchorDate),
          restMask: rot.restMask,
          slots: rot.slots.map((sl) => ({
            position: sl.position,
            name: sl.name,
            category: sl.category,
            muscleGroup: sl.muscleGroup,
            isRest: sl.isRest,
          })),
        }
      : null;

  const planDays: { day: number; groups: string[] }[] = [];
  for (let d = 0; d < 7; d++) {
    const onDay = plans.filter((p) => p.dayOfWeek === d && !p.isRest);
    if (onDay.length === 0) continue;
    const groups: string[] = [];
    for (const p of onDay) {
      const g = (p as { muscleGroup?: string | null }).muscleGroup ?? null;
      if (g && !groups.includes(g)) groups.push(g);
    }
    planDays.push({ day: d, groups });
  }
  if (planDays.length === 0 && rotationShape) {
    for (let d = 0; d < 7; d++) {
      if ((rotationShape.restMask & (1 << d)) !== 0) continue;
      planDays.push({ day: d, groups: [] });
    }
  }
  if (planDays.length === 0) {
    const seen = new Set<number>();
    for (const s2 of wSets) seen.add(dayOfWeek(doneOn(s2.session)));
    for (const d of [...seen].sort((a, b) => a - b)) planDays.push({ day: d, groups: [] });
  }

  // Which muscle group the body map opens on. Today's plan first, then today's
  // rotation slot, then whatever was trained most recently — a person with no
  // plan still has a last workout, and that is the one they want.
  let defaultGroup: string | null = null;
  const todaysPlans = plans.filter((p) => p.dayOfWeek === dow && !p.isRest);
  for (const p of todaysPlans) {
    const g = (p as { muscleGroup?: string | null }).muscleGroup ?? null;
    if (g) { defaultGroup = g; break; }
  }
  if (!defaultGroup && rotationShape) {
    const r = slotForDate(rotationShape, todayISO);
    if (r.kind === "workout") defaultGroup = r.slot.muscleGroup ?? null;
  }
  if (!defaultGroup) {
    let latest = "";
    for (const s2 of wSets) {
      if (!s2.poolExercise) continue;
      const d = doneOn(s2.session);
      const g = (s2.poolExercise as { muscleGroup?: string | null }).muscleGroup ?? null;
      if (g && d > latest) { latest = d; defaultGroup = g; }
    }
  }

  const perDay = new Map<string, Map<string, { value: number; reps: number | null }>>();
  // movement -> every weighted set with reps, dated, for the rep-range lines
  const dated = new Map<string, { weight: number; reps: number; date: string }[]>();
  // movement -> reps -> heaviest weight actually lifted at that rep count
  const repMaxes = new Map<string, Map<number, { value: number; date: string }>>();
  // Days logged as a program's light or test day, drawn hollow (v0.611).
  const intentOn = new Map<string, string>();
  // Each day's sets, for its numbers beyond the top set (v0.732).
  const daySets = new Map<string, Map<string, { weight: number | null; reps: number | null; seconds: number | null; at: Date }[]>>();
  const fixedIds = new Set<string>();
  for (const s of wSets) {
    if (s.weight == null || !s.poolExerciseId) continue;
    const d = doneOn(s.session);
    const intent = (s.session as { intent?: string | null }).intent;
    if (intent) intentOn.set(d, intent);
    {
      const byDay = daySets.get(s.poolExerciseId) ?? new Map();
      byDay.set(d, [...(byDay.get(d) ?? []), { weight: s.weight, reps: s.reps, seconds: s.seconds, at: s.createdAt }]);
      daySets.set(s.poolExerciseId, byDay);
      const pe = s.poolExercise as { name: string; equipment?: string | null } | null;
      if (pe && isFixedWeight(pe.name, pe.equipment)) fixedIds.add(s.poolExerciseId);
    }
    const m = perDay.get(s.poolExerciseId) ?? new Map<string, { value: number; reps: number | null }>();
    const prev = m.get(d);
    // Heaviest wins the day; on a tie the set with more reps is the better one.
    if (!prev || s.weight > prev.value || (s.weight === prev.value && (s.reps ?? 0) > (prev.reps ?? 0))) {
      m.set(d, { value: s.weight, reps: s.reps });
    }
    perDay.set(s.poolExerciseId, m);
    if (s.reps != null && s.reps > 0) {
      const list = dated.get(s.poolExerciseId) ?? [];
      list.push({ weight: s.weight, reps: s.reps, date: d });
      dated.set(s.poolExerciseId, list);
      const rm = repMaxes.get(s.poolExerciseId) ?? new Map<number, { value: number; date: string }>();
      const cur = rm.get(s.reps);
      if (!cur || s.weight > cur.value) rm.set(s.reps, { value: s.weight, date: d });
      repMaxes.set(s.poolExerciseId, rm);
    }
  }

  // The running program's main lifts (v0.732): training max and start.
  const allActive = await loadActivePrograms(userId);
  const programLine = (id: string): ProgressSeries["program"] => {
    const active = allActive.find((a) => typeof a.trainingMaxes[id] === "number") ?? null;
    const tm = active?.trainingMaxes[id];
    if (!active || typeof tm !== "number") return null;
    return {
      name: active.program.name,
      label: weekLabel(active.program, programWeek(active.program, active.blockStartedOn, todayISO, active.holds)),
      tm,
      since: active.startedOn,
    };
  };

  const series: ProgressSeries[] = [...trackedNames.entries()]
    .map(([id, name]) => ({
      poolExerciseId: id,
      name,
      // The hinge family sits under Deadlift whatever it's filed under (v0.671).
      muscleGroup: shownGroup(name, trackedGroups.get(id) ?? null) ?? null,
      tracked: plannedIds.has(id),
      ...bodyMapFor(name, trackedGroups.get(id) ?? null),
      unit: weightUnit,
      points: [...(perDay.get(id)?.entries() ?? [])]
        .map(([date, p]) => ({
          date,
          value: p.value,
          reps: p.reps,
          intent: intentOn.get(date) ?? null,
          ...dayNumbers(daySets.get(id)?.get(date) ?? [], weightUnit),
        }))
        .sort((a, b) => (a.date < b.date ? -1 : 1)),
      ...(fixedIds.has(id) ? { fixed: true } : {}),
      program: programLine(id),
      // The heaviest set ever: the headline number, with the reps it was done
      // for as context. Never an estimate.
      best:
        [...(perDay.get(id)?.entries() ?? [])]
          .map(([date, p]) => ({ date, value: p.value, reps: p.reps }))
          .sort((a, b) => b.value - a.value || (b.reps ?? 0) - (a.reps ?? 0))[0] ?? null,
      repMaxes: [...(repMaxes.get(id)?.entries() ?? [])]
        .map(([reps, r]) => ({ reps, value: r.value, date: r.date }))
        .sort((a, b) => a.reps - b.reps),
      bands: REP_BANDS.map((b) => ({
        key: b.key,
        label: b.label,
        points: bandPoints(dated.get(id) ?? [], b),
      })).filter((b) => b.points.length > 0),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  // Bodyweight movements (v0.734): charted by reps, like a fixed weight.
  for (const b of await bodyweightSeries(userId, new Set(series.map((x) => x.poolExerciseId)))) {
    series.push({
      poolExerciseId: b.id,
      name: b.name,
      muscleGroup: shownGroup(b.name, b.muscleGroup) ?? null,
      tracked: plannedIds.has(b.id),
      ...bodyMapFor(b.name, b.muscleGroup),
      unit: "reps",
      points: b.points,
      fixed: true,
      program: null,
      best: b.best,
      repMaxes: [],
      bands: [],
    });
  }
  series.sort((a, b) => a.name.localeCompare(b.name));

  // Default: today's tracked weights, else the next day that has some.
  const weightsOn = (d: number): string[] =>
    plans
      .filter((p) => p.dayOfWeek === d && p.category === "WEIGHTS" && !p.isRest)
      .flatMap((p) =>
        p.exercises
          .filter((e) => e.tracked && isWeight(e.poolExercise.category, e.metric))
          .map((e) => e.poolExerciseId),
      );
  let defaultId: string | null = weightsOn(dow)[0] ?? null;
  if (!defaultId) {
    for (let i = 1; i <= 7; i++) {
      const found = weightsOn((dow + i) % 7)[0];
      if (found) {
        defaultId = found;
        break;
      }
    }
  }
  if (!defaultId) {
    defaultId =
      series.find((s) => s.points.length > 0)?.poolExerciseId ??
      series[0]?.poolExerciseId ??
      null;
  }

  // Typed off the query rather than left implicit: real in the Docker build,
  // `any` in a sandbox with no generated client, and explicit in both.
  // Annotated into its own binding before sorting: chaining .sort() straight
  // off .map() leaves the comparator's parameters untyped whenever the query
  // row type is unavailable, and the annotation on `history` lands too late to
  // help. This way the array being sorted is the typed one.
  const games = await sportLabels(recent.map((s: (typeof recent)[number]) => (s as { sourceEventId?: string | null }).sourceEventId ?? null));
  const tripDays = await tripDaySessions(recent.map((s: (typeof recent)[number]) => s.id));
  const sessions: HistorySession[] = recent.map((s: (typeof recent)[number]) => {
    const x = s as unknown as { category?: string | null; sourceEventId?: string | null; track?: { activity: string } | null };
    return {
      id: s.id,
      // The day it was done, not the day it counts for.
      date: doneOn(s as unknown as { date: Date; completedOn?: Date | null }),
      label: (x.sourceEventId && games.get(x.sourceEventId)) || s.name?.trim() || "Workout",
      result: s.isRest ? "" : historyResult(s.sets),
      isRest: s.isRest,
      category: x.category ?? null,
      own: !!x.track,
      elev: !!x.track || tripDays.has(s.id),
    };
  });
  // One entry per day, newest first by the date shown, named by what was
  // trained and the program it was part of (v0.627).
  const history: WorkoutHistoryEntry[] = groupHistory(sessions, await loadProgramSpans(userId), 20);

  const heat = await loadHeat(userId, todayISO, weightUnit);
  return { series, defaultId, history, planDays, defaultGroup, heat };
}

export function historyResult(
  sets: {
    weight: number | null;
    reps: number | null;
    unit: string | null;
    distance?: number | null;
    meters?: number | null;
    seconds?: number | null;
    poolExercise: { name: string } | null;
  }[],
): string {
  if (sets.length === 0) return "";
  if (sets.length === 1) {
    const x = sets[0];
    // A row, a run, a ruck or a hold: what was done, not just "Logged".
    // (A ruck's weight is the load it carried, after the distance.)
    if (x.meters != null || x.distance != null || (x.seconds != null && x.weight == null)) {
      return [
        x.meters != null
          ? rowSummary({ meters: Math.round(x.meters), seconds: x.seconds ?? 0, pace: x.meters > 0 && x.seconds ? Math.round((x.seconds / (x.meters / 500)) * 10) / 10 : null })
          : x.distance != null
            ? [`${trimNum(x.distance)} ${x.unit || "mi"}`, x.seconds ? fmtClock(x.seconds) : ""].filter(Boolean).join(" · ")
            : fmtClock(x.seconds as number),
        x.weight != null ? `${trimNum(x.weight)} lb` : "",
        x.reps != null && x.meters == null && x.distance == null ? `${x.reps} reps` : "",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    if (x.weight != null && x.reps != null) {
      return `${trimNum(x.weight)}${x.unit ?? ""} × ${x.reps}`;
    }
    if (x.weight != null) return `${trimNum(x.weight)}${x.unit ?? ""}`;
    if (x.reps != null) return `${x.reps} reps`;
    return x.poolExercise?.name ?? "Logged";
  }
  const names = [
    ...new Set(sets.map((x) => x.poolExercise?.name).filter((n): n is string => !!n)),
  ];
  // One movement, several sets: "5 sets · top 185 × 1", not its name.
  if (names.length === 1 && sets.some((x) => x.weight != null)) return setsSummary(sets);
  if (names.length === 0) return `${sets.length} movements`;
  const shown = names.slice(0, 3).join(", ");
  return names.length > 3 ? `${shown} +${names.length - 3}` : shown;
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/**
 * Everything the "Log a different workout" form needs: the loggable categories
 * (each with its metric choices and units) and the shared exercise pool.
 * Mirrors the web's CustomWorkoutForm config (workouts-grid.tsx). HIIT is
 * omitted for now (it uses a dedicated builder).
 */
export type MetricOption = { key: string; label: string; unit: string };
export type LogCategory = {
  key: string;
  label: string;
  isPool: boolean;
  metrics: MetricOption[];
  load: boolean;
};
/** `about`: the movement's how-to (v0.613), null when it has none. */
export type PoolExerciseLite = { id: string; name: string; category: string; muscleGroup: string | null; about: string | null };
export type HiitLogOption = {
  id: string;
  name: string;
  hero: boolean;
  resultMetric: string;
  resultLabel: string;
  resultUnit: string;
};

export type WorkoutPool = {
  categories: LogCategory[];
  exercises: PoolExerciseLite[];
  hiitWorkouts: HiitLogOption[];
  muscleGroups: { key: string; label: string }[];
};

const CATEGORY_LABELS: Record<string, string> = {
  WEIGHTS: "Strength",
  HIIT: "HIIT/CrossFit",
  RUNNING: "Running",
  ROWING: "Rowing",
  SPORT: "Sport",
  STRETCHING: "Stretching",
  ISOMETRIC: "Isometric",
  RUCKING: "Rucking",
};
const METRIC_LABELS: Record<string, string> = {
  DURATION: "Time",
  REPS: "Reps / rounds",
  DISTANCE: "Distance",
  METERS: "Meters",
  WEIGHT: "Weight",
};
// key: [category], value: metric config (locked or choices, + load, + isPool).
const CAT_CFG: Record<
  string,
  { locked?: string; choices?: string[]; load?: boolean; pool: boolean }
> = {
  // Not locked: a weights session routinely holds a plank or counts sit-ups.
  // This table feeds the phone's catalogue, so leaving it locked here while
  // widening metricChoicesFor() would let the web offer a choice the phone could
  // not. Two tables, one answer.
  WEIGHTS: { choices: ["WEIGHT", "DURATION", "REPS"], pool: true },
  HIIT: { choices: ["DURATION", "REPS"], pool: true },
  RUNNING: { choices: ["DISTANCE", "METERS"], pool: false },
  ROWING: { locked: "METERS", pool: false },
  RUCKING: { locked: "DISTANCE", load: true, pool: false },
  SPORT: { choices: ["DURATION", "REPS"], pool: true },
  STRETCHING: { choices: ["DURATION", "REPS"], pool: true },
  ISOMETRIC: { choices: ["DURATION", "REPS"], pool: true },
};
// Order shown in the picker.
const CAT_ORDER = ["WEIGHTS", "HIIT", "RUNNING", "ROWING", "RUCKING", "SPORT", "STRETCHING", "ISOMETRIC"];

function unitForMetric(metric: string, system: string): string {
  switch (metric) {
    case "WEIGHT":
      return system === "metric" ? "kg" : "lb";
    case "DISTANCE":
      return system === "metric" ? "km" : "mi";
    case "METERS":
      return "m";
    case "REPS":
      return "reps";
    default:
      return "";
  }
}

export async function loadWorkoutPool(userId?: string): Promise<WorkoutPool> {
  const system = await loadWorkoutUnitSystem();

  const categories: LogCategory[] = CAT_ORDER.map((key) => {
    const cfg = CAT_CFG[key];
    const metricKeys = cfg.locked ? [cfg.locked] : (cfg.choices ?? ["REPS"]);
    return {
      key,
      label: CATEGORY_LABELS[key] ?? key,
      isPool: cfg.pool,
      load: !!cfg.load,
      metrics: metricKeys.map((m) => ({
        key: m,
        label: METRIC_LABELS[m] ?? m,
        unit: unitForMetric(m, system),
      })),
    };
  });

  const exercises = await prisma.poolExercise.findMany({
    where: {
      isActive: true,
      OR: [{ ownerId: null }, ...(userId ? [{ ownerId: userId }] : [])],
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true, category: true, muscleGroup: true, about: true },
  });

  // Named HIIT/CrossFit workouts you can log: the shared library (admin, normal +
  // Hero) plus your own. Same set the browse list and web use.
  const hiitRows = await prisma.hiitWorkout.findMany({
    where: { OR: [{ ownerId: null, approved: true }, ...(userId ? [{ ownerId: userId }] : [])] },
    orderBy: [{ heroWod: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, type: true, heroWod: true },
  });
  const hiitWorkouts: HiitLogOption[] = hiitRows.map((w) => {
    const res = hiitResult(w.type as WorkoutType);
    return {
      id: w.id,
      name: w.heroWod ? `${w.name} (Hero)` : w.name,
      hero: w.heroWod,
      resultMetric: res.metric,
      resultLabel: res.label,
      resultUnit: metricUnit(res.metric, system),
    };
  });

  const muscleGroups = (MUSCLE_GROUPS as string[]).map((m) => ({
    key: m,
    label: (MUSCLE_GROUP_LABEL as Record<string, string>)[m] ?? m,
  }));

  return {
    categories,
    exercises: exercises.map((e) => ({
      id: e.id,
      name: e.name,
      category: e.category as string,
      muscleGroup: (e as { muscleGroup?: string | null }).muscleGroup ?? null,
      about: (e as { about?: string | null }).about ?? null,
    })),
    hiitWorkouts,
    muscleGroups,
  };
}

/** Named workouts this person can browse: the shared approved library plus
 *  their own. Mirrors the web "Browse workouts" list. */
export type BrowsableWorkout = {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  personal: boolean;
  heroWod: boolean;
  detail: string;
};

export async function loadBrowsableWorkouts(
  userId: string,
): Promise<BrowsableWorkout[]> {
  const rows = await prisma.hiitWorkout.findMany({
    where: {
      OR: [{ ownerId: null, approved: true }, { ownerId: userId }],
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      type: true,
      heroWod: true,
      notes: true,
      ownerId: true,
      movements: {
        orderBy: { position: "asc" },
        select: {
          reps: true,
          distance: true,
          weight: true,
          poolExercise: { select: { name: true } },
        },
      },
    },
  });

  return rows.map((w) => {
    const moves = w.movements.map((m) =>
      formatHiitMovement({
        name: m.poolExercise?.name ?? "—",
        reps: m.reps,
        distance: m.distance,
        weight: m.weight,
      }),
    );
    const detail = w.notes?.trim()
      ? w.notes.trim()
      : moves.length > 0
        ? moves.join(", ")
        : "No details yet.";
    return {
      id: w.id,
      name: w.name,
      type: w.type as string,
      typeLabel: (WORKOUT_TYPE_LABEL as Record<string, string>)[w.type] ?? (w.type as string),
      personal: w.ownerId === userId,
      heroWod: w.heroWod,
      detail,
    };
  });
}

/** The person's weekly plan (7 days), each workout flattened to a name + a
 *  one-line detail, mirroring the web PlanBuilder rows. */
export type PlanWorkoutLite = {
  id: string;
  name: string;
  isRest: boolean;
  detail: string;
  /** Its section on the day page (WARMUP, CARDIO, STRENGTH…) and category (v0.615). */
  kind: string;
  category: string | null;
  /** A Warm-up's routine (v0.622): "lib:<key>" or a routine id; null: a plain check. */
  warmup: string | null;
  /** A Core day's rotation (v0.637): workout ids in order, the monthly plank
   *  test, and which one is planned now. Null for anything else. */
  core: { rotation: string[]; test: boolean; at: number; withTest?: boolean; kind?: import("@/lib/workouts/core-library").RotationKind } | null;
  /** Movements, each with its set structure (weights only carry one). */
  exercises: {
    poolExerciseId: string;
    name: string;
    tracked: boolean;
    scheme: string;
    weights: boolean;
    /** Its how-to, for the ⓘ (v0.626). */
    about: string | null;
  }[];
};
export type PlanDayLite = { day: number; workouts: PlanWorkoutLite[] };

export async function loadPlan(userId: string): Promise<PlanDayLite[]> {
  await syncCoreDays(userId);
  const rows = await prisma.plannedWorkout.findMany({
    where: { userId },
    orderBy: [{ dayOfWeek: "asc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      name: true,
      dayOfWeek: true,
      category: true,
      isRest: true,
      warmup: true,
      core: true,
      hiitWorkout: {
        select: {
          type: true,
          movements: {
            orderBy: { position: "asc" },
            select: {
              reps: true,
              distance: true,
              weight: true,
              poolExercise: { select: { name: true } },
            },
          },
        },
      },
      exercises: {
        orderBy: { sortOrder: "asc" },
        select: {
          tracked: true,
          poolExerciseId: true,
          scheme: true,
          metric: true,
          poolExercise: { select: { name: true, about: true } },
        },
      },
    },
  });

  const byDay = new Map<number, PlanWorkoutLite[]>();
  for (let d = 0; d < 7; d++) byDay.set(d, []);
  for (const w of rows) {
    const weights = w.category === "WEIGHTS" || w.category == null;
    byDay.get(w.dayOfWeek)?.push({
      id: w.id,
      name: w.name,
      isRest: w.isRest,
      detail: planDetail(w),
      kind: w.isRest ? "REST" : blockKind((w.category ?? null) as Parameters<typeof blockKind>[0], !!w.hiitWorkout),
      category: (w.category as string | null) ?? null,
      warmup: (w as { warmup?: string | null }).warmup ?? null,
      core: coreDayView((w as { core?: unknown }).core ?? null),
      exercises: (
        w.exercises as {
          tracked: boolean;
          poolExerciseId: string;
          scheme: string | null;
          metric: string | null;
          poolExercise: { name: string; about: string | null } | null;
        }[]
      ).map((e) => ({
        poolExerciseId: e.poolExerciseId,
        name: e.poolExercise?.name ?? "—",
        tracked: e.tracked,
        scheme: schemeChoiceKey(e.scheme),
        weights: weights && e.tracked && (e.metric ?? "WEIGHT") === "WEIGHT",
        about: e.poolExercise?.about ?? null,
      })),
    });
  }
  return [...byDay.entries()].map(([day, workouts]) => ({ day, workouts }));
}

function planDetail(w: {
  category: string | null;
  isRest: boolean;
  hiitWorkout: {
    type: string;
    movements: { reps: number | null; distance: number | null; weight: number | null; poolExercise: { name: string } | null }[];
  } | null;
  exercises: { tracked: boolean; poolExercise: { name: string } | null }[];
}): string {
  if (w.hiitWorkout) {
    const label = (WORKOUT_TYPE_LABEL as Record<string, string>)[w.hiitWorkout.type] ?? w.hiitWorkout.type;
    if (w.hiitWorkout.movements.length === 0) return label;
    const moves = w.hiitWorkout.movements
      .map((m) => formatHiitMovement({ name: m.poolExercise?.name ?? "—", reps: m.reps, distance: m.distance, weight: m.weight }))
      .join(", ");
    return `${label} · ${moves}`;
  }
  if (w.isRest) return "";
  if (w.category === "CARDIO") return "Row, run, ruck or other";
  if (w.category === "WARMUP" || w.category === "MOBILITY") return "";
  if (w.category === "STRETCHING" && w.exercises.length === 0) return "";
  if (w.exercises.length > 0) {
    return w.exercises
      .map((e) => (e.tracked ? e.poolExercise?.name ?? "—" : `${e.poolExercise?.name ?? "—"} (no log)`))
      .join(" · ");
  }
  if (w.category) {
    const m = defaultMetricFor(w.category as never);
    return `Log ${(METRIC_LABEL_SHORT as Record<string, string>)[m].toLowerCase()} on completion`;
  }
  return "Legacy workout";
}

/** Everything the "Add workout" plan picker needs. */
export type PlanMetric = { key: string; label: string };
export type PlanCategoryOption = {
  key: string;
  label: string;
  kind: string; // "weights" | "hiit" | "metricOnly" | "pool"
  metrics: PlanMetric[];
  defaultMetric: string;
  /** Warm-up or Cardio: nothing to pick, done on the day (v0.615). */
  simple: boolean;
};
export type PlanOptions = {
  categories: PlanCategoryOption[];
  muscleGroups: { key: string; label: string }[];
  /** `metric`: the movement's own "Logs as", null = the category default (v0.609). */
  exercises: {
    id: string;
    name: string;
    category: string;
    muscleGroup: string | null;
    metric: string | null;
    about: string | null;
  }[];
  hiitWorkouts: { id: string; name: string; personal: boolean }[];
  /** Set structures a weights movement can take ("" = any sets; v0.615). */
  schemes: { key: string; label: string }[];
  /** Core workouts for a Core day's rotation (v0.637): the library's and the person's own. */
  coreWorkouts: CoreWorkoutView[];
  /** Arms days' workouts (v0.651), the library's then the person's own. */
  armsWorkouts: CoreWorkoutView[];
  /** Isometric workouts (v0.661). */
  isoWorkouts: CoreWorkoutView[];
};

/** A core workout as the plan editors show it, each movement with its sets in words. */
export type CoreWorkoutView = Omit<CoreWorkout, "moves"> & {
  moves: (CoreWorkout["moves"][number] & { label: string })[];
};
export const coreWorkoutView = (w: CoreWorkout): CoreWorkoutView => ({
  ...w,
  moves: w.moves.map((m) => ({ ...m, poolExerciseId: m.poolExerciseId ?? null, label: coreMoveLabel(m) })),
});

// Rowing, running and rucking are one Cardio in the plan picker (v0.615).
const PLAN_CAT_ORDER = ["WEIGHTS", "HIIT", "CARDIO", "WARMUP", "MOBILITY", "STRETCHING", "ISOMETRIC", "SPORT"];

export async function loadPlanOptions(userId: string): Promise<PlanOptions> {
  const categories: PlanCategoryOption[] = PLAN_CAT_ORDER.map((c) => {
    const kind = c === "WEIGHTS" ? "weights"
      : c === "HIIT" ? "hiit"
      // Warm-up and Cardio add a plan with nothing in it, like the old
      // metric-only ones did, so an older phone adds them the same way.
      : (METRIC_ONLY_CATEGORIES as string[]).includes(c) || isSimpleCategory(c) ? "metricOnly"
      : "pool";
    const choices = metricChoicesFor(c as never) as string[];
    return {
      key: c,
      label: (CATEGORY_LABEL as Record<string, string>)[c] ?? c,
      kind,
      metrics: choices.map((m) => ({ key: m, label: (METRIC_LABEL_SHORT as Record<string, string>)[m] ?? m })),
      defaultMetric: defaultMetricFor(c as never) as string,
      simple: isSimpleCategory(c),
    };
  });

  const [exRows, hiit, core, arms, iso] = await Promise.all([
    prisma.poolExercise.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, category: true, muscleGroup: true, metric: true, about: true },
    }),
    loadBrowsableWorkouts(userId),
    coreWorkoutsFor(userId),
    coreWorkoutsFor(userId, "arms"),
    coreWorkoutsFor(userId, "iso"),
  ]);

  return {
    categories,
    muscleGroups: (MUSCLE_GROUPS as string[]).map((m) => ({
      key: m,
      label: (MUSCLE_GROUP_LABEL as Record<string, string>)[m] ?? m,
    })),
    exercises: exRows.map((e) => ({
      id: e.id,
      name: e.name,
      category: e.category as string,
      muscleGroup: (e.muscleGroup as string | null) ?? null,
      metric: (e.metric as string | null) ?? null,
      about: (e.about as string | null) ?? null,
    })),
    hiitWorkouts: hiit.map((w) => ({ id: w.id, name: w.name, personal: w.personal })),
    schemes: SCHEME_CHOICES.map((c) => ({ key: c.key, label: c.label })),
    coreWorkouts: core.map(coreWorkoutView),
    armsWorkouts: arms.map(coreWorkoutView),
    isoWorkouts: iso.map(coreWorkoutView),
  };
}

/** The person's rotation (if any), with a 10-day preview computed here so the
 *  app doesn't reimplement the cycle math. */
export type RotationSlotLite = { id: string; position: number; name: string; label: string; isRest: boolean };
export type RotationPreviewDay = { date: string; label: string; rest: boolean };
export type RotationView = {
  active: boolean;
  anchorISO: string | null;
  restMask: number;
  slots: RotationSlotLite[];
  preview: RotationPreviewDay[];
};

export async function loadRotation(userId: string): Promise<RotationView> {
  const row = await prisma.workoutRotation.findUnique({
    where: { userId },
    select: {
      isActive: true,
      anchorDate: true,
      restMask: true,
      slots: {
        orderBy: { position: "asc" },
        select: { id: true, position: true, name: true, category: true, muscleGroup: true, isRest: true },
      },
    },
  });

  if (!row || !row.isActive) {
    return { active: false, anchorISO: null, restMask: 0, slots: [], preview: [] };
  }

  const anchorISO = fromDateColumn(row.anchorDate);
  const slots: RotationSlotLite[] = row.slots.map((s) => ({
    id: s.id,
    position: s.position,
    name: s.name,
    label: s.isRest
      ? "Rest"
      : s.muscleGroup
        ? (MUSCLE_GROUP_LABEL as Record<string, string>)[s.muscleGroup] ?? s.name
        : s.name,
    isRest: s.isRest,
  }));

  const shape = {
    anchorISO,
    restMask: row.restMask,
    slots: row.slots.map((s) => ({
      position: s.position,
      name: s.name,
      category: s.category as string | null,
      muscleGroup: s.muscleGroup as string | null,
      isRest: s.isRest,
    })),
  };
  const preview: RotationPreviewDay[] = Array.from({ length: 10 }, (_, i) => {
    const iso = addDays(todayISO(), i);
    const r = slotForDate(shape, iso);
    const label =
      r.kind === "workout"
        ? r.slot.muscleGroup
          ? (MUSCLE_GROUP_LABEL as Record<string, string>)[r.slot.muscleGroup] ?? r.slot.name
          : r.slot.name
        : "Rest";
    return { date: iso, label, rest: r.kind !== "workout" };
  });

  return { active: true, anchorISO, restMask: row.restMask, slots, preview };
}

export type OverdueWorkoutDay = {
  date: string;
  workouts: Awaited<ReturnType<typeof loadTodayPlannedWorkouts>>;
};

/** Past days whose "Worked out?" prompt is still pending — the overdue workouts
 *  that piled up — each with that day's scheduled plan, newest-missed last, for
 *  the Overdue section on the log page. */
/** The day a session was actually done. `date` is the day it COUNTS for —
 *  adherence is keyed on it — so an overdue workout logged later carries the
 *  real day here, and charts and history should use this. */

/**
 * Each rep count's best set of a movement before a day (0.878.0): the
 * heaviest, and the earliest day at that weight, which is all repRecords
 * keeps. The database picks them instead of sending the movement's whole
 * history.
 */
/** A hold's longest time before a day (0.929.0), either side, any weight. */
async function longestHold(userId: string, movement: string, before: Date): Promise<number | null> {
  const r = (await prisma.sessionSet.aggregate({
    where: { poolExerciseId: movement, seconds: { gt: 0 }, session: { userId, isRest: false, date: { lt: before } } },
    _max: { seconds: true },
  })) as { _max: { seconds: number | null } };
  return r._max.seconds ?? null;
}

export async function bestByReps(
  userId: string,
  movement: string,
  beforeISO: string,
): Promise<{ weight: number; reps: number; session: { date: Date } }[]> {
  const rows = (await prisma.$queryRaw`
    SELECT DISTINCT ON (ss."reps") ss."reps" AS reps, ss."weight" AS weight, ws."date" AS date
    FROM "SessionSet" ss JOIN "WorkoutSession" ws ON ws."id" = ss."sessionId"
    WHERE ss."poolExerciseId" = ${movement} AND ss."weight" > 0 AND ss."reps" > 0
      AND ws."userId" = ${userId} AND ws."isRest" = false AND ws."date" < ${beforeISO}::date
    ORDER BY ss."reps", ss."weight" DESC, ws."date" ASC`) as { reps: number; weight: number; date: Date }[];
  return rows.map((r) => ({ weight: Number(r.weight), reps: Number(r.reps), session: { date: r.date } }));
}

/** A rest day or a plain "I worked out" (a bare session): the day is closed
 *  whatever its plan says (settleWorkoutTask's rule). */
async function closedDay(userId: string, iso: string): Promise<boolean> {
  const n = await prisma.workoutSession.count({
    where: {
      userId,
      date: toDateColumn(iso),
      OR: [{ isRest: true }, { isRest: false, name: null, category: null, sourceEventId: null }],
    },
  });
  return n > 0;
}

export async function loadOverdueWorkoutDays(
  userId: string,
  beforeISO: string,
): Promise<OverdueWorkoutDay[]> {
  const [tasks, stale] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        category: "EXERCISE",
        generatedFrom: { startsWith: "workout:" },
        // Not just PENDING: a day whose task was completed by *something else*
        // (a sport confirm, an ad-hoc log) can still have an untouched scheduled
        // workout. We decide overdue by whether the scheduled workout itself was
        // logged, below — not by the binary day task.
        status: { in: ["PENDING", "COMPLETE"] },
        // Only the longest overdue window (6 days) can still be due (0.878.0);
        // it used to read every past workout day ever.
        dueDate: { lt: toDateColumn(beforeISO), gte: toDateColumn(addDays(beforeISO, -6)) },
      },
      orderBy: { dueDate: "asc" },
      select: { dueDate: true },
    }),
    loadStaleContext(beforeISO),
  ]);
  const seen = new Set<string>();
  const out: OverdueWorkoutDay[] = [];
  for (const t of tasks) {
    const iso = fromDateColumn(t.dueDate);
    // Same rule the dashboard uses: once a missed workout ages past the overdue
    // window it has cleared (its weekday came around again), so drop it.
    if (daysBetween(iso, beforeISO) > stale.workoutOverdueDays) continue;
    if (seen.has(iso)) continue;
    seen.add(iso);
    // One rule for a day, on time or late (0.924.0), the one that settles its
    // workout task: late until everything planned (lifts, warm-up, cardio) is
    // done or skipped. A rest day, or a plain "I worked out", closes it.
    if (await closedDay(userId, iso)) continue;
    const progress = await loadDayPlanProgress(userId, iso);
    if (progress.planCount === 0 || progress.done) continue;
    // Late only until it comes back up (0.924.1): then it's missed, as after
    // a new program or cycle.
    if (await nowMissed(userId, iso, progress.openKeys, beforeISO)) continue;
    // Every lifting entry, logged ones too, and Lift more's: its page shows the whole day.
    const workouts = (await loadTodayPlannedWorkouts(userId, iso, { withExtras: true })).filter((w) => w.exercises.length > 0);
    out.push({ date: iso, workouts });
  }
  return out;
}

/** Just the dates of a person's overdue workouts (a scheduled workout whose
 *  exercises weren't logged), newest-missed last. The web has the weekly plan,
 *  so it renders each day's plan itself. */
export async function loadOverdueWorkoutDates(
  userId: string,
  beforeISO: string,
): Promise<string[]> {
  const days = await loadOverdueWorkoutDays(userId, beforeISO);
  return days.map((d) => d.date);
}

// ---------------------------------------------------------------------------
// The day page (web): one movement's sets, the day's state, the week strip.

export type MovementSetRow = {
  weight: number | null;
  reps: number | null;
  seconds: number | null;
  /** A Max test single tried and not made (0.928.0); only when true. */
  missed?: boolean;
};

export type MovementLog = {
  /** The day's sets for this planned movement (or its swap), in order. */
  sets: MovementSetRow[];
  /** When the day's sets were logged with a swap: what was done instead. */
  loggedAs: { poolExerciseId: string; name: string } | null;
  /** The most recent earlier day with sets for the movement being done. */
  last: { date: string; sets: MovementSetRow[]; effort?: string | null } | null;
  skipped: boolean;
  /** Best weight at each rep count before this day, for the movement being
   *  done (records.ts repRecords); the logger shows a few and marks new bests. */
  records: RepRecord[];
  /** A hold's longest time before this day, seconds (0.929.0), or null:
   *  the logger shows it and marks a longer hold a new best. */
  bestSeconds: number | null;
  /** How it felt and anything that hurt, once answered (v0.610). */
  feedback: { effort: string | null; hurt: string | null } | null;
  /** The sets to aim for, when the planned movement has a set scheme (a
   *  program wrote it): these fill the greyed hints in place of last time
   *  (v0.611). Weights can be null: last time's fills those. */
  target: {
    /** "Strength waves · Week 2 of 4", or just the scheme without a program. */
    title: string;
    /** "↑ 5 from cycle 1" (v0.748): a main lift raised for this cycle. */
    up?: string;
    /** "Work up to a top set", "3 × 8–12". */
    scheme: string;
    /** `pct`: a 5/3/1 set's share of the training max (v0.619). */
    sets: { weight: number | null; reps: number; seconds?: number; top?: boolean; pct?: number; plus?: boolean; warmup?: boolean; supplemental?: boolean; attempt?: boolean }[];
  } | null;
  /** One suggestion card for this movement, or null (v0.612). */
  suggestion: Suggestion | null;
  /** Heaviest weight in the last two weeks before today: a set more than 10%
   *  over it gets a note (suggest.ts bigJump). */
  recentTop: number | null;
  /** The movement being done, and its how-to for ⓘ (v0.613). */
  name: string;
  about: string | null;
  /** What the reps field counts, when not reps: "yd" / "m" for a carry (v0.640). */
  repsUnit?: string | null;
  /** A timed hold with a weight in hand (v0.677.1): the weight's unit; each
   *  set takes a weight beside its time. Null otherwise. */
  holdUnit?: string | null;
  /** A weighted hold's newest weight before today (v0.864), to fill in like
   *  the time even when last time's sets had none. */
  holdWeight?: number | null;
  /** Done a side at a time, a set per side (v0.642): its timer switches sides. */
  sides?: boolean;
  /** Pyramid holds (v0.888): each rep's seconds, and how the sides go
   *  (v0.890) — "alternate" (one hold at a time, switching every hold: the
   *  curl-up's bent knee), "each" (both sides every rep, switching every
   *  hold: bird dog), "block" (the set on one side, then the other: side
   *  plank) or null. The guided timer runs the day's pyramid movements one
   *  at a time. Absent when not a pyramid. */
  pyramid?: { hold: number; side: import("@/lib/workouts/pyramid").PyramidSide } | null;
  /** Sets on a clock (Simple & Sinister, v0.901): one set every `every`
   *  seconds, hands switching each set; the guided timer runs the day's
   *  clocked movements one after another, a minute's rest between. */
  interval?: { every: number; reps: number } | null;
  /** The order its workout is done in (v0.893): "pairs" or "circuit" (its
   *  plan's rotation workout), null for straight sets. The app lays the
   *  day's sets out in that order. */
  flow?: import("@/lib/workouts/core-library").WorkoutFlow | "density" | null;
  /** Loaded on a bar (v0.791), from the movement's equipment: "barbell" or
   *  "ez". Its set rows offer the plate calculator in place of remove. */
  bar?: "barbell" | "ez" | null;
};

/** The bar a movement is loaded on (v0.791): its equipment keys, else the
 *  library movement of the same name, else its name (v0.904.3: a movement
 *  someone added as "ez bar skull crusher" has no equipment, and its sets
 *  had no plate calculator). */
export function barOf(equipment: string | null | undefined, name?: string | null): "barbell" | "ez" | null {
  const fromKeys = (eq: string | null | undefined) => {
    const keys = (eq ?? "").split(",").map((k) => k.trim().toLowerCase());
    if (keys.includes("ez_bar")) return "ez" as const;
    if (keys.includes("barbell")) return "barbell" as const;
    return null;
  };
  const own = fromKeys(equipment);
  // Equipment entered and no bar in it: not on a bar, whatever the name.
  if (own || !name || (equipment ?? "").trim()) return own;
  const lib = libraryEntryByName(name);
  if (lib) return fromKeys(lib.equipment.join(","));
  if (/\bez[ -]?bar\b|\bez\b/i.test(name)) return "ez";
  if (/\bbarbell\b/i.test(name)) return "barbell";
  return null;
}

/** The day's sets with its missed singles (0.928.0) back in their places. */
async function withMissed(
  userId: string,
  day: Date,
  slotId: string,
  sets: { weight: number | null; reps: number | null; seconds: number | null; setNumber: number }[],
): Promise<MovementSetRow[]> {
  const missed = (await prisma.missedSet.findMany({
    where: { userId, date: day, slot: slotId },
    select: { position: true, weight: true },
  })) as { position: number; weight: number }[];
  if (missed.length === 0) return sets.map(setRow);
  const all = [
    ...sets.map((s, i) => ({ at: s.setNumber || i + 1, row: setRow(s) })),
    ...missed.map((m) => ({ at: m.position, row: { weight: m.weight, reps: null, seconds: null, missed: true } as MovementSetRow })),
  ];
  return all.sort((a, b) => a.at - b.at).map((x) => x.row);
}

const setRow = (s: { weight: number | null; reps: number | null; seconds: number | null; missed?: boolean }): MovementSetRow => ({
  weight: s.weight,
  reps: s.reps,
  seconds: s.seconds,
  ...(s.missed ? { missed: true } : {}),
});

/**
 * Everything the set logger needs for one planned movement on a day. `doing`
 * is the movement whose history fills the hints: the planned one, or a swap
 * chosen today; when omitted, a swap already logged for the day is used.
 */
export async function loadMovementLog(
  userId: string,
  dateISO: string,
  slotId: string,
  doing?: string | null,
  /** Opened from the month's test card (v0.707): last time is the last test. */
  test = false,
): Promise<MovementLog> {
  const day = toDateColumn(dateISO);
  const [daySets, skip] = (await Promise.all([
    prisma.sessionSet.findMany({
      where: {
        session: { userId, date: day, isRest: false },
        OR: [{ poolExerciseId: slotId, swappedFromId: null }, { swappedFromId: slotId }],
      },
      orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
      select: {
        poolExerciseId: true,
        weight: true,
        reps: true,
        seconds: true,
        setNumber: true,
        poolExercise: { select: { name: true } },
      },
    }),
    prisma.workoutMovementSkip.findFirst({
      where: { userId, date: day, slot: slotId },
      select: { slot: true },
    }),
  ])) as [
    {
      poolExerciseId: string | null;
      weight: number | null;
      reps: number | null;
      seconds: number | null;
      setNumber: number;
      poolExercise: { name: string } | null;
    }[],
    { slot: string } | null,
  ];
  const swapped = daySets.find((s) => s.poolExerciseId && s.poolExerciseId !== slotId);
  let loggedAs = swapped
    ? { poolExerciseId: swapped.poolExerciseId as string, name: swapped.poolExercise?.name ?? "" }
    : null;
  // Nothing logged yet on a hurt day: the stand-in picked for this slot opens
  // as the swap (v0.675); Undo swap goes back to the planned movement.
  if (!loggedAs && !doing && daySets.length === 0) {
    const adj = await dayAdjust(userId, dateISO);
    const s = adj?.mode === "hurt" ? adj.swaps?.find((x) => x.from === slotId) : undefined;
    if (s) loggedAs = { poolExerciseId: s.to, name: s.name };
  }
  const movement = doing || loggedAs?.poolExerciseId || slotId;

  // Regular days skip tests (v0.863.1): the Isometric holds' and plank's monthly
  // max hold, and a program's test week, aren't "last time" for 3 sets of
  // dead hangs. Targets come from the last regular day too.
  // Lighter days (v0.876) are skipped the same way: a Sick day's sets aren't
  // "last time" for the next full day's weights.
  const testDays = test
    ? new Set<string>()
    : new Set<string>([
        ...((await testDaysFor(userId, [movement], day, (await dayIntentFor(userId, dateISO)) !== "TEST")).get(movement) ?? []),
        ...(await lightDaysFor(userId, null, dateISO)),
      ]);
  const prior =
    ((
      (await prisma.sessionSet.findMany({
        where: { poolExerciseId: movement, session: { userId, isRest: false, date: { lt: day } } },
        orderBy: { session: { date: "desc" } },
        take: 300,
        select: { session: { select: { date: true } } },
      })) as { session: { date: Date } }[]
    ).find((r) => !testDays.has(fromDateColumn(r.session.date))) ?? null);
  // "Last time" in a program (v0.859.1): the last time this same week of the
  // program was done (5/3/1 week 2 shows the last week 2, not last week's 5s),
  // so it shows progress through the program. The newest day still drives
  // the targets below; with no matching week yet it falls back to the newest.
  const sameWeek = test ? null : await sameProgramWeekDate(userId, dateISO, slotId, movement, day, testDays);
  const shown = sameWeek ?? prior?.session.date ?? null;
  let latestSets: MovementSetRow[] = [];
  let last: MovementLog["last"] = null;
  const lastTest = test && movement === slotId ? (await lastTestsFor(userId, [movement], day)).get(movement) : undefined;
  if (test && movement === slotId) {
    // The test is measured against the last test, not the last regular set.
    if (lastTest) last = { date: lastTest.date, sets: lastTest.sets.map(setRow) };
  } else if (prior && shown) {
    const setsOn = async (date: Date) =>
      ((await prisma.sessionSet.findMany({
        where: { poolExerciseId: movement, session: { userId, isRest: false, date } },
        orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
        select: { weight: true, reps: true, seconds: true },
      })) as { weight: number | null; reps: number | null; seconds: number | null }[]).map(setRow);
    latestSets = await setsOn(prior.session.date);
    last = {
      date: fromDateColumn(shown),
      sets: shown.getTime() === prior.session.date.getTime() ? latestSets : await setsOn(shown),
    };
  }
  // How that day felt (v0.862): "Last: Dec 1 · Solid".
  if (last) {
    const felt = (await prisma.workoutFeedback.findFirst({
      where: { userId, date: toDateColumn(last.date), slot: { in: [slotId, movement] } },
      select: { effort: true },
    })) as { effort: string | null } | null;
    last.effort = felt?.effort ?? null;
  }
  const [earlier, fb] = (await Promise.all([
    bestByReps(userId, movement, dateISO),
    prisma.workoutFeedback.findUnique({
      where: { userId_date_slot: { userId, date: day, slot: slotId } },
      select: { effort: true, hurt: true },
    }),
  ])) as [
    { weight: number | null; reps: number | null; session: { date: Date } }[],
    { effort: string | null; hurt: string | null } | null,
  ];
  const records = repRecords(
    earlier.map((s) => ({ weight: s.weight, reps: s.reps, date: fromDateColumn(s.session.date) })),
  );
  // How last time felt (v0.665): only Easy steps a companion lift's weight up (v0.694).
  const fbDate = test ? (last ? toDateColumn(last.date) : null) : (prior?.session.date ?? null);
  const lastFb = fbDate
    ? ((await prisma.workoutFeedback.findFirst({
        where: { userId, date: fbDate, slot: { in: [slotId, movement] } },
        select: { effort: true },
      })) as { effort: string | null } | null)
    : null;
  let target = await movementTarget(
    userId,
    dateISO,
    slotId,
    movement,
    test ? (last?.sets ?? []) : latestSets,
    records,
    lastFb?.effort ?? null,
  );
  // Short on time without room for them, or sick: no extra sets after the
  // main sets (v0.658). The warm-up sets always stay.
  const adj = await dayAdjust(userId, dateISO);
  if (target && adj && ((adj.mode === "time" && !adj.supp) || adj.mode === "sick")) {
    target = { ...target, sets: target.sets.filter((x) => !x.supplemental) };
  }
  const [dayLight, poolRow, units] = await Promise.all([
    dayLightFactor(userId, dateISO),
    prisma.poolExercise.findUnique({
      where: { id: movement },
      select: { muscleGroup: true, name: true, about: true, pattern: true, equipment: true },
    }) as Promise<{
      muscleGroup: string | null;
      name: string;
      about: string | null;
      pattern: string | null;
      equipment: string | null;
    } | null>,
    loadWeightUnits(),
  ]);
  // Lighter legs for a game (v0.676): only the leg lifts drop, and (v0.876)
  // never a program's own lift: its sets stay as the program wrote them.
  const legsLight =
    adj?.mode === "legs" && poolRow && loadsArea("LEGS", poolRow.name, poolRow.muscleGroup)
      ? !(await plannedSlotFor(userId, dateISO, slotId))?.programRole
      : false;
  const light = dayLight ?? (legsLight ? ADJUST_FACTOR.legs : null);
  const unit = (poolRow?.muscleGroup && units[poolRow.muscleGroup as MuscleGroup]) || "lb";
  // A carry logs the weight and the distance walked (v0.640): the reps field
  // is yards (metres in metric).
  // A shuttle carry (v0.732): lengths of the garage, down and back.
  const repsUnit = isShuttle(poolRow) ? "lengths" : isCarry(poolRow) ? (unit === "kg" ? "m" : "yd") : null;
  if (repsUnit && target && !/[a-z]$/i.test(target.scheme)) target = { ...target, scheme: `${target.scheme} ${repsUnit}` };
  // Pyramid holds (v0.888): a set a rung, not a set a side; say how the
  // sides go ("each side", "switch legs halfway").
  const plannedScheme = parseScheme((await plannedSlotFor(userId, dateISO, slotId))?.scheme);
  const pyramid = plannedScheme?.kind === "PYRAMID";
  const pyramidText = pyramid ? pyramidSideText(pyramidSide(poolRow?.name ?? "")) : "";
  if (target && pyramidText && !target.scheme.includes(pyramidText)) target = { ...target, scheme: `${target.scheme} ${pyramidText}` };
  // Both sides in each set (v0.834): say so.
  if (target && !pyramid && poolRow && worksEachSide(poolRow.name) && !/each side/i.test(target.scheme)) {
    target = { ...target, scheme: `${target.scheme} each side` };
  }
  // A lighter day (a suggestion answered): today's targets, or last time's
  // sets, at 80% (90% easing back in), in place of the usual hints.
  if (light && !pyramid) {
    const base =
      target?.sets ??
      (last?.sets ?? [])
        .filter((s) => s.weight != null)
        .map((s) => ({ weight: s.weight, reps: s.reps ?? 0 }));
    if (base.length > 0) {
      target = {
        title: target?.title ?? "",
        scheme: `Lighter today · ${Math.round(light * 100)}%`,
        sets: base.map((s) => ({ ...s, weight: s.weight != null ? roundLoad(s.weight * light, unit) : null })),
      };
    }
  }
  const { suggestion, recentTop } = await movementSuggestionFor({ userId, dateISO, slot: slotId, movement });
  return {
    bar: barOf(poolRow?.equipment, poolRow?.name),
    sets: await withMissed(userId, day, slotId, daySets),
    loggedAs,
    last,
    skipped: !!skip,
    records,
    bestSeconds: await longestHold(userId, movement, day),
    feedback: fb ? { effort: fb.effort, hurt: fb.hurt } : null,
    target,
    // A max test (v0.868): how it runs, and safety first, until it's read.
    suggestion: target?.title === "Max test" ? await maxTestCard(userId, dateISO, slotId, poolRow?.name ?? "", lowerOf(poolRow)) ?? suggestion : suggestion,
    recentTop,
    name: poolRow?.name ?? "",
    // Dumbbells and kettlebells: the ⓘ says the weight is one bell's (v0.648).
    about: aboutWithBellNote(poolRow?.about ?? null, poolRow?.name ?? "", poolRow?.equipment),
    repsUnit,
    holdUnit: isWeightedHold(poolRow) ? unit : null,
    holdWeight: isWeightedHold(poolRow)
      ? ((
          (await prisma.sessionSet.findFirst({
            where: { poolExerciseId: movement, weight: { gt: 0 }, session: { userId, isRest: false, date: { lt: day } } },
            orderBy: [{ session: { date: "desc" } }, { setNumber: "desc" }],
            select: { weight: true },
          })) as { weight: number | null } | null
        )?.weight ?? null)
      : null,
    sides: !pyramid && switchesSides(poolRow?.name ?? ""),
    pyramid: plannedScheme?.kind === "PYRAMID" ? { hold: plannedScheme.hold, side: pyramidSide(poolRow?.name ?? "") } : null,
    interval: plannedScheme?.kind === "INTERVAL" ? { every: plannedScheme.every, reps: plannedScheme.reps } : null,
    flow: await slotFlow(userId, dateISO, slotId),
  };
}

/** A shuttle carry (v0.732): logged as weight and lengths of the garage. */
export const isShuttle = (p: { name?: string } | null | undefined) => !!p && /shuttle carry/i.test(p.name ?? "");

/** A loaded carry (suitcase, farmer, overhead…): logged as weight and distance. */
// A farmer hold (v0.809) is a hold, timed: only a carry walks a distance.
export const isCarry = (p: { pattern?: string | null; name?: string } | null | undefined) =>
  !!p && /\bcarry\b|farmer/i.test(p.name ?? "") && !/\bhold\b/i.test(p.name ?? "");

/** A planned movement's targets for a day, from its set scheme and the
 *  person's program (v0.611). Null when the movement has no scheme. */
/**
 * The newest earlier day this movement was done in the same week of the same
 * program run as `dateISO` (v0.859.1), or null: not in a program of more than
 * one week, or no such day yet this run.
 */
async function sameProgramWeekDate(
  userId: string,
  dateISO: string,
  slotId: string,
  movement: string,
  day: Date,
  skip: Set<string> = new Set(),
): Promise<Date | null> {
  const planned = await plannedSlotFor(userId, dateISO, slotId);
  const scheme = parseScheme(planned?.scheme);
  if (!planned || !scheme) return null;
  const actives = planned.programRole ? await loadActivePrograms(userId) : [];
  const active = actives.find((a) => a.id === planned.programId) ?? actives[0] ?? null;
  const fromProgram = active && planned.programRole ? active : null;
  const handWave = !fromProgram && scheme.kind === "WAVE" && scheme.start ? scheme.start : null;
  const program: Program | null = fromProgram?.program ?? (handWave ? HAND_WAVE : null);
  const start = fromProgram?.blockStartedOn ?? handWave;
  if (!program || !start || program.weeks <= 1) return null;
  const holds = fromProgram?.holds ?? [];
  const week = programWeek(program, start, dateISO, holds);
  const rows = (await prisma.sessionSet.findMany({
    where: { poolExerciseId: movement, session: { userId, isRest: false, date: { lt: day, gte: toDateColumn(start) } } },
    orderBy: { session: { date: "desc" } },
    take: 400,
    select: { session: { select: { date: true } } },
  })) as { session: { date: Date } }[];
  for (const r of rows) {
    if (skip.has(fromDateColumn(r.session.date))) continue;
    if (programWeek(program, start, fromDateColumn(r.session.date), holds) === week) return r.session.date;
  }
  return null;
}

/** The most reps in one set of a movement in the 8 weeks before a day (v0.901). */
async function bestSetReps(userId: string, movement: string, beforeISO: string): Promise<number | null> {
  const row = (await prisma.sessionSet.findFirst({
    where: {
      poolExerciseId: movement,
      reps: { not: null },
      session: { userId, isRest: false, date: { gte: toDateColumn(addDays(beforeISO, -56)), lt: toDateColumn(beforeISO) } },
    },
    orderBy: { reps: "desc" },
    select: { reps: true },
  })) as { reps: number | null } | null;
  return row?.reps ?? null;
}

/** The newest `count` sessions' sets of a movement since a day, before
 *  another, newest first (v0.898). */
async function recentSessionSets(userId: string, movement: string, sinceISO: string, beforeISO: string, count: number): Promise<LastSet[][]> {
  const rows = (await prisma.sessionSet.findMany({
    where: { poolExerciseId: movement, session: { userId, isRest: false, date: { gte: toDateColumn(sinceISO), lt: toDateColumn(beforeISO) } } },
    orderBy: [{ session: { date: "desc" } }, { setNumber: "asc" }],
    take: 200,
    select: { weight: true, reps: true, session: { select: { date: true } } },
  })) as { weight: number | null; reps: number | null; session: { date: Date } }[];
  const byDay = new Map<string, LastSet[]>();
  for (const r of rows) {
    const d = fromDateColumn(r.session.date);
    if (!byDay.has(d)) {
      if (byDay.size >= count) break;
      byDay.set(d, []);
    }
    byDay.get(d)!.push({ weight: r.weight, reps: r.reps });
  }
  return [...byDay.values()];
}

export async function movementTarget(
  userId: string,
  dateISO: string,
  slotId: string,
  movement: string,
  lastSets: MovementSetRow[],
  records: RepRecord[],
  /** How the movement felt last time (EASY steps a companion lift up). */
  lastEffort: string | null = null,
): Promise<MovementLog["target"]> {
  const planned = await plannedSlotFor(userId, dateISO, slotId);
  const scheme = parseScheme(planned?.scheme);
  if (!planned || !scheme) return null;
  // The program that owns the slot (v0.749: two can run at once).
  const actives = planned.programRole || planned.programId ? await loadActivePrograms(userId) : [];
  const active = actives.find((a) => a.id === planned.programId) ?? (planned.programRole ? actives[0] : null) ?? null;
  const fromProgram = active && planned.programRole ? active : null;
  // A new program's first session of this lift (v0.866): the starting weight
  // set at setup, until the lift has been done in the program.
  const owner = actives.find((a) => a.id === planned.programId) ?? null;
  const startAt = owner && movement === slotId ? owner.startWeights[movement] : undefined;
  const startWeight =
    startAt && startAt > 0
      ? (await prisma.sessionSet.count({
          where: {
            poolExerciseId: movement,
            session: { userId, isRest: false, date: { gte: toDateColumn(owner!.startedOn), lt: toDateColumn(dateISO) } },
          },
        })) === 0
        ? startAt
        : null
      : null;
  // A wave chosen in a plan built by hand runs its own 4 weeks from the day
  // it was chosen, with a training max from the person's best for 3+ reps.
  const handWave = !fromProgram && scheme.kind === "WAVE" && scheme.start ? scheme.start : null;
  const program: Program = fromProgram?.program ?? (handWave ? HAND_WAVE : { ...FREE_PROGRAM });
  const week = fromProgram
    ? programWeek(program, fromProgram.blockStartedOn, dateISO, fromProgram.holds)
    : handWave
      ? programWeek(program, handWave, dateISO)
      : 1;
  const role = program.days.flatMap((d) => d.roles).find((r) => r.key === planned.programRole);
  const units = await loadWeightUnits();
  const unit = units[(planned.muscleGroup ?? "CHEST") as MuscleGroup] ?? "lb";
  const bestForThree = records.filter((r) => r.reps >= 3).reduce((m, r) => Math.max(m, r.weight), 0) || null;
  // The movement actually done (a swap's own), not the slot (v0.694): its
  // body part sets the step (a fly in the Hinge slot steps like a fly), and
  // dumbbells and kettlebells step to the sizes the household has.
  const moveRow = (await prisma.poolExercise.findUnique({
    where: { id: movement },
    select: { name: true, muscleGroup: true, equipment: true },
  })) as { name: string; muscleGroup: string | null; equipment: string | null } | null;
  const moveLower = moveRow ? moveRow.muscleGroup === "LEGS" || moveRow.muscleGroup === "DEADLIFT" : !!role?.lower;
  const sizes = moveRow ? await bellSizesFor(moveRow.name, moveRow.equipment, unit) : null;
  // Odd squad (v0.732): the garage's length for a shuttle carry, and a
  // density block's first session this block (20% more reps moves it up).
  const garageFeet = scheme.kind === "CARRY" ? await loadGarageFeet() : undefined;
  const firstTotal =
    scheme.kind === "DENSITY" && fromProgram ? await firstSessionTotal(userId, movement, fromProgram.blockStartedOn, dateISO) : null;
  // Ladders hold back a week after a missed rep (v0.734).
  const ladderStep =
    scheme.kind === "LADDER" && fromProgram
      ? await ladderStepFor(userId, movement, program, fromProgram.blockStartedOn, week, dateISO, scheme.cap, fromProgram.holds)
      : undefined;
  // The Max test week (v0.869): a tested lift works up to a heavy single
  // (NSCA, from the training max, else the best recent estimate); only its
  // last singles may use fractional plates.
  if (scheme.kind === "MAX") {
    const tm = fromProgram && movement === slotId ? (fromProgram.trainingMaxes[slotId] ?? null) : null;
    const est = tm ? tm / 0.9 : (bestStrength(records.map((r) => ({ weight: r.weight, reps: r.reps, date: r.date })), dateISO)?.e1rm ?? null);
    const raw = maxTestSets(est ?? 100, moveLower, unit);
    const sets = est ? await withinPlates(raw, moveRow, unit, true) : raw.map((s) => ({ ...s, weight: null }));
    return { title: "Max test", scheme: schemeLabel(scheme), sets };
  }
  // Novice programs (v0.898): the squat's own 5 lb step, and a main lift
  // that missed reps 3 sessions in a row at one weight drops 10%.
  const ownMain = !!fromProgram && !!role?.main && movement === slotId;
  const step = ownMain && role?.smallStep ? stepFor(false, unit) : undefined;
  const misses =
    ownMain && program.deloadAfter && scheme.kind === "SAME"
      ? missesInARow(await recentSessionSets(userId, movement, fromProgram!.startedOn, dateISO, program.deloadAfter), scheme.sets, scheme.reps)
      : undefined;
  // Armstrong's training number (v0.901): the most reps in one set lately.
  const repBest = scheme.kind === "TRAIN" ? await bestSetReps(userId, movement, dateISO) : undefined;
  // PHAT (v0.903): the same lift is heavy one day and speed sets another.
  // Speed sets take a share of the heavy day's weight (the heaviest 3–5 reps
  // lately); the heavy day goes by the last session near its weight, not the
  // speed sets in between (sessions under 85% of the recent top are speed).
  let last: LastSet[] = lastSets.map((s) => ({ weight: s.weight, reps: s.reps, seconds: s.seconds }));
  let powerWeight: number | null = null;
  if (fromProgram && program.days.some((d) => d.roles.some((r) => r.scheme.kind === "SPEED"))) {
    const recent = await recentSessionSets(userId, movement, addDays(dateISO, -56), dateISO, 6);
    const tops = recent.map((s) => Math.max(0, ...s.map((x) => x.weight ?? 0)));
    const best = Math.max(0, ...tops);
    if (best > 0) {
      const heavy = recent.filter((_, i) => tops[i] >= best * 0.85);
      if (scheme.kind === "SPEED") {
        powerWeight = Math.max(0, ...heavy.flat().filter((x) => (x.reps ?? 0) >= 3 && (x.reps ?? 0) <= 5).map((x) => x.weight ?? 0)) || null;
      } else if (heavy.length > 0) {
        last = heavy[0];
      }
    }
  }
  const planned0 = targetsFor({
    program,
    week,
    scheme,
    unit,
    lower: moveLower,
    sizes,
    step,
    misses,
    repBest,
    // A swap keeps the scheme but not the planned lift's training max.
    // A 5 × 10 lift has its own (0.915.0).
    trainingMax:
      movement !== slotId
        ? null
        : fromProgram
          ? scheme.kind === "SUPP"
            ? (fromProgram.supplemental[slotId]?.tm ?? null)
            : (fromProgram.trainingMaxes[slotId] ?? null)
          : handWave && bestForThree
            ? trainingMaxFrom(bestForThree, unit)
            : null,
    last,
    powerWeight,
    bestForThree,
    // Only a program's own main lift moves up by itself (v0.627), or every
    // lift of a double-progression program (the Arnold split, PHAT; v0.903).
    progress: !!fromProgram && (!!role?.main || !!program.allProgress) && movement === slotId,
    lastEasy: lastEffort === "EASY",
    main: !!role?.main,
    garageFeet,
    firstTotal,
    ladderStep,
    startWeight,
    // Its 5 × 10 is another lift's (0.915.0).
    noSupplemental: !!fromProgram && !!role?.main && Object.values(fromProgram.supplemental).some((x) => x.of === slotId),
  });
  // A barbell lift only asks for what the plates on hand make (v0.867).
  const sets = await withinPlates(planned0, moveRow, unit);
  if (sets.length === 0) return null;
  const intent = weekIntent(program, week);
  return {
    // Only a main lift says the program and week; a companion lift shows its
    // sets, and the week only when it's light or a test (v0.620).
    title:
      handWave || (fromProgram && (scheme.kind === "WAVE" || scheme.kind === "LADDER"))
        ? `${program.name} · ${weekLabel(program, week)}${fromProgram && fromProgram.cycle > 1 ? ` · Cycle ${fromProgram.cycle}` : ""}`
        : fromProgram && intent
          ? weekLabel(program, week)
          : "",
    // The success mark (v0.748): what this lift went up by for this cycle.
    ...(fromProgram && movement === slotId && (fromProgram.lastRaises[slotId] ?? 0) > 0
      ? { up: `\u2191 ${fromProgram.lastRaises[slotId]} from cycle ${fromProgram.cycle - 1}` }
      : {}),
    scheme: ODD_KINDS.has(scheme.kind)
      ? weekSchemeLabel(scheme, program, week, garageFeet, ladderStep)
      : liftIntent(program, week, { main: !!role?.main, scheme }) === "TEST"
        ? "Work up to a heavy 3"
        : schemeLabel(scheme),
    sets,
  };
}

const ODD_KINDS = new Set(["LADDER", "DENSITY", "CARRY", "CLUBS"]);

const lowerOf = (m: { muscleGroup: string | null } | null) => m?.muscleGroup === "LEGS" || m?.muscleGroup === "DEADLIFT";

/** The max test's card (v0.868; the Max test week since v0.869), until it's been read today: the NSCA
 *  rules for attempts, and for a squat or bench, pins or a spotter first. */
async function maxTestCard(userId: string, dateISO: string, slot: string, name: string, lower: boolean) {
  if (await getDayNote(userId, dateISO, DAY_NOTE.maxTest, slot)) return null;
  const pinned = /squat|bench/i.test(name);
  const drop = lower ? MAX_TEST_DROP.lower : MAX_TEST_DROP.upper;
  return {
    key: "max-test",
    title: pinned ? "Max test: set the safety pins or have a spotter" : "Max test today",
    why: `${pinned ? "Pins just under the bar's lowest point. " : ""}Rest 2–4 minutes between singles. Made one: take the next. Missed: rest, then ${drop} off. Stop at 5 attempts; only a clean rep counts.`,
    actions: [{ answer: "ready", label: pinned ? "Pins set or spotter ready" : "Ready" }],
  };
}

/** Barbell and EZ bar targets at or under what the plates on hand load
 *  (v0.867); unchanged with no plates entered or for anything else. */
async function withinPlates<T extends { weight: number | null }>(
  sets: T[],
  move: { name: string; equipment: string | null } | null,
  unit: string,
  /** A max test: fractional plates, if owned, for its last attempt. */
  fractions = false,
): Promise<T[]> {
  if (!move || unit !== "lb" || sets.every((s) => s.weight == null)) return sets;
  const eq = (move.equipment ?? "").toLowerCase();
  const ez = eq.includes("ez_bar") || /\bez\b/i.test(move.name);
  if (!ez && !eq.includes("barbell") && !/barbell/i.test(move.name)) return sets;
  const stock = await calculatorStock();
  const owned = ownedPlates(stock.plates, fractions);
  if (!owned) return sets;
  const bar = stock.bars.find((b) => b.ez === ez) ?? stock.bars[0];
  return sets.map((s) => (s.weight != null && s.weight > bar.weight ? { ...s, weight: loadableAtOrUnder(s.weight, bar.weight, owned) } : s));
}

/** A movement's total reps and top weight on its first day logged since
 *  `from` and before `before` (v0.732), or null. */
async function firstSessionTotal(
  userId: string,
  poolExerciseId: string,
  from: string,
  before: string,
): Promise<{ weight: number | null; reps: number } | null> {
  const light = await lightDaysFor(userId, from, before);
  const sets = (
    (await prisma.sessionSet.findMany({
      where: { poolExerciseId, session: { userId, isRest: false, date: { gte: toDateColumn(from), lt: toDateColumn(before) } } },
      select: { weight: true, reps: true, session: { select: { date: true } } },
    })) as { weight: number | null; reps: number | null; session: { date: Date } }[]
  ).filter((x) => !light.has(fromDateColumn(x.session.date)));
  if (sets.length === 0) return null;
  const firstDay = Math.min(...sets.map((x) => x.session.date.getTime()));
  const day = sets.filter((x) => x.session.date.getTime() === firstDay);
  const ws = day.map((x) => x.weight ?? 0).filter((w) => w > 0);
  return { weight: ws.length ? Math.max(...ws) : null, reps: day.reduce((n, x) => n + (x.reps ?? 0), 0) };
}

/** The ladder step for this week (v0.734): reps logged in each earlier
 *  program week of this block, through `ladderStepAfter`. */
async function ladderStepFor(
  userId: string,
  poolExerciseId: string,
  program: Program,
  blockStartedOn: string,
  week: number,
  before: string,
  cap?: number,
  holds: readonly Hold[] = [],
): Promise<number> {
  if (week <= 1) return 0;
  const light = await lightDaysFor(userId, blockStartedOn, before);
  const sets = (await prisma.sessionSet.findMany({
    where: { poolExerciseId, session: { userId, isRest: false, date: { gte: toDateColumn(blockStartedOn), lt: toDateColumn(before) } } },
    select: { reps: true, session: { select: { date: true } } },
  })) as { reps: number | null; session: { date: Date } }[];
  const byWeek = new Map<number, number>();
  for (const s of sets) {
    // A lighter day's reps don't count (v0.876).
    if (light.has(fromDateColumn(s.session.date))) continue;
    const w = programWeek(program, blockStartedOn, fromDateColumn(s.session.date), holds);
    if (w < week) byWeek.set(w, (byWeek.get(w) ?? 0) + (s.reps ?? 0));
  }
  return ladderStepAfter(byWeek, week, cap);
}

/** Targets for a scheme outside any program: one week, no light or test weeks. */
const FREE_PROGRAM: Program = {
  key: "",
  name: "",
  blurb: "",
  weeks: 1,
  lightWeeks: [],
  testWeeks: [],
  defaultDays: [],
  days: [],
};

export type DayMovementState = {
  /** The day's sets in a few words ("5 sets · top 185 × 1"); empty when none. */
  summary: string;
  setCount: number;
  /** Sets logged but not finished (v0.716): sets left to tick, Log not pressed. */
  open: boolean;
  skipped: boolean;
  /** Swapped for the day: the movement done instead. */
  loggedAs: string | null;
  /** The last earlier day's sets in a few words, for a movement not done yet. */
  last: string;
  /** For a monthly-test movement (v0.707): the last TEST's result in a few
   *  words ("" when there's none). The test card shows this, not `last`. */
  lastTest: string;
};

export type DayLogState = {
  /** Keyed by planned movement (pool exercise id). */
  movements: Record<string, DayMovementState>;
  /** Program lifts done together today (v0.894): opening one opens them all,
   *  laid out in the order they're done. */
  flows?: import("@/lib/workouts/program-flow-run").DayFlow[];
  /** Planned workouts done for the day (planDone), by planned workout id. */
  doneWorkouts: string[];
  /** Workout-level skips ("plan:<id>"). */
  skippedPlans: string[];
  /** Names of the day's sessions, for plans that log with no movement. */
  sessionNames: string[];
  /** Any cardio logged that day: what makes a Cardio plan done (v0.615).
   *  Since 0.924.0 also cardio that covered it (cardioCover). */
  cardioLogged: boolean;
  /** The cardio from another day that covered this day's (0.924.0). */
  cardioCoveredBy: { name: string; date: string } | null;
  /** Any conditioning logged that day: what makes a "pick on the day"
   *  Conditioning plan done (v0.617). */
  hiitLogged: boolean;
  rested: boolean;
  /** The plan makes this weekday a rest day (v0.646). */
  restPlanned: boolean;
  /** The person's program and its week on this day, if one is running (v0.611). */
  program: ProgramInfo | null;
  /** On a program day, the page title the home card uses: the program and the
   *  day's main lift ("5/3/1 · Bench press") (v0.626); a past day whose plan has
   *  changed since, the program and what was logged ("5/3/1 · Legs") (v0.627).
   *  Null off a program. */
  programTitle: string | null;
  /** What was logged, as a title: the main work and conditioning, else cardio,
   *  else a warm-up ("Hockey game · Back") (v0.627). Empty when nothing was. */
  loggedTitle: string;
  /** The day's suggestion card, at most one (v0.612). */
  suggestion: Suggestion | null;
  /** Today was made lighter: the share of the usual weights. */
  light: number | null;
  /** The plan entries in effect that day (an entry made later wasn't part of
   *  a past day), by id (v0.623). */
  planIds: string[];
  /** What was logged that day outside those plans — an older plan, a one-off
   *  — so a past day always shows what was done (v0.623). Cardio and
   *  conditioning are left out: their own cards show them. */
  loggedOther: LoggedOther[];
  /** Walks, runs, rucks and hikes tracked in the app and trip days (v0.813):
   *  listed with the day's workouts, done, in the cardio color. */
  tracked: TrackedItem[];
  /** Anything at all logged that day (not a rest). */
  /** Areas marked sore (v0.675): Adjust today opens Hurt on the first. */
  sore: string[];
  /** "Workouts paused · Sick through Fri, Nov 14" (v0.678), or null. */
  paused: string | null;
  /** The weekday this day traded plans with this week (v0.677), or null. */
  swappedWith: string | null;
  loggedAny: boolean;
  /** Past rotation entries shown as the workout that day logged (v0.672). */
  asLogged?: { plannedWorkoutId: string; name: string; exercises: { poolExerciseId: string; name: string; metric: string; unit: string }[] }[];
};

/** `label` is the short name for the page title: a game's event type
 *  ("Hockey game") rather than its event title (v0.625). */
export type LoggedOther = {
  name: string;
  label: string;
  lines: { name: string; summary: string }[];
  /** A game or session confirmed from the calendar (v0.656): tap to set how
   *  hard it was, and its minutes when its event type's time varies. */
  sport?: { sessionId: string; minutes: number | null; flexTime: boolean; effort: string | null; hurt: string | null };
};

/** How a session felt, in a word, for a summary line. */
const effortWord = (e: string) => ((EFFORT_LABEL as Record<string, string>)[e] ?? e).toLowerCase();

/** The day's sessions outside its plans, by session name, each movement's
 *  sets in a few words. */
async function loggedOtherFor(
  userId: string,
  dateISO: string,
  planned: NonNullable<TodayPlanned>[],
  /** A planned rest day (v0.646): there are no Cardio or Conditioning
   *  sections to show a row or a conditioning workout, so list them too. */
  everything = false,
  /** Names of routines added to the day (v0.667), shown on their own cards. */
  alsoPlanned: string[] = [],
): Promise<{ other: LoggedOther[]; any: boolean; title: string; lifted: boolean }> {
  const rows = (await prisma.workoutSession.findMany({
    where: { userId, date: toDateColumn(dateISO), isRest: false },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      durationMin: true,
      name: true,
      category: true,
      sourceEventId: true,
      track: { select: { id: true } },
      sets: {
        orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
        select: {
          poolExerciseId: true,
          swappedFromId: true,
          weight: true,
          reps: true,
          seconds: true,
          unit: true,
          poolExercise: { select: { name: true } },
          exercise: { select: { name: true } },
        },
      },
    },
  })) as {
    id: string;
    durationMin: number | null;
    name: string | null;
    category: string | null;
    sourceEventId: string | null;
    track?: { id: string } | null;
    sets: {
      poolExerciseId: string | null;
      swappedFromId: string | null;
      weight: number | null;
      reps: number | null;
      seconds: number | null;
      unit: string | null;
      poolExercise: { name: string } | null;
      exercise: { name: string } | null;
    }[];
  }[];
  const slots = new Set(planned.flatMap((p) => p.exercises.map((e) => e.poolExerciseId)).filter(Boolean) as string[]);
  const planNames = new Set([...planned.map((p) => p.name), ...alsoPlanned].map((n) => n.slice(0, 40).toLowerCase()));
  const typeOf = await sportLabels(rows.map((r) => r.sourceEventId));
  const short = (r: (typeof rows)[number]) => {
    const name = r.name?.trim() || (r.category ? (CATEGORY_LABEL as Record<string, string>)[r.category] ?? "Workout" : "Workout");
    return (r.sourceEventId ? typeOf.get(r.sourceEventId) : undefined) ?? (r.category === "SPORT" ? "Sport" : name);
  };
  // What the day was, by what was logged (v0.627): the main work and
  // conditioning, else cardio, else a warm-up; `lifted` when weights were.
  const headline = dayLabel(rows.map((r) => ({ label: short(r), category: r.category })));
  const lifted = rows.some((r) => (r.category === "WEIGHTS" || r.category == null) && headline.used.includes("MAIN"));
  const onlyWarmup = rows.every((r) => r.category === "WARMUP");
  const labelOf = new Map<string, string>();
  const byName = new Map<string, Map<string, typeof rows[number]["sets"]>>();
  for (const r of rows) {
    if (!everything && r.category && (CARDIO_CATEGORIES.includes(r.category) || r.category === "HIIT")) continue;
    // A sport from the calendar is its own workout (v0.744), on its own page.
    if (r.sourceEventId) continue;
    // So is a tracked walk, run, ruck or hike (v0.813): `tracked` lists it.
    if (r.track) continue;
    // A warm-up isn't part of what's listed as done, unless it's all there was.
    if (r.category === "WARMUP" && !onlyWarmup) continue;
    const name = r.name?.trim() || (r.category ? (CATEGORY_LABEL as Record<string, string>)[r.category] ?? "Workout" : "Workout");
    // A workout logged from one of the day's cards (v0.834) is that card's,
    // whatever its sets: a scheduled Isometric showed twice, on its card and
    // as Additional, when some of its sets' movements didn't match the plan's.
    if (planNames.has(name.slice(0, 40).toLowerCase())) continue;
    const sets = r.sets.filter((x) => !slots.has((x.swappedFromId ?? x.poolExerciseId) ?? ""));
    if (r.sets.length > 0 && sets.length === 0) continue;
    if (!labelOf.has(name)) labelOf.set(name, short(r));
    const group = byName.get(name) ?? new Map();
    for (const x of sets) {
      const label = x.poolExercise?.name ?? x.exercise?.name ?? name;
      group.set(label, [...(group.get(label) ?? []), x]);
    }
    byName.set(name, group);
  }
  // Calendar-confirmed sessions (v0.656): minutes, how hard, and whether the
  // event type's time varies, for the Additional card's edit.
  const sportRows = rows.filter((r) => r.sourceEventId);
  const [flexRows, feel] = sportRows.length
    ? ((await Promise.all([
        prisma.event.findMany({
          where: { id: { in: sportRows.map((r) => r.sourceEventId!) } },
          select: { id: true, eventType: { select: { sportFlexTime: true } } },
        }),
        prisma.workoutFeedback.findMany({
          where: { userId, date: toDateColumn(dateISO), slot: { in: sportRows.map((r) => `sport:${r.sourceEventId}`) } },
          select: { slot: true, effort: true, hurt: true },
        }),
      ])) as [
        { id: string; eventType: { sportFlexTime: boolean } | null }[],
        { slot: string; effort: string | null; hurt: string | null }[],
      ])
    : [[], []];
  const flex = new Set(flexRows.filter((e) => e.eventType?.sportFlexTime).map((e) => e.id));
  const sportFor = (name: string): LoggedOther["sport"] => {
    const r = sportRows.find((x) => (x.name?.trim() || "") === name);
    if (!r) return undefined;
    const f = feel.find((x) => x.slot === `sport:${r.sourceEventId}`);
    return {
      sessionId: r.id,
      minutes: r.durationMin,
      flexTime: flex.has(r.sourceEventId!),
      effort: f?.effort ?? null,
      hurt: f?.hurt ?? null,
    };
  };
  const other: LoggedOther[] = [...byName.entries()].map(([name, group]) => {
    const sport = sportFor(name);
    const done = sport ? [sport.minutes ? `${sport.minutes} min` : "Done", sport.effort ? effortWord(sport.effort) : ""].filter(Boolean).join(" · ") : "Done";
    return {
      name,
      label: labelOf.get(name) ?? name,
      lines:
        group.size === 0
          ? [{ name: labelOf.get(name) ?? name, summary: done }]
          : [...group.entries()].map(([m, sets]) => ({ name: m, summary: setsSummary(sets, sets[0]?.unit ?? null) || "Done" })),
      ...(sport ? { sport } : {}),
    };
  });
  return { other, any: rows.length > 0, title: headline.label, lifted };
}


/** A program day's title, as on the home card: the program and the day's main
 *  lift ("5/3/1 · Bench press"), or just the program on a day without one. */
export async function programDayTitle(userId: string, dateISO: string, programName: string): Promise<string> {
  const t = (await loadWorkoutPlanNames(userId, dateISO)).get(await planDow(userId, dateISO));
  return t && t.startsWith(programName) ? t : programName;
}

/** The day page's state for a person and date, read in a handful of queries. */
export async function loadDayLogState(
  userId: string,
  dateISO: string,
  /** The day's plans when the caller already has them (the phone's day read). */
  plannedIn?: NonNullable<TodayPlanned>[],
): Promise<DayLogState> {
  const day = toDateColumn(dateISO);
  const [planned, sets, skips, sessions] = (await Promise.all([
    plannedIn ?? loadTodayPlannedWorkouts(userId, dateISO, { withExtras: true }),
    prisma.sessionSet.findMany({
      where: { session: { userId, date: day, isRest: false }, poolExerciseId: { not: null } },
      orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
      select: {
        poolExerciseId: true,
        swappedFromId: true,
        weight: true,
        reps: true,
        seconds: true,
        unit: true,
        poolExercise: { select: { name: true } },
      },
    }),
    prisma.workoutMovementSkip.findMany({ where: { userId, date: day }, select: { slot: true } }),
    prisma.workoutSession.findMany({ where: { userId, date: day }, select: { name: true, isRest: true, category: true } }),
  ])) as [
    NonNullable<TodayPlanned>[],
    {
      poolExerciseId: string | null;
      swappedFromId: string | null;
      weight: number | null;
      reps: number | null;
      seconds: number | null;
      unit: string | null;
      poolExercise: { name: string } | null;
    }[],
    { slot: string }[],
    { name: string | null; isRest: boolean; category: string | null }[],
  ];
  const skipped = new Set(skips.map((s) => s.slot));
  const bySlot = new Map<string, typeof sets>();
  for (const s of sets) {
    const slot = (s.swappedFromId ?? s.poolExerciseId) as string;
    const list = bySlot.get(slot) ?? [];
    list.push(s);
    bySlot.set(slot, list);
  }

  const slots = [...new Set(planned.flatMap((p) => p.exercises.map((e) => e.poolExerciseId)).filter(Boolean))];
  // Last time for each planned movement: its sets on the most recent earlier
  // day. One read over the person's history of these movements.
  const history = (slots.length
    ? await prisma.sessionSet.findMany({
        where: {
          poolExerciseId: { in: slots },
          session: { userId, isRest: false, date: { lt: day } },
        },
        orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
        select: {
          poolExerciseId: true,
          weight: true,
          reps: true,
          seconds: true,
          unit: true,
          session: { select: { date: true } },
        },
      })
    : []) as {
    poolExerciseId: string | null;
    weight: number | null;
    reps: number | null;
    seconds: number | null;
    unit: string | null;
    session: { date: Date };
  }[];
  // Not a test day (v0.863.1); the test's own line is lastTest below.
  const testDays = await testDaysFor(userId, slots as string[], day, (await dayIntentFor(userId, dateISO)) !== "TEST");
  const lastBy = new Map<string, { date: number; rows: typeof history }>();
  for (const h of history) {
    const id = h.poolExerciseId as string;
    if (testDays.get(id)?.has(fromDateColumn(h.session.date))) continue;
    const t = h.session.date.getTime();
    const cur = lastBy.get(id);
    if (!cur || t > cur.date) lastBy.set(id, { date: t, rows: [h] });
    else if (t === cur.date) cur.rows.push(h);
  }

  const planIds = [...new Set([...planned.map((p) => p.plannedWorkoutId), ...(await simplePlanIds(userId, dateISO))])];
  // The plan marks this weekday a rest day and nothing else is planned (v0.646).
  const restPlanned =
    planIds.length === 0 &&
    (await prisma.plannedWorkout.count({ where: { ...(await dayPlanWhereFor(userId, dateISO)), isRest: true } })) > 0;
  // Routines added to the day (v0.667) show on their own cards, not as extra work.
  const extraNames = (await dayExtrasFor(userId, dateISO)).filter((x) => !x.moves.length).map((x) => x.name);
  const logged = await loggedOtherFor(userId, dateISO, planned, restPlanned, extraNames);
  // The program titles only days it put work on (v0.663); a day with just
  // its own entries (a Core day beside 5/3/1) is titled by them.
  const [program, active] = await Promise.all([dayProgramInfo(userId, dateISO), programInfoFor(userId, dateISO)]);

  const tests = await lastTestsFor(userId, slots as string[], day);
  const movements: Record<string, DayMovementState> = {};
  const openSlots = new Set(planned.flatMap((p) => p.exercises.filter((e) => e.open).map((e) => e.poolExerciseId)));
  for (const slot of slots) {
    const today = bySlot.get(slot) ?? [];
    const swap = today.find((s) => s.poolExerciseId !== slot);
    const prev = lastBy.get(slot);
    movements[slot] = {
      summary: setsSummary(today, today[0]?.unit ?? null),
      setCount: today.length,
      open: today.length > 0 && openSlots.has(slot as string),
      skipped: skipped.has(slot),
      loggedAs: swap?.poolExercise?.name ?? null,
      last: prev ? setsSummary(prev.rows, prev.rows[0]?.unit ?? null) : "",
      lastTest: (() => {
        const t = tests.get(slot as string);
        return t ? setsSummary(t.sets, t.sets[0]?.unit ?? null) : "";
      })(),
    };
  }

  return {
    movements,
    flows: await (await import("@/lib/workouts/program-flow-run")).dayFlows(userId, dateISO),
    doneWorkouts: planned.filter((p) => planDone(p)).map((p) => p.plannedWorkoutId),
    skippedPlans: [...skipped].filter((s) => s.startsWith("plan:")),
    sessionNames: sessions.filter((s) => !s.isRest && s.name).map((s) => s.name as string),
    ...(await (async () => {
      const c = await cardioCover(userId, dateISO);
      return { cardioLogged: c.done, cardioCoveredBy: c.by };
    })()),
    hiitLogged: sessions.some((s) => !s.isRest && s.category === "HIIT"),
    rested: sessions.some((s) => s.isRest),
    restPlanned,
    program,
    programTitle: !program
      ? active
        ? ((await loadWorkoutPlanNames(userId, dateISO)).get(await planDow(userId, dateISO)) ?? null)
        : null
      : planIds.length === 0 && logged.lifted && logged.title
        ? `${program.name} \u00b7 ${logged.title}`
        : await programDayTitle(userId, dateISO, program.name),
    loggedTitle: logged.title,
    suggestion: await daySuggestionFor(userId, dateISO),
    light: await dayLightFactor(userId, dateISO),
    sore: (await soreSpotsFor(userId)).map((s) => s.area),
    paused: await pausedLine(userId, dateISO),
    swappedWith: swapName(await swapsFor(userId), dateISO),
    planIds,
    loggedOther: logged.other,
    tracked: await trackedItems(userId, dateISO),
    loggedAny: logged.any,
    asLogged: planned
      .filter((p) => p.asLogged)
      .map((p) => ({
        plannedWorkoutId: p.plannedWorkoutId,
        name: p.name,
        exercises: p.exercises.map((e) => ({ poolExerciseId: e.poolExerciseId, name: e.name, metric: e.metric, unit: e.unit })),
      })),
  };
}

/** Plan entries in effect that day with nothing to log by movement (Warm-up,
 *  Cardio, a one-number plan), which loadTodayPlannedWorkouts leaves out. */
/**
 * Whether a day is a rest day for the home Workouts card and the week strip
 * (v0.650): "planned" when the plan makes the weekday Rest and nothing else,
 * "skipped" when Rest / skip was pressed that day. `extraLogged` = something
 * else was logged that day (a game, a row, another workout).
 */
export async function workoutRestFor(
  userId: string,
  dateISO: string,
): Promise<{ rest: "planned" | "skipped" | null; extraLogged: boolean }> {
  const sessions = (await prisma.workoutSession.findMany({
    where: { userId, date: toDateColumn(dateISO) },
    select: { isRest: true },
  })) as { isRest: boolean }[];
  const extraLogged = sessions.some((s) => !s.isRest);
  if (sessions.some((s) => s.isRest)) return { rest: "skipped", extraLogged };
  return { rest: (await planRestDay(userId, dateISO)) ? "planned" : null, extraLogged };
}

/**
 * The day's workouts done of how many (v0.745), for the home card's "1 of 2
 * workouts": the planned workout and each sport event. A sport you didn't go
 * to isn't counted (v0.808) but stays in `items`, marked skipped (v0.810).
 * Null with fewer than two listed.
 */
export type WorkoutBlockItem = {
  /** Null for the planned workout: the caller names it from the day's title. */
  name: string | null;
  done: boolean;
  /** The day's plan (its kinds go under it on the tile, v0.805). */
  plan?: boolean;
  /** A practice or game you didn't go to (v0.810): listed, greyed, not counted. */
  skipped?: boolean;
};

export async function workoutBlocksFor(
  userId: string,
  dateISO: string,
): Promise<{ done: number; total: number; items: WorkoutBlockItem[] } | null> {
  const [allSports, progress, task] = await Promise.all([
    sportsForDay(userId, dateISO),
    loadDayPlanProgress(userId, dateISO),
    prisma.task.findFirst({
      where: { userId, category: "EXERCISE", dueDate: toDateColumn(dateISO) },
      select: { status: true },
    }) as Promise<{ status: string } | null>,
  ]);
  // An event you said you didn't go to isn't one of the day's workouts (v0.808).
  const sports = allSports.filter((x) => x.state !== "skipped");
  const planned = progress.planCount > 0;
  // Two programs that day (v0.749): each counts as its own workout.
  const progs = planned ? await dayProgramBlocks(userId, dateISO) : [];
  // A walk, run, ruck or hike tracked in the app (v0.777) is a workout of its own.
  const trackedList = await trackedItems(userId, dateISO);
  const tracked = trackedList.length;
  const total = (progs.length ? progs.length : planned ? 1 : 0) + sports.length + tracked;
  const skippedSports = allSports.filter((x) => x.state === "skipped");
  // A day that had two workouts keeps its list after one is skipped (v0.810).
  if (total + skippedSports.length < 2) return null;
  const planDone = planned && (progress.done || (task != null && task.status !== "PENDING"));
  // Skipped, not done (v0.874): still counts toward "1 of 2", but the tile
  // shows it grey and says so instead of green.
  const planSkipped = planned && !progress.done && task?.status === "SKIPPED";
  const plannedDone = progs.length ? progs.filter((b) => b.done || planDone).length : planDone ? 1 : 0;
  const done = plannedDone + sports.filter((x) => x.state !== "open").length + tracked;
  // Each workout by name (v0.798), for the home tile's list.
  const kinds = await sportLabels(allSports.map((x) => x.eventId));
  const items: WorkoutBlockItem[] = [
    ...(progs.length
      ? progs.map((b) => ({ name: b.name, done: b.done || !!planDone, plan: true, ...(planSkipped && !b.done ? { skipped: true } : {}) }))
      : planned
        ? [{ name: null, done: !!planDone, plan: true, ...(planSkipped ? { skipped: true } : {}) }]
        : []),
    ...sports.map((x) => ({ name: kinds.get(x.eventId) ?? x.title, done: x.state !== "open" })),
    // By what it was and how far (v0.813): "Walk · 2.1 mi".
    ...trackedList.map((t) => ({ name: t.name, done: true })),
    ...skippedSports.map((x) => ({ name: kinds.get(x.eventId) ?? x.title, done: false, skipped: true })),
  ];
  return { done, total, items };
}

/** The plan has a workout (not Rest) on this weekday. */
async function planWorkDay(userId: string, dateISO: string): Promise<boolean> {
  return (await prisma.plannedWorkout.count({ where: { ...(await dayPlanWhereFor(userId, dateISO)), isRest: false } })) > 0;
}

/** The plan makes this weekday Rest and plans nothing else on it. */
async function planRestDay(userId: string, dateISO: string): Promise<boolean> {
  const [restRows, workRows] = await Promise.all([
    prisma.plannedWorkout.count({ where: { ...(await dayPlanWhereFor(userId, dateISO)), isRest: true } }),
    prisma.plannedWorkout.count({ where: { ...(await dayPlanWhereFor(userId, dateISO)), isRest: false } }),
  ]);
  return restRows > 0 && workRows === 0;
}

async function simplePlanIds(userId: string, dateISO: string): Promise<string[]> {
  const rows = (await prisma.plannedWorkout.findMany({ where: await dayPlanWhereFor(userId, dateISO), select: { id: true } })) as {
    id: string;
  }[];
  return rows.map((r) => r.id);
}

export type WeekStripDay = {
  date: string;
  task: "PENDING" | "COMPLETE" | "SKIPPED" | null;
  rested: boolean;
  logged: boolean;
  /** The plan makes the weekday a rest day (v0.650). */
  restPlanned: boolean;
  /** The plan has a workout that weekday (v0.651): a future day reads planned. */
  planned: boolean;
  /** In a workout pause (v0.678); restPlanned is set too, for older clients. */
  paused?: boolean;
};

/** The last `days` days up to today, for the day page's week strip. */
export async function loadWeekStrip(
  userId: string,
  today: string,
  days = 8,
  /** The window's last day (v0.651): today by default; later to look ahead,
   *  earlier to look back. */
  end: string = today,
): Promise<{ days: WeekStripDay[]; overdue: string[] }> {
  const from = addDays(end, -(days - 1));
  const [tasks, sessions, overdue] = (await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        category: "EXERCISE",
        dueDate: { gte: toDateColumn(from), lte: toDateColumn(end) },
      },
      select: { dueDate: true, status: true },
    }),
    prisma.workoutSession.findMany({
      where: { userId, date: { gte: toDateColumn(from), lte: toDateColumn(end) } },
      select: { date: true, isRest: true },
    }),
    loadOverdueWorkoutDates(userId, today),
  ])) as [
    { dueDate: Date; status: string }[],
    { date: Date; isRest: boolean }[],
    string[],
  ];
  const taskBy = new Map(tasks.map((t) => [fromDateColumn(t.dueDate), t.status]));
  const dates = Array.from({ length: days }, (_, i) => addDays(from, i));
  const [restPlan, workPlan, pauses] = await Promise.all([
    Promise.all(dates.map((d) => planRestDay(userId, d))),
    Promise.all(dates.map((d) => planWorkDay(userId, d))),
    workoutPausesFor(userId, from),
  ]);
  // A paused day (v0.678) reads as a rest day, ahead or behind.
  const paused = pausedDays(pauses, from, end);
  const out: WeekStripDay[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const own = sessions.filter((s) => fromDateColumn(s.date) === date);
    const status = taskBy.get(date);
    out.push({
      date,
      task: status === "PENDING" || status === "COMPLETE" || status === "SKIPPED" ? status : null,
      rested: own.some((s) => s.isRest),
      logged: own.some((s) => !s.isRest),
      restPlanned: restPlan[i] || paused.has(date),
      planned: workPlan[i] && !paused.has(date),
      paused: paused.has(date),
    });
  }
  return { days: out, overdue };
}

export type TrainingWeek = {
  /** Sunday the week starts on. */
  start: string;
  /** Days with something logged (not rest). */
  days: number;
  sets: number;
  /** Minutes where recorded: a session's duration, or timed sets. */
  minutes: number;
  /** Every workout due was done or excused (weeksInARow's rule). */
  trained: boolean;
  /** Workouts and parts of each kind (v0.744; days of each kind before): a
   *  day's lifting, core, holds, conditioning, cardio and mobility count once
   *  each, every sport event counts. "other" is mobility and stretching;
   *  warm-ups never count. */
  kinds: { lift: number; core: number; iso: number; cardio: number; conditioning: number; sport: number; other: number };
  /** Workout days the plan had that week (the day's workout tasks). */
  planned: number;
  /** v0.745: planned parts plus sport events (plannedLine); null before
   *  parts were saved. The chart's Planned line. */
  plannedParts: number | null;
  /** Sunday to Saturday (v0.671): what each day held, for the week's detail. */
  dayList: TrainingDay[];
};

export type TrainingDay = {
  date: string;
  kinds: ("lift" | "core" | "iso" | "cardio" | "conditioning" | "sport" | "other")[];
  /** A few words: "Legs, Back", "Row", "Hockey", "Planned", "Missed". */
  label: string;
  status: "done" | "planned" | "missed" | "rest" | null;
  /** Done on a later day (0.930.0): This week draws a red outline. Only when true. */
  late?: boolean;
};

type DayKind = TrainingDay["kinds"][number];
const KIND_ORDER: DayKind[] = ["lift", "core", "iso", "conditioning", "cardio", "sport", "other"];

// --- planned parts (v0.745) ----------------------------------------------------

/**
 * How many parts the plan has on a day, counted like Weekly training's bars:
 * lifting, core, holds, conditioning, cardio and mobility once each. Warm-ups
 * and sport don't count (sport comes from the calendar).
 */
export async function plannedPartsFor(userId: string, dateISO: string): Promise<number> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { ...(await dayPlanWhereFor(userId, dateISO)), isRest: false },
    select: {
      category: true,
      muscleGroup: true,
      exercises: { select: { poolExercise: { select: { muscleGroup: true, category: true } } } },
    },
  })) as {
    category: string | null;
    muscleGroup: string | null;
    exercises: { poolExercise: { muscleGroup: string | null; category: string | null } | null }[];
  }[];
  const kinds = new Set<DayKind>();
  for (const r of rows) {
    if (r.category === "WARMUP" || r.category === "SPORT") continue;
    if (r.category === "HIIT") kinds.add("conditioning");
    else if (r.category && CARDIO_CATEGORIES.includes(r.category)) kinds.add("cardio");
    else if (r.category === "MOBILITY" || r.category === "STRETCHING") kinds.add("other");
    else if (r.category === "ISOMETRIC") kinds.add("iso");
    else if (r.exercises.length === 0) kinds.add(r.muscleGroup === "CORE" ? "core" : "lift");
    else
      for (const x of r.exercises) {
        const pe = x.poolExercise;
        if (pe?.category === "ISOMETRIC") kinds.add("iso");
        else if (pe?.category === "MOBILITY" || pe?.category === "STRETCHING") kinds.add("other");
        else if (pe?.muscleGroup === "CORE") kinds.add("core");
        else kinds.add("lift");
      }
  }
  return kinds.size;
}

/** Save the day's planned parts (v0.745), so a later plan change never
 *  rewrites the week's Planned line. Written only when it changed. */
export async function snapshotPlannedParts(userId: string, dateISO: string): Promise<void> {
  const parts = String(await plannedPartsFor(userId, dateISO));
  if ((await getDayNote(userId, dateISO, DAY_NOTE.plannedParts)) === parts) return;
  await setDayNote(userId, dateISO, DAY_NOTE.plannedParts, parts);
}

/** Today's planned parts for everyone with a plan (the task generator). */
export async function snapshotPlannedPartsAll(dateISO: string): Promise<void> {
  const users = (await prisma.plannedWorkout.findMany({ distinct: ["userId"], select: { userId: true } })) as { userId: string }[];
  for (const u of users) await snapshotPlannedParts(u.userId, dateISO);
}

/**
 * Each week's Planned line (v0.745): saved planned parts plus the sport events
 * on the calendar. This week fills the days to come from the plan; an earlier
 * week with nothing saved is null (no line).
 */
async function plannedLine(userId: string, today: string, starts: string[]): Promise<(number | null)[]> {
  const from = starts[0];
  const thisWeek = starts[starts.length - 1];
  const end = addDays(thisWeek, 6);
  const [saved, sports] = await Promise.all([
    dayNotesFor(userId, DAY_NOTE.plannedParts, { from, to: end, slot: "" }),
    sportDaysBetween(userId, from, end),
  ]);
  const byDay = new Map(saved.map((r) => [r.date, Number(r.answer) || 0]));
  const out: (number | null)[] = [];
  for (const start of starts) {
    const days = Array.from({ length: 7 }, (_, j) => addDays(start, j));
    const current = start === thisWeek;
    if (!current && !days.some((d) => byDay.has(d))) {
      out.push(null);
      continue;
    }
    let n = sports.filter((x) => x.date >= start && x.date <= days[6]).length;
    for (const d of days) {
      const v = byDay.get(d);
      n += v != null && d <= today ? v : current || d < today ? await plannedPartsFor(userId, d) : 0;
    }
    out.push(n);
  }
  return out;
}

/**
 * The last `weeks` weeks of training, oldest first, and the weeks trained in a
 * row (v0.610). Consistency, not weight: a light week or a week of skips for
 * an injury still counts.
 */
export async function loadWeeklyTraining(
  userId: string,
  today: string,
  weeks = 12,
): Promise<{ weeks: TrainingWeek[]; inARow: number }> {
  const thisWeek = startOfWeek(today);
  const from = addDays(thisWeek, -7 * (weeks - 1));
  // The run can be longer than the chart: look back a year for it.
  const runFrom = addDays(thisWeek, -7 * 51);
  const [tasks, sessions] = (await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        category: "EXERCISE",
        dueDate: { gte: toDateColumn(runFrom), lte: toDateColumn(today) },
      },
      select: { dueDate: true, status: true },
    }),
    prisma.workoutSession.findMany({
      where: { userId, isRest: false, date: { gte: toDateColumn(runFrom), lte: toDateColumn(today) } },
      select: {
        date: true,
        name: true,
        category: true,
        durationMin: true,
        sourceEventId: true,
        completedOn: true,
        sets: { select: { seconds: true, poolExercise: { select: { name: true, muscleGroup: true, category: true } } } },
      },
    }),
  ])) as [
    { dueDate: Date; status: string }[],
    {
      date: Date;
      name: string | null;
      category: string | null;
      durationMin: number | null;
      sourceEventId: string | null;
      completedOn: Date | null;
      sets: { seconds: number | null; poolExercise: { name: string; muscleGroup: string | null; category: string | null } | null }[];
    }[],
  ];
  // Days whose workout was done on a later day (0.930.0): This week outlines them.
  const doneLate = new Set(
    sessions
      .filter((s) => s.category !== "WARMUP" && s.completedOn && s.completedOn.getTime() > s.date.getTime())
      .map((s) => fromDateColumn(s.date)),
  );
  const sportName = await sportNamer(userId, sessions.filter((s) => s.category === "SPORT"));
  // What each day held (v0.744): each kind of work once a day, each sport
  // event on its own; a set's movement decides lifting, core or holds.
  const dayKinds = new Map<string, Map<DayKind, number>>();
  const dayWords = new Map<string, Map<DayKind, string[]>>();
  const taskOn = new Map<string, string>();
  for (const t of tasks) taskOn.set(fromDateColumn(t.dueDate), t.status);
  for (const s of sessions) {
    const d = fromDateColumn(s.date);
    if (s.category === "WARMUP") continue;
    const ks = dayKinds.get(d) ?? new Map<DayKind, number>();
    const words = dayWords.get(d) ?? new Map<DayKind, string[]>();
    const add = (k: DayKind, w: string) => {
      ks.set(k, k === "sport" ? (ks.get(k) ?? 0) + 1 : 1);
      const list = words.get(k) ?? [];
      if (!list.includes(w)) list.push(w);
      words.set(k, list);
    };
    if (s.category === "SPORT") add("sport", sportName(s));
    else if (s.category === "HIIT") add("conditioning", "Conditioning");
    else if (s.category && CARDIO_CATEGORIES.includes(s.category)) add("cardio", CARDIO_WORD[s.category] ?? "Cardio");
    else if (s.category === "MOBILITY" || s.category === "STRETCHING") add("other", s.category === "MOBILITY" ? "Mobility" : "Stretching");
    else if (s.sets.length === 0) add("lift", "Strength");
    else {
      for (const x of s.sets) {
        const pe = x.poolExercise;
        if (pe?.category === "ISOMETRIC") add("iso", "Holds");
        else if (pe?.category === "MOBILITY" || pe?.category === "STRETCHING") add("other", "Mobility");
        else if (pe?.muscleGroup === "CORE") add("core", "Core");
        else {
          const g = pe ? shownGroup(pe.name, pe.muscleGroup) : null;
          add("lift", (g && GROUP_WORD[g]) || "Strength");
        }
      }
      // A day's lifting is named by its groups; "Strength" only without one.
      const lift = words.get("lift");
      if (lift && lift.length > 1) words.set("lift", lift.filter((w) => w !== "Strength"));
    }
    dayKinds.set(d, ks);
    dayWords.set(d, words);
  }

  type Acc = { days: Set<string>; sets: number; minutes: number; due: number; open: number };
  const acc = new Map<string, Acc>();
  const get = (start: string) => {
    let a = acc.get(start);
    if (!a) {
      a = { days: new Set(), sets: 0, minutes: 0, due: 0, open: 0 };
      acc.set(start, a);
    }
    return a;
  };
  for (const t of tasks) {
    const d = fromDateColumn(t.dueDate);
    const a = get(startOfWeek(d));
    a.due++;
    // Today's workout can still be done; only an earlier one left pending counts.
    if (t.status === "PENDING" && d < today) a.open++;
  }
  for (const s of sessions) {
    // Counted on the day it counts for, like the task it settles.
    const d = fromDateColumn(s.date);
    const a = get(startOfWeek(d));
    a.days.add(d);
    a.sets += s.sets.length;
    const timed = s.sets.reduce((n, x) => n + (x.seconds ?? 0), 0) / 60;
    a.minutes += s.durationMin ?? Math.round(timed);
  }

  const run: { start: string; due: number; open: number; logged: boolean; current: boolean }[] = [];
  for (let start = thisWeek; start >= runFrom; start = addDays(start, -7)) {
    const a = acc.get(start);
    run.push({
      start,
      due: a?.due ?? 0,
      open: a?.open ?? 0,
      logged: (a?.days.size ?? 0) > 0,
      current: start === thisWeek,
    });
  }
  const inARow = weeksInARow(run);

  // Paused days (v0.678) read as rest, "Paused".
  const pausedSet = pausedDays(await workoutPausesFor(userId, from), from, addDays(from, 7 * weeks));
  await snapshotPlannedParts(userId, today);
  const line = await plannedLine(
    userId,
    today,
    Array.from({ length: weeks }, (_, i) => addDays(from, 7 * i)),
  );
  const out: TrainingWeek[] = [];
  for (let i = 0; i < weeks; i++) {
    const start = addDays(from, 7 * i);
    const a = acc.get(start);
    const due = a?.due ?? 0;
    const open = a?.open ?? 0;
    const logged = (a?.days.size ?? 0) > 0;
    const kinds = { lift: 0, core: 0, iso: 0, cardio: 0, conditioning: 0, sport: 0, other: 0 };
    const dayList: TrainingDay[] = [];
    for (let j = 0; j < 7; j++) {
      const date = addDays(start, j);
      const held = dayKinds.get(date) ?? new Map<DayKind, number>();
      const ks = [...held.keys()].sort((x, y) => KIND_ORDER.indexOf(x) - KIND_ORDER.indexOf(y));
      for (const k of ks) kinds[k] += held.get(k) ?? 0;
      const task = taskOn.get(date);
      const status: TrainingDay["status"] =
        ks.length > 0
          ? "done"
          : pausedSet.has(date)
            ? "rest"
            : task === "PENDING"
              ? date < today
                ? "missed"
                : "planned"
              : task === "SKIPPED"
                ? "rest"
                : // A day gone by with nothing done and nothing due (v0.753): a
                  // planned rest day, in a week the plan or a log covers.
                  date < today && (due > 0 || logged)
                  ? "rest"
                  : null;
      // Every kind named, in the bars' order (v0.744): "Chest · Row · Hockey".
      const byKind = dayWords.get(date);
      const words = ks.flatMap((k) => byKind?.get(k) ?? []);
      const label =
        ks.length > 0
          ? words.join(" · ")
          : status === "planned"
            ? "Planned"
            : status === "missed"
              ? "Missed"
              : status === "rest"
                ? pausedSet.has(date)
                  ? "Paused"
                  : "Rest"
                : "";
      dayList.push({ date, kinds: ks, label, status, ...(ks.length > 0 && doneLate.has(date) ? { late: true } : {}) });
    }
    out.push({
      start,
      days: a?.days.size ?? 0,
      sets: a?.sets ?? 0,
      minutes: Math.round(a?.minutes ?? 0),
      trained: open === 0 && (due > 0 || logged),
      kinds,
      planned: due,
      plannedParts: line[i] ?? null,
      dayList,
    });
  }
  return { weeks: out, inARow };
}

const GROUP_WORD: Record<string, string> = {
  CHEST: "Chest",
  BACK: "Back",
  SHOULDERS: "Shoulders",
  ARMS: "Arms",
  LEGS: "Legs",
  CORE: "Core",
  DEADLIFT: "Deadlift",
  LOWER_BACK: "Lower back",
  FULL_BODY: "Full body",
};
const CARDIO_WORD: Record<string, string> = { ROWING: "Row", RUNNING: "Run", RUCKING: "Ruck", CARDIO: "Cardio" };

/**
 * Rotation entries on a past day, as logged (v0.672): an entry whose rotation
 * has moved on ("Core · Rotation and power") on a day that logged another of
 * its workouts ("Core · Core strength") becomes that workout — its name and the
 * movements logged under it — so the day shows what was done and isn't overdue.
 */
async function asLoggedRotation<P extends { id: string; name: string; category: unknown; core?: unknown; exercises: unknown[] }>(
  userId: string,
  dayISO: string,
  plans: P[],
): Promise<P[]> {
  const rot = plans.filter((p) => p.core && p.name.includes(" \u00b7 "));
  if (rot.length === 0) return plans;
  const today = todayISO();
  const sessions = (await prisma.workoutSession.findMany({
    where: { userId, date: toDateColumn(dayISO), isRest: false },
    select: {
      name: true,
      category: true,
      sets: {
        orderBy: [{ setNumber: "asc" }, { createdAt: "asc" }],
        select: { poolExerciseId: true, weight: true, seconds: true, reps: true, poolExercise: { select: { name: true } } },
      },
    },
  })) as {
    name: string | null;
    category: string | null;
    sets: { poolExerciseId: string | null; weight: number | null; seconds: number | null; reps: number | null; poolExercise: { name: string } | null }[];
  }[];
  return plans.map((p) => {
    if (!rot.includes(p)) return p;
    const prefix = p.name.split(" \u00b7 ")[0] + " \u00b7 ";
    const done = sessions.find(
      (x) => x.name && x.name !== p.name && x.name.startsWith(prefix) && (x.category ?? null) === ((p.category as string | null) ?? null),
    );
    if (!done || done.sets.length === 0) {
      // Still the workout in place: without a later month's test (v0.828.1).
      const cut = withoutLaterTest(p.core as { withTest?: boolean; kind?: string }, p.exercises, dayISO, today);
      if (!cut.dropped) return p;
      return { ...p, exercises: cut.exercises, core: { ...(p.core as Record<string, unknown>), withTest: false } };
    }
    const seen = new Set<string>();
    const exercises: unknown[] = [];
    for (const st of done.sets) {
      if (!st.poolExerciseId || seen.has(st.poolExerciseId)) continue;
      seen.add(st.poolExerciseId);
      const metric = (st.seconds ?? 0) > 0 && !(st.reps && st.reps > 0) ? "DURATION" : (st.weight ?? 0) > 0 ? "WEIGHT" : "REPS";
      exercises.push({ poolExerciseId: st.poolExerciseId, metric, tracked: true, poolExercise: { name: st.poolExercise?.name ?? "" } });
    }
    // Still one rotation card, without the month's test (that was the plan's).
    const core = { ...(p.core as Record<string, unknown>), test: false, withTest: false };
    return { ...p, name: done.name as string, exercises, core, asLogged: true };
  });
}

/**
 * Goalie splits on a week with hockey (v0.844): a long session on a game day
 * is practice, and moves to another day (splits-run.ts). A day already logged
 * as something else keeps what was logged.
 */
async function withSplitsMove<P extends { id: string; name: string; core?: unknown; exercises: unknown[] }>(
  userId: string,
  dayISO: string,
  plans: P[],
): Promise<P[]> {
  if (!plans.some((p) => splitsRow(p) && !(p as { asLogged?: boolean }).asLogged)) return plans;
  const { splitsMoveOn, splitsMoveExercises } = await import("@/lib/workouts/splits-run");
  const move = await splitsMoveOn(userId, dayISO);
  if (!move) return plans;
  const exercises = await splitsMoveExercises(userId, move);
  return plans.map((p) => (p.id === move.rowId && !(p as { asLogged?: boolean }).asLogged ? { ...p, name: move.name, exercises } : p));
}

/** Rotation entries on a day still to come (v0.815.3), as `projectedRotation`. */
async function asProjectedRotation<P extends { id: string; name: string; core?: unknown; exercises: unknown[] }>(
  userId: string,
  dayISO: string,
  plans: P[],
): Promise<P[]> {
  const out: P[] = [];
  for (const p of plans) {
    if (!p.core) {
      out.push(p);
      continue;
    }
    const ids = (p.exercises as { poolExerciseId: string }[]).map((x) => x.poolExerciseId);
    const next = await projectedRotation(userId, dayISO, p.core, ids);
    out.push(next ? { ...p, name: next.name, exercises: next.exercises, core: next.core } : p);
  }
  return out;
}

/** The day's pause as a line, or null (v0.678). */
export async function pausedLine(userId: string, dateISO: string): Promise<string | null> {
  const p = await pauseOn(userId, dateISO);
  return p ? pauseText(p) : null;
}

/** Of these sessions, the ones logged for a backpacking trip day (v0.823). */
export async function tripDaySessions(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = (await prisma.backpackDay.findMany({ where: { sessionId: { in: ids } }, select: { sessionId: true } })) as {
    sessionId: string | null;
  }[];
  return new Set(rows.flatMap((r) => (r.sessionId ? [r.sessionId] : [])));
}

/** The flow of the rotation workout a slot is planned in on a day (v0.893). */
async function slotFlow(userId: string, dateISO: string, slotId: string): Promise<WorkoutFlow | "density" | null> {
  // A program's lifts done together (v0.894): 5/3/1 assistance, Odd squad's density pair.
  const { dayFlows } = await import("@/lib/workouts/program-flow-run");
  const prog = (await dayFlows(userId, dateISO)).find((f) => f.moves.some((m) => m.slot === slotId));
  // Simple & Sinister's clocked pair (v0.901) is done one movement after the other.
  if (prog) return prog.kind === "clock" ? null : prog.kind;
  const { planDow } = await import("@/lib/workouts/day-swap-run");
  const row = (await prisma.plannedExercise.findFirst({
    where: { poolExerciseId: slotId, plannedWorkout: { userId, dayOfWeek: await planDow(userId, dateISO), ...parityWhere(dateISO) } },
    select: { plannedWorkout: { select: { name: true } } },
  })) as { plannedWorkout: { name: string } } | null;
  return row ? flowFor(row.plannedWorkout.name) : null;
}
