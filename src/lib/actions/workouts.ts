"use server";

import { hittDay, hittSession, saveHitt, type HittDayEntry, type HittSession } from "@/lib/workouts/hitt-run";
import { swapOptions, swapToday, type SwapOption } from "@/lib/workouts/day-swap-options";
import { doneLateCards, lateWorkoutCards, loggedLateOn, type LateWorkoutCard } from "@/lib/workouts/late-cards";
import { previewProgramStart, type StartDay, type StartPreviewInput } from "@/lib/workouts/program-start";
import { answerMaxTest } from "@/lib/workouts/program-run";
import { answerPlateau, plateauFor, type Plateau } from "@/lib/workouts/plateau-run";
import { sportsForDay, type DaySport } from "@/lib/sport/day";
import { setUsualWorkoutTimes, setWorkoutTimeFor, usualWorkoutTimes, workoutTimeFor } from "@/lib/workouts/workout-time";
import { planDow } from "@/lib/workouts/day-swap-run";
import { cleanAdjust, CARDIO_CHOICES, TIME_CHOICES, type TimePick } from "@/lib/workouts/adjust";
import { clearAdjust } from "@/lib/workouts/suggest-run";
import {
  adjustPreview,
  adjustView,
  applyAdjust,
  shortPlanFor,
  type AdjustPreview,
  type AdjustView,
  type ShortAnswer,
} from "@/lib/workouts/adjust-run";

import { revalidatePath } from "next/cache";
import { familyWodDay, type FamilyWodDay } from "@/lib/workouts/family-wod-run";
import { logPlannedWorkout, logMovementSets, settleWorkoutTask, type MovementSetIn } from "@/lib/workouts/mark";
import { requireInteractive, requireCanActFor } from "@/lib/gate";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { setSetting, WORKOUT_OVERDUE_DAYS, WORKOUT_OVERDUE_MAX } from "@/lib/settings";
import { addDays, dayOfWeek, toDateColumn, todayISO } from "@/lib/dates";
import { STRIP_PAGES_AHEAD, STRIP_PAGES_BACK, type SectionKind } from "@/lib/workouts/blocks";
import {
  loadOverdueWorkoutDates,
  loadDayLogState,
  loadMovementLog,
  loadWeeklyTraining,
  type TrainingWeek,
  loadWeekStrip,
  type DayLogState,
  type MovementLog,
  type WeekStripDay,
  dayProgramBlocks,
  type DayProgramBlock,
} from "@/lib/queries/workout-log";
import { topSet } from "@/lib/workouts/sets";
import { loadExercisePool, type PoolEntry } from "@/lib/queries/workouts";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { poolMetrics, addPlannedFromPoolCore, setPlannedSchemeCore } from "@/lib/workouts/plan-edit";
import { setMovementFeedback, cleanEffort, cleanHurt } from "@/lib/workouts/feedback";
import { answerSuggestion } from "@/lib/workouts/suggest-run";
import { applyLibrary, calculatorStock, saveEquipment, setPoolAbout } from "@/lib/workouts/library-run";
import {
  deleteRoutine,
  routinesFor,
  saveRoutine,
  setDayWarmupSwap,
  setPlanWarmup,
  warmupsForDay,
  setSportWarmupState,
  sportDayView,
  type SportDayView,
} from "@/lib/workouts/warmup-run";
import { cleanRoutineKind, type RoutineKind, type WarmupRoutine } from "@/lib/workouts/warmup-library";
import { coreWorkoutsFor, deleteCoreWorkout, saveCoreWorkout, setCoreDay } from "@/lib/workouts/core-run";
import { rotationKindOf, type CoreWorkout } from "@/lib/workouts/core-library";
import { isSoreArea, type SoreSpot } from "@/lib/workouts/sore";
import {
  endWorkoutPause,
  isPauseReason,
  okPauseRange,
  pausesToShow,
  startWorkoutPause,
  workoutPausesFor,
  type WorkoutPauseInfo,
} from "@/lib/workouts/pause-run";
import { clearSore, markSore, soreSpotsFor } from "@/lib/workouts/sore-run";
import { cardioDay, logCardio, removeCardio, setWarmupDone, type CardioEntry, type CardioIn } from "@/lib/workouts/cardio-run";
import { loadDayOrders, orderForDay, saveDayOrder, type DayOrders } from "@/lib/workouts/day-order";
import { conditioningFor, type ConditioningPlan } from "@/lib/workouts/conditioning-run";
import {
  answerBenchmark,
  applyWodLibrary,
  benchmarkFor,
  cleanVersion,
  conditioningOnDay,
  conditioningChoices,
  logBuiltConditioning,
  logNamedConditioning,
  pickPlansFor,
  saveBuiltWorkout,
  writeConditioning,
  type BenchmarkState,
  type PickPlan,
  type WodChoice,
} from "@/lib/workouts/wod-run";
import { cleanBuilt } from "@/lib/workouts/finisher";
import {
  applyImport,
  approveSharedPlan,
  exportWorkouts,
  previewImport,
  previewSharedPlan,
  removeSharedPlan,
  sharePlan,
  sharedPlansFor,
  useSharedPlan,
  savedPlansFor,
  savePlan,
  renameSavedPlan,
  deleteSavedPlan,
  type ImportMode,
  type ImportPreview,
  type SharedPlanRow,
  type SavedPlanRow,
} from "@/lib/workouts/plan-share-run";
import type { WorkoutsFile } from "@/lib/workouts/plan-file";
import {
  concept2Day,
  connectConcept2,
  disconnectConcept2,
  syncConcept2,
  undoConcept2,
  type Concept2Day,
} from "@/lib/workouts/concept2-run";
import type { BarStock, EquipmentItem, PlateStock } from "@/lib/workouts/library";
import {
  answerInvite,
  currentExtras,
  currentSetup,
  versionsFor,
  forgetVersion,
  endProgram,
  inviteFor,
  loadProgramChoices,
  nextBlock,
  programInfoFor,
  setTrainingMax,
  startProgram,
  saveGarageFeet,
  type CurrentExtras,
  type CurrentSetup,
  type ProgramChoice,
  type ProgramInfo,
  type StartProgramInput, currentOtherDays, dayProgramInfo, alsoPrograms, setSeventhWeek, planNext } from "@/lib/workouts/program-run";
import { planSummary, type PlanSummary } from "@/lib/workouts/plan-summary";
import type { ProgramVersion } from "@/lib/workouts/program-version";
import { addDayExtra, dayExtrasFor, removeDayExtra, type DayExtraView } from "@/lib/workouts/day-extras-run";
import {
  addLiftMore,
  dismissLiftMore,
  extraLists,
  liftMoreFor,
  saveExtraList,
  type ExtraList,
  type LiftMore,
} from "@/lib/workouts/extra-lifts-run";
import { liftNext } from "@/lib/workouts/lift-next-run";
import {
  CATEGORY_LABEL,
  MUSCLE_GROUP_LABEL,
  WORKOUT_TYPE_LABEL,
  isHoldName,
  metricChoicesFor,
  poolMetricFor,
  weightUnitKey,
  type Implement,
  type Metric,
  type MuscleGroup,
  type WeightUnit,
  type WorkoutCategory,
  type WorkoutType,
} from "@/lib/workouts/catalog";
import {
  setMovementSkipped,
  setProgramDaySkipped,
  logCustomEntry,
  skipWorkoutTask,
  findOrCreateSession,
  setWorkedOut,
  setRestDay,
  logWorkoutSession,
} from "@/lib/workouts/mark";

function refresh() {
  revalidatePath("/exercise");
  revalidatePath("/admin/exercise");
  revalidatePath("/");
}

/**
 * How many days a missed workout keeps showing as overdue before it expires.
 * Clamped to 0..WORKOUT_OVERDUE_MAX; at the top of the range it lives until the
 * same weekday's workout comes due again. Household-wide.
 */
export async function setWorkoutOverdueDays(days: number): Promise<void> {
  await requireAdmin();
  const n = Math.max(0, Math.min(WORKOUT_OVERDUE_MAX, Math.round(days)));
  await setSetting(WORKOUT_OVERDUE_DAYS, String(n));
  refresh();
}

// --- admin ---------------------------------------------------------------

/** The weekly plan's start date (a future day to begin a new/edited plan on).
 *  Stored per-user in settings; empty means "active now" (default). */
export async function setWeeklyStart(userId: string, dateISO: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId) return;
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(dateISO) ? dateISO : "";
  await setSetting(`weeklyStart:${userId}`, clean);
  await generateWorkoutTasks();
  refresh();
}

/** The weekly plan's last day (v0.686), or "" for no end. After it the plan
 *  stops: no prompts, nothing overdue. */
export async function setWeeklyEnd(userId: string, dateISO: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId) return;
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(dateISO) ? dateISO : "";
  await setSetting(`weeklyEnd:${userId}`, clean);
  await generateWorkoutTasks();
  refresh();
}

/** End your own plan today (v0.747): the plan card's End. The plan stays to
 *  edit; after today it stops. */
export async function endOwnPlan(userId: string): Promise<void> {
  await setWeeklyEnd(userId, todayISO());
}

/** Pause or resume the weekly plan (so it can run alongside a rotation, or be
 *  turned off without deleting it). */
export async function setWeeklyActive(userId: string, active: boolean): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId) return;
  await setSetting(`weeklyActive:${userId}`, active ? "1" : "0");
  await generateWorkoutTasks();
  refresh();
}

export async function setWeightUnit(
  muscleGroup: MuscleGroup,
  unit: WeightUnit,
): Promise<void> {
  await requireAdmin();
  await setSetting(weightUnitKey(muscleGroup), unit === "kg" ? "kg" : "lb");
  refresh();
}

// --- exercises (per person, from the shared screen) ----------------------

export async function addExercise(
  userId: string,
  input: {
    name: string;
    category: WorkoutCategory;
    implement?: Implement | null;
    unit: string;
    metric?: Metric;
    tracked?: boolean;
  },
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  const name = input.name.trim().slice(0, 60);
  if (!userId || name.length < 1) return;

  const count = await prisma.exercise.count({ where: { userId } });
  await prisma.exercise.create({
    data: {
      userId,
      name,
      category: input.category,
      implement: input.implement ?? null,
      unit: input.unit.trim().slice(0, 8) || "lb",
      metric: input.metric ?? "WEIGHT",
      tracked: input.tracked ?? true,
      sortOrder: count,
    },
  });
  refresh();
}

export async function updateExercise(
  id: string,
  data: { name?: string; unit?: string; tracked?: boolean; implement?: Implement | null },
): Promise<void> {
  await requireInteractive();
  const ex = await prisma.exercise.findUnique({
    where: { id },
    select: { userId: true },
  });
  if (!ex) return;
  await requireCanActFor(ex.userId);
  await prisma.exercise.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim().slice(0, 60) } : {}),
      ...(data.unit !== undefined ? { unit: data.unit.trim().slice(0, 8) } : {}),
      ...(data.tracked !== undefined ? { tracked: data.tracked } : {}),
      ...(data.implement !== undefined ? { implement: data.implement } : {}),
    },
  });
  refresh();
}

export async function removeExercise(id: string): Promise<void> {
  await requireInteractive();
  const ex = await prisma.exercise.findUnique({
    where: { id },
    select: { userId: true },
  });
  if (!ex) return;
  await requireCanActFor(ex.userId);
  await prisma.exercise.update({ where: { id }, data: { isActive: false } });
  refresh();
}

/** Admin cleanup: permanently delete an exercise definition and everything
 *  under it (its schedule and any logged sets). For erroneous/test records. */
export async function adminDeleteExercise(id: string): Promise<void> {
  await requireAdmin();
  if (!id) return;
  await prisma.exercise.delete({ where: { id } }).catch(() => {});
  await generateWorkoutTasks();
  refresh();
}

// --- exercise pool (admin-managed, household-wide) -----------------------

/** Add a movement to the shared pool. Muscle group applies to weights only;
 *  duplicates (same category + name) are silently ignored. */
export async function addPoolExercise(input: {
  category: WorkoutCategory;
  name: string;
  muscleGroup?: MuscleGroup | null;
}): Promise<void> {
  await requireAdmin();
  const name = input.name.trim().slice(0, 60);
  if (!name) return;
  const muscleGroup =
    input.category === "WEIGHTS" ? input.muscleGroup ?? null : null;
  const count = await prisma.poolExercise.count({
    where: { category: input.category },
  });
  // A hold is timed from the start, so a plank never asks for weight.
  const metric: Metric | null =
    isHoldName(name) && metricChoicesFor(input.category).includes("DURATION") ? "DURATION" : null;
  await prisma.poolExercise
    .create({
      data: { category: input.category, name, muscleGroup, sortOrder: count, metric },
    })
    .catch(() => {});
  refresh();
}

/**
 * Set how a pool movement is logged (null = the category's default). Every
 * plan entry for it that was on the old setting moves to the new one; an entry
 * someone set differently keeps its own. Returns how many plan entries moved.
 */
export async function setPoolExerciseMetric(id: string, metric: Metric | null): Promise<number> {
  await requireAdmin();
  const p = await prisma.poolExercise.findUnique({
    where: { id },
    select: { category: true, metric: true },
  });
  if (!p) return 0;
  const category = p.category as WorkoutCategory;
  if (metric && !metricChoicesFor(category).includes(metric)) return 0;
  const prev = poolMetricFor(category, p.metric as Metric | null);
  const next = poolMetricFor(category, metric);
  await prisma.poolExercise.update({ where: { id }, data: { metric } });
  let moved = 0;
  if (prev !== next) {
    const r = await prisma.plannedExercise.updateMany({
      where: { poolExerciseId: id, OR: [{ metric: null }, { metric: prev }] },
      data: { metric: next },
    });
    moved = r.count;
  }
  refresh();
  return moved;
}

/** Add the movement library to the pool (all, or the picked keys) and tag
 *  matching movements (v0.613.0). */
export async function applyMovementLibrary(keys: string[] | null): Promise<{ added: number; tagged: number }> {
  await requireAdmin();
  const r = await applyLibrary(keys ? keys.slice(0, 500).map(String) : null);
  refresh();
  return r;
}

/** The household's equipment and the weights or sizes on hand. */
export async function saveHouseholdEquipment(list: EquipmentItem[]): Promise<EquipmentItem[]> {
  await requireAdmin();
  const r = await saveEquipment(list);
  refresh();
  return r;
}

/** The garage's length in feet (v0.732), for a shuttle carry's lengths. */
export async function saveGarageLength(feet: number): Promise<number> {
  await requireAdmin();
  const r = await saveGarageFeet(feet);
  refresh();
  return r;
}

/** A movement's how-to, shown behind ⓘ. Empty clears it. */
export async function setPoolExerciseAbout(id: string, about: string): Promise<void> {
  await requireAdmin();
  if (!id) return;
  await setPoolAbout(id, String(about ?? ""));
  refresh();
}

export async function renamePoolExercise(
  id: string,
  name: string,
): Promise<void> {
  await requireAdmin();
  const clean = name.trim().slice(0, 60);
  if (clean.length < 2) return;
  await prisma.poolExercise
    .update({ where: { id }, data: { name: clean } })
    .catch(() => {});
  refresh();
}

export async function deletePoolExercise(id: string): Promise<void> {
  await requireAdmin();
  if (!id) return;
  await prisma.poolExercise.delete({ where: { id } }).catch(() => {});
  refresh();
}

export async function setPoolExerciseActive(
  id: string,
  isActive: boolean,
): Promise<void> {
  await requireAdmin();
  if (!id) return;
  await prisma.poolExercise
    .update({ where: { id }, data: { isActive } })
    .catch(() => {});
  refresh();
}

// --- schedule ------------------------------------------------------------

/** Set exactly which weekdays an exercise recurs on (reconciles the rows). */
export async function setScheduleDays(
  exerciseId: string,
  userId: string,
  weekdays: number[],
  startISO?: string,
  endISO?: string | null,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  const days = [...new Set(weekdays)].filter((d) => d >= 0 && d <= 6);
  const effectiveFrom = toDateColumn(
    startISO && /^\d{4}-\d{2}-\d{2}$/.test(startISO) ? startISO : todayISO(),
  );
  const endDate =
    endISO && /^\d{4}-\d{2}-\d{2}$/.test(endISO) ? toDateColumn(endISO) : null;

  const existing = await prisma.workoutSchedule.findMany({ where: { exerciseId } });
  const have = new Set(existing.map((s) => s.dayOfWeek));

  const toAdd = days.filter((d) => !have.has(d));
  const toRemove = existing.filter((s) => !days.includes(s.dayOfWeek)).map((s) => s.id);

  if (toRemove.length > 0) {
    await prisma.workoutSchedule.deleteMany({ where: { id: { in: toRemove } } });
  }
  for (const dayOfWeek of toAdd) {
    await prisma.workoutSchedule.create({
      data: { exerciseId, userId, dayOfWeek, effectiveFrom, endDate },
    });
  }
  // Keep dates/pauses in step for the days that stayed.
  await prisma.workoutSchedule.updateMany({
    where: { exerciseId, dayOfWeek: { in: days } },
    data: { effectiveFrom, endDate, isActive: true },
  });

  await generateWorkoutTasks();
  refresh();
}

export async function pauseExercise(
  exerciseId: string,
  paused: boolean,
): Promise<void> {
  await requireInteractive();
  const pex = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    select: { userId: true },
  });
  if (!pex) return;
  await requireCanActFor(pex.userId);
  await prisma.workoutSchedule.updateMany({
    where: { exerciseId },
    data: { isPaused: paused },
  });
  await generateWorkoutTasks();
  refresh();
}

export async function setExerciseEnd(
  exerciseId: string,
  endISO: string | null,
): Promise<void> {
  await requireInteractive();
  const eex = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    select: { userId: true },
  });
  if (!eex) return;
  await requireCanActFor(eex.userId);
  const endDate =
    endISO && /^\d{4}-\d{2}-\d{2}$/.test(endISO) ? toDateColumn(endISO) : null;
  await prisma.workoutSchedule.updateMany({
    where: { exerciseId },
    data: { endDate },
  });
  await generateWorkoutTasks();
  refresh();
}

// --- logging -------------------------------------------------------------

// completeWorkoutTask, skipWorkoutTask, and findOrCreateSession now live in
// @/lib/workouts/mark (imported above) so the mobile API shares the exact same
// logic.

export type LogEntry = {
  exerciseId: string;
  weight?: number | null;
  reps?: number | null;
  distance?: number | null;
  meters?: number | null;
  seconds?: number | null;
  unit?: string | null;
  finished?: boolean;
};

export async function logSession(input: {
  userId: string;
  dateISO: string;
  entries: LogEntry[];
  finished?: boolean;
  notes?: string;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId || !/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) return;
  await logWorkoutSession(input.userId, input.dateISO, input.entries, {
    finished: input.finished,
    notes: input.notes,
  });
  refresh();
}

/** Quick yes/no with no detail: yes logs an (empty) session and completes the
 *  task; no clears the day's session if it has nothing recorded. */
export async function markWorkedOut(
  userId: string,
  dateISO: string,
  worked: boolean,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
  await setWorkedOut(userId, dateISO, worked);
  refresh();
}

/** Manually close a missed/overdue workout (SKIPPED): it stops showing as
 *  pending or overdue and no longer counts, for the case where the plan
 *  changed so it will never come due again on its own. */
export async function expireWorkoutTask(
  userId: string,
  dateISO: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
  await skipWorkoutTask(userId, dateISO);
  refresh();
}

// --- workout plan (named workouts per weekday) ---------------------------

export async function addPlannedWorkout(
  userId: string,
  dayOfWeek: number,
  name: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  const clean = name.trim().slice(0, 40);
  if (!userId || clean.length < 1 || dayOfWeek < 0 || dayOfWeek > 6) return;

  const count = await prisma.plannedWorkout.count({ where: { userId, dayOfWeek } });
  await prisma.plannedWorkout.create({
    data: { userId, dayOfWeek, name: clean, sortOrder: count },
  });
  await generateWorkoutTasks();
  refresh();
}

export async function removePlannedWorkout(id: string): Promise<void> {
  await requireInteractive();
  const pw = await prisma.plannedWorkout.findUnique({
    where: { id },
    select: { userId: true },
  });
  if (!pw) return;
  await requireCanActFor(pw.userId);
  await prisma.plannedWorkout.delete({ where: { id } }).catch(() => {});
  await generateWorkoutTasks();
  refresh();
}

/**
 * Create a structured planned workout from the shared pool: a category
 * (weights carry a muscle group), plus the chosen pool movements and, per
 * movement, whether a metric should be logged on completion and which one.
 * Metric-only categories (run/row/ruck) carry no movements — the day itself
 * is the workout and the metric is implied.
 */
export async function addPlannedWorkoutFromPool(
  userId: string,
  dayOfWeek: number,
  input: {
    category: WorkoutCategory;
    muscleGroup?: MuscleGroup | null;
    name?: string;
    exercises: {
      poolExerciseId: string;
      tracked: boolean;
      metric?: Metric | null;
      scheme?: string | null;
    }[];
    warmup?: string | null;
  },
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || dayOfWeek < 0 || dayOfWeek > 6) return;
  await addPlannedFromPoolCore(userId, dayOfWeek, input);
  refresh();
}

/** A planned movement's set structure: "" any sets, "same:3x5", "wave"… */
export async function setPlannedScheme(
  userId: string,
  plannedWorkoutId: string,
  poolExerciseId: string,
  scheme: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await setPlannedSchemeCore(userId, plannedWorkoutId, poolExerciseId, String(scheme ?? ""));
  refresh();
}

/** Copy a day's named workouts onto another day, skipping ones already there. */
export async function copyDayPlan(
  userId: string,
  fromDay: number,
  toDay: number,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || fromDay === toDay) return;

  const [source, existing] = await Promise.all([
    prisma.plannedWorkout.findMany({
      where: { userId, dayOfWeek: fromDay },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.plannedWorkout.findMany({ where: { userId, dayOfWeek: toDay } }),
  ]);

  const have = new Set(existing.map((w) => w.name.toLowerCase()));
  let order = existing.length;
  for (const w of source) {
    if (have.has(w.name.toLowerCase())) continue;
    await prisma.plannedWorkout.create({
      data: { userId, dayOfWeek: toDay, name: w.name, sortOrder: order++ },
    });
  }
  await generateWorkoutTasks();
  refresh();
}

/** A deliberate rest/skip day: mark the day handled, but flag it so it won't
 *  count toward scoring later. */
export async function addPlannedHiitWorkout(
  userId: string,
  dayOfWeek: number,
  hiitWorkoutId: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || dayOfWeek < 0 || dayOfWeek > 6 || !hiitWorkoutId) return;
  const w = await prisma.hiitWorkout.findUnique({
    where: { id: hiitWorkoutId },
    select: { name: true },
  });
  if (!w) return;
  const count = await prisma.plannedWorkout.count({ where: { userId, dayOfWeek } });
  await prisma.plannedWorkout.create({
    data: {
      userId,
      dayOfWeek,
      name: w.name.slice(0, 40),
      category: "HIIT",
      hiitWorkoutId,
      sortOrder: count,
    },
  });
  await generateWorkoutTasks();
  refresh();
}

export async function addPlannedRestDay(
  userId: string,
  dayOfWeek: number,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || dayOfWeek < 0 || dayOfWeek > 6) return;
  const existing = await prisma.plannedWorkout.findFirst({
    where: { userId, dayOfWeek, isRest: true },
  });
  if (existing) return; // one rest marker per day is enough
  const count = await prisma.plannedWorkout.count({ where: { userId, dayOfWeek } });
  await prisma.plannedWorkout.create({
    data: { userId, dayOfWeek, name: "Rest day", isRest: true, sortOrder: count },
  });
  await generateWorkoutTasks();
  refresh();
}

export async function restDay(userId: string, dateISO: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!userId || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
  await setRestDay(userId, dateISO);
  refresh();
}

/** Adjust today (v0.658), Short on time: the estimates and the preview. */
export async function adjustShortAction(
  userId: string,
  input: { minutes: number; picks: TimePick[]; cardioMin: number },
): Promise<ShortAnswer> {
  await requireInteractive();
  await requireCanActFor(userId);
  const minutes = TIME_CHOICES.includes(input.minutes as 15) ? input.minutes : 30;
  const cardioMin = CARDIO_CHOICES.includes(input.cardioMin as 10) ? input.cardioMin : 10;
  const picks = (["weights", "cardio", "conditioning"] as TimePick[]).filter((p) => input.picks.includes(p));
  return shortPlanFor(userId, todayISO(), { minutes, picks, cardioMin });
}

/** Adjust today: the preview for Low energy, Sick or Hurt. */
export async function adjustPreviewAction(userId: string, raw: unknown): Promise<AdjustPreview | null> {
  await requireInteractive();
  await requireCanActFor(userId);
  const a = cleanAdjust(raw);
  return a && a.mode !== "time" ? adjustPreview(userId, todayISO(), a) : null;
}

/** Adjust today, or undo it (null). False when Short on time doesn't fit. */
export async function applyAdjustAction(userId: string, raw: unknown | null): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(userId);
  const today = todayISO();
  if (raw == null) await clearAdjust(userId, today);
  else if (!(await applyAdjust(userId, today, raw))) return false;
  await settleWorkoutTask(userId, today, { fallbackComplete: false });
  refresh();
  return true;
}

/** Skip or un-skip one planned movement for a day. A skip counts as done for
 *  that movement; the day completes once every movement is logged or skipped.
 *  `poolExerciseId` empty skips a plan logged as one result (HIIT). */
/** Skip or un-skip one program's workout for a day (v0.749). */
export async function skipProgramDayAction(userId: string, dateISO: string, programId: string, skipped: boolean): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
  await setProgramDaySkipped(userId, dateISO, programId, skipped);
  refresh();
}

export async function skipMovement(input: {
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  poolExerciseId: string;
  skipped: boolean;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId || !/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) return;
  await setMovementSkipped(
    input.userId,
    input.dateISO,
    input.plannedWorkoutId,
    input.poolExerciseId,
    input.skipped,
  );
  refresh();
}

/**
 * The movement pool, for the swap picker. Fetched when the dialog opens rather
 * than threaded through every screen that renders a plan, since swapping is
 * rare and the list is only wanted once someone asks for it.
 */
export async function listExercisePool(): Promise<PoolEntry[]> {
  await requireInteractive();
  return loadExercisePool();
}

/**
 * Complete a scheduled (planned) workout for the day. Writes one named session
 * for the plan with a pool-referenced set per logged metric, then marks the
 * day's workout task done. Untracked movements need no number — completing the
 * workout with no entries still counts the day as worked out.
 */
export async function completePlannedWorkout(input: {
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  entries: {
    poolExerciseId: string | null;
    metric: Metric;
    value: number;
    unit: string;
    /** Reps for a WEIGHT entry; the record is still the weight. */
    reps?: number | null;
    /** Planned movement this entry was swapped in for, that day only. */
    swappedFrom?: string | null;
  }[];
  /**
   * The day this was actually done, when it is not `dateISO`.
   *
   * Only the overdue path sets it: `dateISO` stays the day the workout counts
   * for, because adherence is keyed on it, and this records when it really
   * happened so the attendance grid and history can say so. Omitted for an
   * ordinary log and for a deliberately back-dated one — in both of those
   * `dateISO` already IS the day it was done.
   */
  completedOnISO?: string | null;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId || !/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) return;

  // Delegates rather than reimplementing. This used to be its own copy of the
  // same logic, and the copy fell behind in three separate ways: it dropped the
  // reps on a WEIGHT entry, dropped `swappedFrom`, and created a NEW session on
  // every save, so "Edit weight" appended a duplicate instead of editing.
  //
  // The entry shapes already matched exactly, which is the tell that these were
  // one function wearing two hats. Permissions and revalidation stay here,
  // because those are the web's concern; what a logged workout IS belongs in
  // one place.
  await logPlannedWorkout(
    input.userId,
    input.dateISO,
    input.plannedWorkoutId,
    input.entries,
    { completedOnISO: input.completedOnISO ?? null },
  );
  refresh();
}

export async function addHiitWorkout(input: {
  name: string;
  type: WorkoutType;
  capSec?: number | null;
  pyramidStart?: number | null;
  pyramidEnd?: number | null;
  pyramidStep?: number | null;
  heroWod?: boolean;
  notes?: string | null;
  movements: {
    poolExerciseId: string;
    reps?: number | null;
    distance?: number | null;
    weight?: number | null;
  }[];
}): Promise<{ error: string | null }> {
  await requireAdmin();
  const name = input.name.trim().slice(0, 60);
  if (name.length < 2) return { error: "Give the workout a name." };
  const movements = input.movements.filter((m) => m.poolExerciseId);
  if (movements.length === 0) return { error: "Add at least one movement." };

  const count = await prisma.hiitWorkout.count({ where: { ownerId: null } });
  await prisma.hiitWorkout.create({
    data: {
      name,
      type: input.type,
      ownerId: null,
      approved: true,
      capSec: input.capSec ?? null,
      pyramidStart: input.pyramidStart ?? null,
      pyramidEnd: input.pyramidEnd ?? null,
      pyramidStep: input.pyramidStep ?? null,
      heroWod: input.heroWod ?? false,
      notes: input.notes?.trim() || null,
      sortOrder: count,
      movements: {
        create: movements.map((m, i) => ({
          poolExerciseId: m.poolExerciseId,
          reps: m.reps ?? null,
          distance: m.distance ?? null,
          weight: m.weight ?? null,
          position: i,
        })),
      },
    },
  });
  refresh();
  return { error: null };
}

/** Full edit of a named (HIIT/CrossFit) workout, movements included. */
export async function updateHiitWorkout(
  id: string,
  input: {
    name: string;
    type: WorkoutType;
    capSec?: number | null;
    pyramidStart?: number | null;
    pyramidEnd?: number | null;
    pyramidStep?: number | null;
    heroWod?: boolean;
    notes?: string | null;
    movements: {
      poolExerciseId: string;
      reps?: number | null;
      distance?: number | null;
      weight?: number | null;
    }[];
  },
): Promise<{ error: string | null }> {
  await requireAdmin();
  const name = input.name.trim().slice(0, 60);
  if (name.length < 2) return { error: "Give the workout a name." };
  const movements = input.movements.filter((m) => m.poolExerciseId);
  if (movements.length === 0) return { error: "Add at least one movement." };

  await prisma.hiitWorkout.update({
    where: { id },
    data: {
      name,
      type: input.type,
      capSec: input.capSec ?? null,
      pyramidStart: input.pyramidStart ?? null,
      pyramidEnd: input.pyramidEnd ?? null,
      pyramidStep: input.pyramidStep ?? null,
      ...(input.heroWod !== undefined ? { heroWod: input.heroWod } : {}),
      notes: input.notes?.trim() || null,
      // Replace the movement list wholesale — simplest correct edit.
      movements: {
        deleteMany: {},
        create: movements.map((m, i) => ({
          poolExerciseId: m.poolExerciseId,
          reps: m.reps ?? null,
          distance: m.distance ?? null,
          weight: m.weight ?? null,
          position: i,
        })),
      },
    },
  });
  refresh();
  return { error: null };
}

/** Flag or unflag a named workout as a Hero WOD. */
export async function setHeroWod(id: string, heroWod: boolean): Promise<void> {
  await requireAdmin();
  await prisma.hiitWorkout
    .update({ where: { id }, data: { heroWod } })
    .catch(() => {});
  refresh();
}

export async function deleteHiitWorkout(id: string): Promise<void> {
  await requireAdmin();
  await prisma.hiitWorkout.delete({ where: { id } }).catch(() => {});
  refresh();
}

/** A person asks that their own workout be shared (goes to admin to approve). */
export async function requestShareHiitWorkout(id: string): Promise<void> {
  await requireInteractive();
  if (!id) return;
  await prisma.hiitWorkout
    .updateMany({
      where: { id, ownerId: { not: null }, approved: false },
      data: { shareRequested: true },
    })
    .catch(() => {});
  refresh();
}

/** Admin approves a share: the workout joins the shared pool for everyone. */
export async function approveHiitWorkout(id: string): Promise<void> {
  await requireAdmin();
  await prisma.hiitWorkout
    .update({
      where: { id },
      data: { ownerId: null, approved: true, shareRequested: false },
    })
    .catch(() => {});
  refresh();
}

/** Admin dismisses a share request; the workout stays personal. */
export async function dismissHiitShare(id: string): Promise<void> {
  await requireAdmin();
  await prisma.hiitWorkout
    .updateMany({ where: { id }, data: { shareRequested: false } })
    .catch(() => {});
  refresh();
}

/** Admin renames a workout. */
export async function renameHiitWorkout(
  id: string,
  name: string,
): Promise<void> {
  await requireAdmin();
  const clean = name.trim().slice(0, 60);
  if (clean.length < 2) return;
  await prisma.hiitWorkout
    .update({ where: { id }, data: { name: clean } })
    .catch(() => {});
  refresh();
}

// --- one-off custom workout ---------------------------------------------

/**
 * Log a custom, one-off workout straight from the card: name it, say what kind
 * it is and what to record, and drop today's result in. Reuses an existing
 * definition of the same name and category if there is one (so logging "Murph"
 * each week doesn't pile up duplicates), otherwise creates it — kept off the
 * progress graph unless `tracked`. The result is written as a single-set
 * session for the day, completing "worked out today" like any other log.
 */
export type CustomLogResult =
  | { ok: true }
  | { conflict: { name: string; summary: string } };

export async function logCustomWorkout(input: {
  userId: string;
  dateISO: string;
  poolExerciseId?: string | null; // a movement from the shared pool
  category?: WorkoutCategory | null; // used for metric-only logs (a run, a row)
  metric: Metric;
  value: number;
  unit: string;
  load?: number | null;
  /** Reps for a WEIGHT log; the weight is still the record. */
  reps?: number | null;
  notes?: string;
  replace?: boolean; // overwrite the same movement already logged that day
}): Promise<CustomLogResult> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId) return { ok: true };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) return { ok: true };

  // Delegates, like completePlannedWorkout. This was its own copy of the phone's
  // logCustomEntry, which is how adding reps would have meant changing two.
  // Same movement already logged that day comes back as a conflict so the form
  // can ask "update or cancel"; on replace that session is edited in place.
  const result = await logCustomEntry(input.userId, input.dateISO, {
    poolExerciseId: input.poolExerciseId ?? null,
    category: input.category ?? null,
    metric: input.metric,
    value: input.value,
    unit: input.unit,
    load: input.load ?? null,
    reps: input.reps ?? null,
    notes: input.notes,
    replace: input.replace,
    detectConflict: true,
  });
  if (result?.conflict) return { conflict: result.conflict };
  refresh();
  return { ok: true };
}

/** Shared writer: one HIIT session (name + type + result), movements in notes. */
async function writeHiitSession(input: {
  userId: string;
  dateISO: string;
  name: string;
  type: WorkoutType;
  movementNames: string[];
  value: number;
  notes?: string;
  /** One result per workout per day: today's earlier one is replaced (v0.616). */
  replace?: boolean;
}): Promise<void> {
  await writeConditioning({
    userId: input.userId,
    dateISO: input.dateISO,
    name: input.name,
    type: input.type,
    movementLines: input.movementNames,
    value: input.value,
    notes: input.notes,
    replace: input.replace,
  });
  refresh();
}

/** Log a result against an existing named HIIT/CrossFit workout, in a
 *  version (Rx / Scaled) when the workout has one. */
export async function logHiitWorkout(input: {
  userId: string;
  dateISO: string;
  hiitWorkoutId: string;
  value: number;
  notes?: string;
  replace?: boolean;
  version?: "RX" | "SCALED" | null;
  completedOnISO?: string | null;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId || !/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) return;
  const ok = await logNamedConditioning({
    userId: input.userId,
    dateISO: input.dateISO,
    hiitWorkoutId: input.hiitWorkoutId,
    value: input.value,
    notes: input.notes,
    replace: input.replace,
    version: cleanVersion(input.version),
    completedOnISO: input.completedOnISO,
  });
  if (ok) refresh();
}

/**
 * Create a new HIIT/CrossFit workout in the person's own pool (unapproved
 * until shared) and log a result for it in one step.
 */
export async function createAndLogHiitWorkout(input: {
  userId: string;
  dateISO: string;
  name: string;
  type: WorkoutType;
  capSec?: number | null;
  pyramidStart?: number | null;
  pyramidEnd?: number | null;
  pyramidStep?: number | null;
  movements: { poolExerciseId: string; reps?: number | null }[];
  value: number;
  notes?: string;
}): Promise<{ error: string | null }> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!input.userId || !/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) {
    return { error: "Something went wrong." };
  }
  const name = input.name.trim().slice(0, 60);
  if (name.length < 2) return { error: "Name the workout." };
  const movements = input.movements.filter((m) => m.poolExerciseId);
  if (movements.length === 0) return { error: "Add at least one movement." };
  if (!Number.isFinite(input.value) || input.value <= 0) {
    return { error: "Enter a result." };
  }

  const count = await prisma.hiitWorkout.count({
    where: { ownerId: input.userId },
  });
  const created = await prisma.hiitWorkout.create({
    data: {
      name,
      type: input.type,
      ownerId: input.userId,
      approved: false,
      capSec: input.capSec ?? null,
      pyramidStart: input.pyramidStart ?? null,
      pyramidEnd: input.pyramidEnd ?? null,
      pyramidStep: input.pyramidStep ?? null,
      sortOrder: count,
      movements: {
        create: movements.map((m, i) => ({
          poolExerciseId: m.poolExerciseId,
          reps: m.reps ?? null,
          position: i,
        })),
      },
    },
    select: { id: true },
  });

  await logHiitWorkout({
    userId: input.userId,
    dateISO: input.dateISO,
    hiitWorkoutId: created.id,
    value: input.value,
    notes: input.notes,
  });
  return { error: null };
}

/** Delete one logged workout. If it was the day's last, the day drops back to
 *  "not logged yet". Rest days and other workouts on the day are untouched. */
export async function deleteWorkoutSession(sessionId: string): Promise<void> {
  await requireInteractive();
  if (!sessionId) return;
  const session = await prisma.workoutSession.findUnique({
    where: { id: sessionId },
    select: { userId: true, date: true },
  });
  if (!session) return;
  await requireCanActFor(session.userId);

  await prisma.workoutSession.delete({ where: { id: sessionId } });

  const remaining = await prisma.workoutSession.count({
    where: { userId: session.userId, date: session.date, isRest: false },
  });
  if (remaining === 0) {
    // Only a task that a logged session completed drops back to "not logged
    // yet". A SKIPPED rest day, or a day with no plan, is left untouched — so
    // deleting a rest day can't resurrect it as an overdue workout.
    const task = await prisma.task.findFirst({
      where: {
        userId: session.userId,
        category: "EXERCISE",
        dueDate: session.date,
        status: "COMPLETE",
      },
    });
    if (task) {
      await prisma.task.update({
        where: { id: task.id },
        data: { status: "PENDING", completedAt: null },
      });
    }
  }
  refresh();
}

/** Weights already logged for a person on a date, keyed by pool-exercise id, so
 *  Log workout can pre-fill them when back-dating an earlier day (like the app). */
export async function loadLoggedWeights(
  userId: string,
  dateISO: string,
): Promise<Record<string, LoggedSet>> {
  await requireInteractive();
  await requireCanActFor(userId);
  const sessions = await prisma.workoutSession.findMany({
    where: { userId, date: toDateColumn(dateISO) },
    // Reps as well as weight. Without them the plan could prefill what you
    // lifted but not how many times, so reopening a logged day showed a
    // half-filled row and a button offering to log it again.
    select: {
      sets: { select: { poolExerciseId: true, weight: true, reps: true } },
    },
  });
  const out: Record<string, LoggedSet> = {};
  // A movement logged set by set has several sets: prefill its top one.
  const byPool = new Map<string, { weight: number | null; reps: number | null }[]>();
  for (const session of sessions) {
    for (const set of session.sets) {
      if (set.poolExerciseId != null && set.weight != null) {
        const list = byPool.get(set.poolExerciseId) ?? [];
        list.push(set);
        byPool.set(set.poolExerciseId, list);
      }
    }
  }
  for (const [id, list] of byPool) {
    const top = topSet(list);
    if (top && top.weight != null) {
      out[id] = { weight: String(top.weight), reps: top.reps != null ? String(top.reps) : "" };
    }
  }
  // Skipped movements ride in the same map, so the card can show them as
  // skipped without a second fetch. A plan's own slot ("plan:<id>") is keyed
  // as-is.
  const skips = (await prisma.workoutMovementSkip.findMany({
    where: { userId, date: toDateColumn(dateISO) },
    select: { slot: true },
  })) as { slot: string }[];
  for (const { slot } of skips) {
    out[slot] = { ...(out[slot] ?? { weight: "", reps: "" }), skipped: true };
  }
  return out;
}

/** A set already logged for a date, for prefilling the plan's fields.
 *  `skipped` marks a movement skipped for that day (it may have no set). */
export type LoggedSet = { weight: string; reps: string; skipped?: boolean };

/** Overdue workout dates for a person (today's overdue window), for the web's
 *  Overdue section. */
export async function overdueWorkoutDates(userId: string): Promise<string[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return loadOverdueWorkoutDates(userId, todayISO());
}


// --- the day page (every set) ------------------------------------------------

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** The day page's state for a person and date, plus the prefill map the
 *  whole-workout cards (warm-up, cardio, HIIT) still use. */
export async function loadDayLog(
  userId: string,
  dateISO: string,
): Promise<{
  state: DayLogState;
  /** Today's adjustment (v0.658), with what it drops. */
  adjusted: AdjustView | null;
  /** A sport on the calendar that day (v0.662): the warm-up switch. */
  sportDay: SportDayView | null;
  loggedByPool: Record<string, LoggedSet>;
  order: SectionKind[];
  cardio: CardioEntry[];
  conditioning: ConditioningPlan[];
  picks: PickPlan[];
  benchmark: BenchmarkState;
  /** Every conditioning result logged that day (v0.619). */
  conditioningDone: { name: string; result: string | null }[];
  /** The day's Warm-up entries and their routines (v0.622). */
  warmups: { plannedWorkoutId: string; routine: WarmupRoutine | null }[];
  /** What was added to this day only from "+ Additional" (v0.667). */
  extras: DayExtraView[];
  /** The day's family WOD (v0.679), or null. */
  familyWod: FamilyWodDay | null;
  /** The day's sport events, each its own workout (v0.744). */
  sports: DaySport[];
  /** When the planned workout is done that day (v0.744). */
  workoutTime: { time: number | null; usual: number | null; changed: boolean };
  /** A program day after its cycle ended, before What's next was chosen
   *  (v0.748): the program's name; the day waits for the choice. */
  programWait: string | null;
  /** 5/3/1's 7th week, not picked yet (v0.783): the program, to ask Deload or TM test. */
  programAsk: { id: string; name: string } | null;
  /** Two programs that day (v0.749): each its own workout. */
  programBlocks: DayProgramBlock[];
  /** USMC HITT entries that day (v0.902), each with its card. */
  hitt: HittDayEntry[];
  /** Lift more (v0.903): once the day's lifting is done, extra lifts to add. */
  liftMore: LiftMore | null;
  /** Late workouts done on this day (0.924.0). */
  doneLate: LateWorkoutCard[];
  /** Days this day's own workout was logged late on (0.924.0). */
  loggedLateOn: string[];
}> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  const [state, adjusted, sportDay, loggedByPool, order, cardio, conditioning, picks, benchmark, conditioningDone, warmups] = await Promise.all([
    loadDayLogState(userId, dateISO),
    adjustView(userId, dateISO),
    sportDayView(userId, dateISO),
    loadLoggedWeights(userId, dateISO),
    orderForDay(userId, await planDow(userId, dateISO)),
    cardioDay(userId, dateISO),
    conditioningFor(userId, dateISO),
    pickPlansFor(userId, dateISO),
    benchmarkFor(userId, dateISO),
    conditioningOnDay(userId, dateISO),
    warmupsForDay(userId, dateISO),
  ]);
  const [extras, familyWod, sports, workoutTime, prog, programBlocks, hitt] = await Promise.all([
    dayExtrasFor(userId, dateISO),
    familyWodDay(userId, dateISO, conditioning),
    sportsForDay(userId, dateISO),
    workoutTimeFor(userId, dateISO),
    dayProgramInfo(userId, dateISO),
    dayProgramBlocks(userId, dateISO),
    hittDay(userId, dateISO),
  ]);
  const liftMore = await liftMoreFor(userId, dateISO, state);
  // Late workouts done on this day, and when this day's own was done late
  // (0.924.0): kept for the record on both days.
  const today = todayISO();
  const [doneLate, lateOn] = await Promise.all([
    doneLateCards(userId, dateISO, today),
    dateISO < today ? loggedLateOn(userId, dateISO) : Promise.resolve([] as string[]),
  ]);
  return {
    doneLate,
    loggedLateOn: lateOn,
    liftMore,
    hitt,
    programBlocks,
    sports,
    workoutTime,
    programWait: prog?.blockDone ? prog.name : null,
    programAsk: prog?.seventhAsk ? { id: prog.id, name: prog.name } : null,
    state,
    adjusted,
    sportDay,
    loggedByPool,
    order,
    cardio,
    conditioning,
    picks,
    benchmark,
    conditioningDone,
    warmups: [...warmups, ...extras.filter((x) => x.routine).map((x) => ({ plannedWorkoutId: x.id, routine: x.routine }))],
    extras,
    familyWod,
  };
}

/** Add a routine or an isometric workout to one day only (v0.667). */
export async function addDayExtraAction(
  userId: string,
  dateISO: string,
  kind: string,
  ref: string,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return { ok: false, error: "Bad date" };
  return addDayExtra(userId, dateISO, kind, ref);
}

/** Lift more (v0.903): add the picked lifts to the day only. */
export async function addLiftMoreAction(
  userId: string,
  dateISO: string,
  group: string,
  ids: string[],
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return { ok: false, error: "Bad date" };
  return addLiftMore(userId, dateISO, group, ids);
}

/** Lift more's "Not today" (v0.903). */
export async function dismissLiftMoreAction(userId: string, dateISO: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return;
  await dismissLiftMore(userId, dateISO);
}

/** Your plan's Extra lifts (v0.903). */
export async function loadExtraLists(userId: string): Promise<{ lists: ExtraList[]; choices: Record<string, { id: string; name: string }[]> }> {
  await requireInteractive();
  await requireCanActFor(userId);
  return extraLists(userId);
}

/** Save one group's Extra lifts (null: back to the defaults). */
export async function saveExtraListAction(userId: string, group: string, ids: string[] | null): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireInteractive();
  await requireCanActFor(userId);
  return saveExtraList(userId, group, ids);
}

/** Take a day extra off its day (v0.667). */
export async function removeDayExtraAction(userId: string, id: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await removeDayExtra(userId, String(id));
}

/** A USMC HITT session (v0.902): its card and how far it's got. */
export async function loadHittSession(userId: string, dateISO: string, plannedWorkoutId: string): Promise<HittSession | null> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return null;
  return hittSession(userId, dateISO, String(plannedWorkoutId));
}

/** Save a HITT session as it goes; `finish` logs it (v0.902). */
export async function saveHittSession(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  state: unknown,
  finish: boolean,
): Promise<HittSession | null> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return null;
  const out = await saveHitt(userId, dateISO, String(plannedWorkoutId), state, !!finish);
  if (finish) refresh();
  return out;
}

// --- conditioning: Pick one, Build one, the monthly benchmark (v0.617) ------

/** Everything that can be picked for the day, the person's starting version
 *  and the household's equipment (for Build one). */
export async function loadConditioningChoices(
  userId: string,
  dateISO: string,
): Promise<{ choices: WodChoice[]; version: "RX" | "SCALED"; equipment: EquipmentItem[] }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  return conditioningChoices(userId, dateISO);
}

/** Log a workout built on the spot. */
export async function logBuiltWorkout(input: {
  userId: string;
  dateISO: string;
  built: unknown;
  value: number;
  version: "RX" | "SCALED" | null;
  completedOnISO?: string | null;
}): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!ISO.test(input.dateISO)) return false;
  const built = cleanBuilt(input.built);
  if (!built) return false;
  const ok = await logBuiltConditioning({
    userId: input.userId,
    dateISO: input.dateISO,
    built,
    value: input.value,
    version: cleanVersion(input.version),
    replace: true,
    completedOnISO: input.completedOnISO,
  });
  if (ok) refresh();
  return ok;
}

/** Keep a built workout as one of the person's own. */
export async function saveBuiltConditioning(userId: string, raw: unknown): Promise<string | null> {
  await requireInteractive();
  await requireCanActFor(userId);
  const built = cleanBuilt(raw);
  if (!built) return null;
  const id = await saveBuiltWorkout(userId, built);
  refresh();
  return id;
}

/** The monthly benchmark: yes / later / never, or set this month's aside. */
export async function answerMonthlyBenchmark(userId: string, dateISO: string, answer: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return;
  await answerBenchmark(userId, dateISO, answer);
  refresh();
}

/** Add the starting conditioning workouts (all, or the picked keys). */
export async function applyWorkoutsLibrary(keys: string[] | null): Promise<{ added: number }> {
  await requireAdmin();
  const r = await applyWodLibrary(keys ? keys.slice(0, 200).map(String) : null);
  refresh();
  return r;
}

/**
 * Concept2 for the day page: syncs when due (or `force`, "Check now") and
 * returns the day's Concept2 rows. Refreshes the pages only when rows came in.
 */
export async function checkConcept2(
  userId: string,
  dateISO: string,
  force = false,
): Promise<{ added: number; day: Concept2Day; cardio: CardioEntry[] }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  const { added } = await syncConcept2(userId, force);
  if (added > 0) refresh();
  const [day, cardio] = await Promise.all([concept2Day(userId, dateISO), cardioDay(userId, dateISO)]);
  return { added, day, cardio };
}

/** Log a row, run, ruck or other cardio for a day (v0.615). */
export async function logCardioEntry(
  userId: string,
  dateISO: string,
  input: CardioIn,
): Promise<{ ok: boolean; cardio: CardioEntry[] }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  const id = await logCardio(userId, dateISO, input);
  if (id) refresh();
  return { ok: !!id, cardio: await cardioDay(userId, dateISO) };
}

/** Remove a cardio entry (a Concept2 row then stays out). */
export async function removeCardioEntry(userId: string, dateISO: string, sessionId: string): Promise<CardioEntry[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  if (await removeCardio(userId, String(sessionId))) refresh();
  return cardioDay(userId, dateISO);
}

/** A Warm-up plan done, or not, for a day. */
export async function setWarmup(input: {
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  done: boolean;
  completedOnISO?: string;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!ISO.test(input.dateISO)) return;
  if (await setWarmupDone(input.userId, input.dateISO, input.plannedWorkoutId, input.done, input.completedOnISO)) refresh();
}

/** The section order: every day (`day` null) or one weekday; null order resets. */
export async function saveSectionOrder(userId: string, day: number | null, order: string[] | null): Promise<DayOrders> {
  await requireInteractive();
  await requireCanActFor(userId);
  await saveDayOrder(userId, day, order);
  refresh();
  return loadDayOrders(userId);
}

/** Put back rowing entered by hand that a Concept2 row replaced. */
export async function undoConcept2Row(userId: string, resultId: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (await undoConcept2(userId, String(resultId).slice(0, 40))) refresh();
}

/** Connect a person's Concept2 Logbook with their token. */
export async function connectConcept2Account(
  userId: string,
  token: string,
): Promise<{ ok: true } | { error: string }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await connectConcept2(userId, String(token ?? "").slice(0, 2100));
  if ("ok" in r) {
    await syncConcept2(userId, true);
    refresh();
    revalidatePath(`/person/${userId}/profile`);
  }
  return r;
}

export async function disconnectConcept2Account(userId: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await disconnectConcept2(userId);
  revalidatePath(`/person/${userId}/profile`);
}

/** One movement's sets for the day, and its last time, for the set logger. */
export async function loadMovementSets(
  userId: string,
  dateISO: string,
  slotId: string,
  doing?: string | null,
  test = false,
): Promise<MovementLog> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO) || !slotId) throw new Error("Bad request");
  return loadMovementLog(userId, dateISO, slotId, doing ?? null, test === true);
}

/**
 * Save a planned movement's sets for a day (every saved set, in order; empty
 * clears it). Called on each tick, each removal, and on Log. Only `final`
 * (Log, leaving the movement) refreshes the pages, so ticking sets doesn't
 * re-render the whole Exercise page between sets.
 */
export async function saveMovementSets(input: {
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  slotId: string;
  loggedId: string;
  metric: Metric;
  unit: string;
  sets: MovementSetIn[];
  completedOnISO?: string | null;
  final?: boolean;
  /** Sets still to tick and Log not pressed (v0.716). */
  open?: boolean;
}): Promise<{ ok: boolean }> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!ISO.test(input.dateISO) || !input.plannedWorkoutId || !input.slotId) return { ok: false };
  if (!Array.isArray(input.sets) || input.sets.length > 50) return { ok: false };
  const r = await logMovementSets(
    input.userId,
    input.dateISO,
    input.plannedWorkoutId,
    input.slotId,
    { loggedId: input.loggedId, metric: input.metric, unit: input.unit, sets: input.sets },
    { completedOnISO: input.completedOnISO ?? null, open: input.open === true && !input.final },
  );
  if (input.final) refresh();
  return { ok: r === "ok" };
}

/** The week strip: the last 8 days with each day's workout state, and which
 *  past days are still open for logging. */
export async function loadWorkoutWeek(
  userId: string,
  /** Which 8 days (v0.651): 0 = the last 8 up to today, 1 = the next 8,
   *  -1 = the 8 before, and so on. */
  page = 0,
): Promise<{ days: WeekStripDay[]; overdue: string[]; today: string; late: LateWorkoutCard[] }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const today = todayISO();
  const p = Math.max(-STRIP_PAGES_BACK, Math.min(STRIP_PAGES_AHEAD, Math.trunc(page) || 0));
  const r = await loadWeekStrip(userId, today, 8, addDays(today, 8 * p));
  // Missed workouts as entries among today's (0.882.0), with the first page only.
  const late = p === 0 ? await lateWorkoutCards(userId, today) : [];
  return { ...r, today, late };
}

/** How a movement felt on a day, and anything that hurt (v0.610). The whole
 *  answer each time; both null clears it. */
export async function saveMovementFeedback(input: {
  userId: string;
  dateISO: string;
  slot: string;
  effort: string | null;
  hurt: string | null;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!ISO.test(input.dateISO) || !input.slot) return;
  await setMovementFeedback(input.userId, input.dateISO, input.slot, {
    effort: cleanEffort(input.effort),
    hurt: cleanHurt(input.hurt),
  });
}

/** A person's workout pauses now and ahead (v0.678), household ones included. */
export async function loadWorkoutPauses(userId: string): Promise<WorkoutPauseInfo[]> {
  await requireCanActFor(userId);
  return pausesToShow(userId, todayISO());
}

/** Pause a person's workouts from `fromISO` through `untilISO` (v0.678; any
 *  start from today on, v0.680). */
export async function startPersonalPause(userId: string, reason: string, fromISO: string, untilISO: string): Promise<WorkoutPauseInfo[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  const today = todayISO();
  const range = okPauseRange(fromISO, untilISO, today);
  if (!isPauseReason(reason) || !range) return pausesToShow(userId, today);
  await startWorkoutPause(userId, reason, range.from, range.to);
  await generateWorkoutTasks();
  return pausesToShow(userId, today);
}

/** End a person's pause now (v0.678). */
export async function endPersonalPause(userId: string, id: string): Promise<WorkoutPauseInfo[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  await endWorkoutPause(userId, id, todayISO());
  await generateWorkoutTasks();
  return pausesToShow(userId, todayISO());
}

/** Mark an area sore, or better (v0.675). Returns the spots now marked. */
export async function setSoreSpot(userId: string, area: string, sore: boolean): Promise<SoreSpot[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!isSoreArea(area)) return soreSpotsFor(userId);
  return sore ? markSore(userId, area, todayISO()) : clearSore(userId, area);
}

/** The weekly training chart's data for a person (v0.610). */
export async function loadWeeklyTrainingFor(userId: string): Promise<{ weeks: TrainingWeek[]; inARow: number }> {
  await requireInteractive();
  await requireCanActFor(userId);
  return loadWeeklyTraining(userId, todayISO());
}

// --- programs (v0.611) -----------------------------------------------------------

/** Programs to choose from, the person's running program, and the invite. */
export async function loadProgramsFor(userId: string): Promise<{
  choices: ProgramChoice[];
  active: ProgramInfo | null;
  invite: boolean;
  current: CurrentExtras;
  warmups: WarmupRoutine[];
  setup: CurrentSetup | null;
  versions: Record<string, ProgramVersion>;
  /** The plan card (v0.747). */
  plan: PlanSummary;
  /** What each weekday holds now, Sunday first (v0.748). */
  otherDays: string[];
  /** Each weekday without any program's entries (v0.846). */
  partDays: string[];
  /** Programs running beside the first (v0.749), each with its setup. */
  also: (ProgramInfo & { setup: CurrentSetup | null })[];
  /** Two or more main groups with no new best in 4 weeks (v0.752), or null. */
  plateau: Plateau | null;
}> {
  await requireInteractive();
  await requireCanActFor(userId);
  const [choices, active, invite, current, warmups, setup] = await Promise.all([
    loadProgramChoices(userId),
    programInfoFor(userId, todayISO()),
    inviteFor(userId),
    currentExtras(userId),
    routinesFor(userId),
    currentSetup(userId),
  ]);
  const [versions, plan, otherDays, partDays, also, plateau] = await Promise.all([
    versionsFor(userId, choices),
    planSummary(userId, active ? (setup?.days ?? []) : []),
    currentOtherDays(userId),
    currentOtherDays(userId, { withoutPrograms: true }),
    alsoPrograms(userId),
    plateauFor(userId, todayISO()),
  ]);
  return { choices, active, invite, current, warmups, setup, versions, plan, otherDays, partDays, also, plateau };
}

/** Pick 5/3/1's 7th week (v0.783): "deload" or "test". */
export async function setSeventhWeekAction(userId: string, programId: string, kind: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await setSeventhWeek(userId, programId, kind);
  refresh();
}

/** Answer the plateau card (v0.752): light, swap or keep. */
export async function answerPlateauAction(userId: string, answer: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!["light", "swap", "keep"].includes(answer)) throw new Error("Bad answer");
  await answerPlateau(userId, todayISO(), answer);
  refresh();
}

/** Forget the person's own version of a program (v0.666). */
export async function forgetProgramVersion(userId: string, key: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await forgetVersion(userId, key);
}

/** The household's bars and plates (v0.867), for the calculator. */
export async function loadCalculatorStock(): Promise<{ bars: BarStock[]; plates: PlateStock[] | null }> {
  await requireInteractive();
  return calculatorStock();
}

/** A new program's starting weights, before Start (v0.866). */
export async function previewProgramStartFor(userId: string, input: StartPreviewInput): Promise<StartDay[] | null> {
  await requireCanActFor(userId);
  return previewProgramStart(userId, input);
}

export async function startProgramFor(userId: string, input: StartProgramInput): Promise<{ ok: boolean }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await startProgram(userId, input);
  refresh();
  return { ok: r === "ok" };
}

/** Plan what's next after a cycle (v0.875): continue, or clear the plan. */
export async function planNextFor(
  userId: string,
  programId: string,
  kind: "continue" | "clear",
  /** Next cycle's lift changes (0.879.0); none keeps them as they are. */
  lifts?: { picks: Record<string, string>; schemes?: Record<string, string> },
): Promise<{ ok: boolean }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const ok = await planNext(
    userId,
    programId,
    kind === "continue" ? (lifts && Object.keys(lifts.picks ?? {}).length ? { kind: "continue", lifts } : { kind: "continue" }) : null,
  );
  refresh();
  return { ok };
}

export async function endProgramFor(userId: string, restore: boolean, programId?: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await endProgram(userId, restore, programId);
  refresh();
}

export async function nextProgramBlock(
  userId: string,
  raise: boolean,
  raises?: Record<string, number>,
  programId?: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await nextBlock(userId, raise, raises && typeof raises === "object" ? raises : undefined, programId);
  refresh();
}

/** The Max test week's results (v0.869): per lift, use it as the new max or keep the training max. */
export async function answerMaxTestFor(userId: string, programId: string | null, use: Record<string, boolean>): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await answerMaxTest(userId, programId, use && typeof use === "object" ? use : {});
  refresh();
}

export async function setProgramMax(userId: string, poolExerciseId: string, weight: number): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!Number.isFinite(weight) || weight < 0 || weight >= 2000) return;
  await setTrainingMax(userId, poolExerciseId, weight);
  refresh();
}

export async function answerProgramInvite(userId: string, answer: "later" | "never"): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await answerInvite(userId, answer === "never" ? "never" : "later");
  refresh();
}

/** Answer a suggestion card: hides it for the day; "light" / "ease" make the
 *  day lighter (v0.612). */
export async function answerWorkoutSuggestion(input: {
  userId: string;
  dateISO: string;
  key: string;
  slot?: string;
  answer: string;
}): Promise<void> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  if (!ISO.test(input.dateISO) || !input.key || !input.answer) return;
  await answerSuggestion(input.userId, input.dateISO, input.key, input.slot ?? "", input.answer);
}

// --- workouts file and household plans (v0.618) -----------------------------

const mode = (m: unknown): ImportMode => (m === "add" ? "add" : "replace");

/** A person's workouts file (their plan and own workouts; history if asked). */
export async function exportMyWorkouts(userId: string, history: boolean): Promise<WorkoutsFile> {
  await requireInteractive();
  await requireCanActFor(userId);
  return exportWorkouts(userId, { history });
}

/** What a workouts file holds and what bringing it in would add. */
export async function previewWorkoutsImport(
  userId: string,
  text: string,
): Promise<{ ok: true; preview: ImportPreview } | { ok: false; error: string }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (typeof text !== "string" || text.length > 5_000_000) return { ok: false, error: "That file is too big." };
  return previewImport(userId, text);
}

/** Bring a workouts file in: replace the plan, or add to it. */
export async function importWorkouts(userId: string, text: string, how: "replace" | "add") {
  await requireInteractive();
  await requireCanActFor(userId);
  if (typeof text !== "string" || text.length > 5_000_000) return { ok: false as const, error: "That file is too big." };
  const r = await applyImport(userId, text, mode(how));
  if (r.ok) refresh();
  return r;
}

/** Send this plan to the parents to share with everyone. */
export async function shareMyPlan(userId: string, name: string) {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await sharePlan(userId, String(name ?? ""));
  if (r.ok) refresh();
  return r;
}

/** The household's plans (approved, and this person's waiting ones). */
export async function loadHouseholdPlans(userId: string): Promise<SharedPlanRow[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return sharedPlansFor(userId);
}

export async function previewHouseholdPlan(userId: string, id: string) {
  await requireInteractive();
  await requireCanActFor(userId);
  return previewSharedPlan(userId, String(id));
}

/** Start from a household plan: replace the plan, or add to it. */
export async function useHouseholdPlan(userId: string, id: string, how: "replace" | "add") {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await useSharedPlan(userId, String(id), mode(how));
  if (r.ok) refresh();
  return r;
}

/** Take back a plan still waiting for approval. */
export async function withdrawSharedPlan(userId: string, id: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await removeSharedPlan(String(id), userId);
  refresh();
}

/** Admin: approve a shared plan, or dismiss / take one down. */
export async function approveHouseholdPlan(id: string): Promise<void> {
  await requireAdmin();
  await approveSharedPlan(String(id));
  refresh();
}

export async function removeHouseholdPlan(id: string): Promise<void> {
  await requireAdmin();
  await removeSharedPlan(String(id));
  refresh();
}

// --- my plans (v0.620) -------------------------------------------------------

export async function loadMyPlans(userId: string): Promise<SavedPlanRow[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return savedPlansFor(userId);
}

/** Save the current plan to My plans. */
export async function saveMyPlan(userId: string, name: string) {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await savePlan(userId, String(name ?? ""));
  if (r.ok) refresh();
  return r;
}

export async function renameMyPlan(userId: string, id: string, name: string) {
  await requireInteractive();
  await requireCanActFor(userId);
  return renameSavedPlan(userId, String(id), String(name ?? ""));
}

export async function deleteMyPlan(userId: string, id: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await deleteSavedPlan(userId, String(id));
}

// --- warm-up routines (v0.622) ----------------------------------------------

export async function loadWarmupRoutines(userId: string, kind: RoutineKind = "warmup"): Promise<WarmupRoutine[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return routinesFor(userId, cleanRoutineKind(kind));
}

/** Save one's own routine (new without an id). */
export async function saveWarmupRoutine(
  userId: string,
  input: { id?: string | null; name: string; steps: unknown; kind?: RoutineKind },
) {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await saveRoutine(userId, { ...input, kind: cleanRoutineKind(input.kind) });
  if (r.ok) refresh();
  return r;
}

export async function deleteWarmupRoutine(userId: string, id: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await deleteRoutine(userId, String(id));
  refresh();
}

// --- core days (v0.637) -------------------------------------------------------

export async function loadCoreWorkouts(userId: string, kind: import("@/lib/workouts/core-library").RotationKind = "core"): Promise<CoreWorkout[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return coreWorkoutsFor(userId, rotationKindOf(kind));
}

/** Save one's own core workout (new without an id). */
export async function saveCoreWorkoutAction(
  userId: string,
  input: { id?: string | null; name: string; moves: unknown; kind?: import("@/lib/workouts/core-library").RotationKind },
) {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await saveCoreWorkout(userId, input);
  if (r.ok) refresh();
  return r;
}

export async function deleteCoreWorkoutAction(userId: string, id: string): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await deleteCoreWorkout(userId, String(id));
  refresh();
}

/** Make a Core day on `day`, or change the rotation of `plannedWorkoutId`. */
export async function setCoreDayAction(
  userId: string,
  input: { plannedWorkoutId?: string | null; day?: number | null; rotation: string[]; test: boolean; kind?: import("@/lib/workouts/core-library").RotationKind },
) {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await setCoreDay(userId, input);
  if (r.ok) refresh();
  return r;
}

/** A Warm-up plan entry's routine (null: a plain check). */
export async function setPlanWarmupRoutine(userId: string, plannedWorkoutId: string, warmup: string | null): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(userId);
  const ok = await setPlanWarmup(userId, String(plannedWorkoutId), warmup ? String(warmup) : null);
  if (ok) refresh();
  return ok;
}

/** Switch a Warm-up entry's routine for one day only (v0.711). */
export async function setDayWarmupRoutine(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  warmup: string | null,
): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateISO))) return false;
  const ok = await setDayWarmupSwap(userId, String(dateISO), String(plannedWorkoutId), warmup ? String(warmup) : null);
  if (ok) refresh();
  return ok;
}

/** A lift's next planned top set (v0.670), for its page's chart. */
export async function liftNextAction(
  userId: string,
  poolExerciseId: string,
): Promise<{ date: string; weight: number; reps: number } | null> {
  await requireInteractive();
  await requireCanActFor(userId);
  return liftNext(userId, String(poolExerciseId).slice(0, 60));
}

/** The day's sport warm-up: done, skipped, or neither (v0.671). */
export async function setSportWarmupStateAction(userId: string, dateISO: string, state: "done" | "skip" | null): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) return;
  await setSportWarmupState(userId, dateISO, state === "done" || state === "skip" ? state : null);
  // It counts toward the day now (v0.716).
  await settleWorkoutTask(userId, dateISO, { fromSkip: state !== "done" });
}

/** A movement's how-to by name (v0.743), for an ⓘ where the list only has
 *  names (conditioning workouts, core and Family WOD lists). */
export async function movementAboutAction(name: string): Promise<string | null> {
  await requireInteractive();
  const n = name.trim().slice(0, 120);
  if (!n) return null;
  const p = await prisma.poolExercise.findFirst({
    where: { name: { equals: n, mode: "insensitive" } },
    select: { about: true },
  });
  return p?.about ?? null;
}

// --- workout times (v0.744) -------------------------------------------------------

/** One day's workout time (minutes from midnight), or null for the usual. */
export async function setWorkoutTimeAction(userId: string, dateISO: string, time: number | null): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!ISO.test(dateISO)) throw new Error("Bad date");
  await setWorkoutTimeFor(userId, dateISO, time);
}

/** Usual workout time per weekday, Sunday first. */
export async function loadUsualWorkoutTimes(userId: string): Promise<(number | null)[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return usualWorkoutTimes(userId);
}

export async function saveUsualWorkoutTimes(userId: string, times: (number | null)[]): Promise<(number | null)[]> {
  await requireInteractive();
  await requireCanActFor(userId);
  return setUsualWorkoutTimes(userId, times);
}

/** A tracked outing's or trip day's elevation profile, for Recent workouts (v0.823). */
export async function elevationProfileAction(sessionId: string): Promise<import("@/lib/workouts/elevation-profile").ElevationView | null> {
  await requireInteractive();
  const { elevationForSession } = await import("@/lib/workouts/elevation-profile");
  return elevationForSession(sessionId);
}

/** Goalie splits (v0.843): the "where it fits" step's proposal (or the
 *  current roles once it's set up). */
export async function loadSplitsSetup(userId: string) {
  await requireCanActFor(userId);
  const { splitsSetup } = await import("@/lib/workouts/splits-run");
  return splitsSetup(userId);
}

/** Goalie splits (v0.843): put it in the plan with a role per weekday; all
 *  off takes it out. */
export async function saveSplits(userId: string, roles: string[]) {
  await requireInteractive();
  await requireCanActFor(userId);
  const { applySplits } = await import("@/lib/workouts/splits-run");
  const r = await applySplits(userId, roles);
  if (r.ok) refresh();
  return r;
}

/** General stretching (v0.844): the "where it fits" step's proposal (or the
 *  current days once it's set up). */
export async function loadStretchSetup(userId: string) {
  await requireCanActFor(userId);
  const { stretchSetup } = await import("@/lib/workouts/stretch-run");
  return stretchSetup(userId);
}

/** General stretching (v0.844): "on" or "off" per weekday; all off takes it out. */
export async function saveStretch(userId: string, roles: string[]) {
  await requireInteractive();
  await requireCanActFor(userId);
  const { applyStretch } = await import("@/lib/workouts/stretch-run");
  const r = await applyStretch(userId, roles);
  if (r.ok) refresh();
  return r;
}

/** Your plan's parts (v0.845): what the plan is made of, and what can be added. */
export async function loadPlanParts(userId: string) {
  await requireCanActFor(userId);
  const { planParts } = await import("@/lib/workouts/parts-run");
  return planParts(userId);
}

/** A part's "where it fits" step (v0.845): its days, or Kairos's proposal.
 *  Cardio (v0.847) can ask for a program's proposal ("c25k", "base", or
 *  "" for any cardio). */
export async function loadPartSetup(userId: string, kind: string, cardioPlan?: string) {
  await requireCanActFor(userId);
  const { isPartKind } = await import("@/lib/workouts/parts-plan");
  if (!isPartKind(kind)) return null;
  const { isCardioPlan } = await import("@/lib/workouts/cardio-plans");
  const { partSetup } = await import("@/lib/workouts/parts-run");
  return partSetup(userId, kind, cardioPlan === undefined ? {} : { cardioPlan: isCardioPlan(cardioPlan) ? cardioPlan : null });
}

/** Put a part in the plan on its days (v0.845); all off takes it out. */
export async function savePart(userId: string, kind: string, roles: string[], cardioPlan?: string) {
  await requireInteractive();
  await requireCanActFor(userId);
  const { isPartKind } = await import("@/lib/workouts/parts-plan");
  if (!isPartKind(kind)) return { ok: false as const, error: "Unknown part." };
  const { isCardioPlan } = await import("@/lib/workouts/cardio-plans");
  const { applyPart } = await import("@/lib/workouts/parts-run");
  const r = await applyPart(userId, kind, roles, cardioPlan === undefined ? {} : { cardioPlan: isCardioPlan(cardioPlan) ? cardioPlan : null });
  if (r.ok) refresh();
  return r;
}

/** Build my plan (v0.846): hockey on the calendar, to start from. */
export async function loadBuildSetup(userId: string) {
  await requireCanActFor(userId);
  const { buildSetup } = await import("@/lib/workouts/build-run");
  return buildSetup(userId);
}

/** Build my plan (v0.846): the proposal for goals and a week. */
export async function proposeBuildPlan(userId: string, input: unknown) {
  await requireCanActFor(userId);
  const { proposeBuild } = await import("@/lib/workouts/build-run");
  return proposeBuild(input);
}

/** Build my plan (v0.846): write rest days and the parts (after the program
 *  is started, when there is one). */
export async function startBuiltPlan(userId: string, input: unknown, rebuild = false) {
  await requireInteractive();
  await requireCanActFor(userId);
  const { startBuiltPlan: start } = await import("@/lib/workouts/build-run");
  const r = await start(userId, input, { rebuild: rebuild === true });
  if (r.ok) refresh();
  return r;
}

/** Export for AI (v0.848): the text to paste into an AI chat. */
export async function exportForAi(userId: string, request: string, lifts: boolean): Promise<string> {
  await requireInteractive();
  await requireCanActFor(userId);
  const { aiPackFor } = await import("@/lib/workouts/ai-pack-run");
  return aiPackFor(userId, { request: String(request ?? ""), lifts: lifts === true });
}

/** Swap day (0.883.0): today's options, the later days this week not yet logged. */
export async function loadSwapOptions(userId: string): Promise<{ canSwap: boolean; options: SwapOption[] }> {
  await requireInteractive();
  await requireCanActFor(userId);
  return swapOptions(userId, todayISO());
}

/** Trade today with one of those days, this week only. */
export async function swapTodayAction(userId: string, withDow: number): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (!Number.isInteger(withDow)) return false;
  return swapToday(userId, todayISO(), withDow);
}
