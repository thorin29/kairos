import "server-only";
import { isExtraId } from "@/lib/workouts/day-extras";
import { extraPlanFor } from "@/lib/workouts/day-extras-run";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, toDateColumn } from "@/lib/dates";
import { CATEGORY_LABEL, type WorkoutCategory } from "@/lib/workouts/catalog";
import { dayProgramBlocks, loadDayPlanProgress, openSlot, planSlot } from "@/lib/queries/workout-log";
import { topSet } from "@/lib/workouts/sets";
import { dayIntentFor } from "@/lib/workouts/suggest-run";
import type { WorkoutCategory as DbWorkoutCategory } from "@/generated/prisma/client";
import { DAY_NOTE, enduranceNote, setDayNote } from "@/lib/workouts/day-notes";

/** Reported back when a movement/plan is already logged that day, so the caller
 *  can ask "update or cancel" instead of silently duplicating or overwriting.
 *  Only surfaced to conflict-aware callers (detectConflict); others log as before. */
export type LogConflict = { name: string; summary: string };

function summarizeSet(s: {
  weight: number | null;
  reps: number | null;
  distance: number | null;
  meters: number | null;
  seconds: number | null;
  unit: string | null;
}): string {
  if (s.weight != null) return `${s.weight}${s.unit ? ` ${s.unit}` : ""}`;
  if (s.distance != null) return `${s.distance} ${s.unit || "mi"}`;
  if (s.meters != null) return `${s.meters} m`;
  if (s.seconds != null) return `${Math.round(s.seconds / 60)} min`;
  if (s.reps != null) return `${s.reps} reps`;
  return "logged";
}

/**
 * The guard-free core of workout completion, shared by the web server action
 * (src/lib/actions/workouts.ts) and the mobile API (/api/v1/workouts/*), so the
 * "did you work out / rest today" rules live in exactly one place. Callers add
 * their own authorization: the web action checks the session gate, the API
 * checks the device token's person. Both re-validate the shared views here so a
 * phone action still refreshes the wall tablet.
 */

/** Mark the day's workout task done, creating one if the day had a prompt.
 *  Mirrors the web's completeWorkoutTask. */
export async function completeWorkoutTask(
  userId: string,
  dateISO: string,
): Promise<void> {
  const due = toDateColumn(dateISO);
  const existing = await prisma.task.findFirst({
    where: { userId, category: "EXERCISE", dueDate: due },
  });
  if (existing) {
    await prisma.task.update({
      where: { id: existing.id },
      data: { status: "COMPLETE", completedAt: new Date() },
    });
  } else {
    await prisma.task.create({
      data: {
        userId,
        category: "EXERCISE",
        title: "Workout",
        dueDate: due,
        status: "COMPLETE",
        completedAt: new Date(),
        generatedFrom: `workout:${userId}`,
      },
    });
  }
  revalidatePath(`/person/${userId}`);
}

/** A rest day excuses the day's workout task (SKIPPED — scores nothing, doesn't
 *  count against completion). If nothing was planned, nothing is excused: a rest
 *  day must never manufacture a prompt that could later look overdue. */
export async function skipWorkoutTask(
  userId: string,
  dateISO: string,
): Promise<void> {
  const due = toDateColumn(dateISO);
  const existing = await prisma.task.findFirst({
    where: { userId, category: "EXERCISE", dueDate: due },
  });
  if (existing) {
    await prisma.task.update({
      where: { id: existing.id },
      data: { status: "SKIPPED", completedAt: null },
    });
  }
  revalidatePath(`/person/${userId}`);
}

/**
 * Bring the day's workout task in line with the day's plan. Logging one
 * movement used to complete the whole day, so a day of three movements read
 * "Complete for today!" after the first.
 *
 *   - every planned movement logged or skipped, something logged -> COMPLETE
 *   - every planned movement skipped, nothing logged             -> SKIPPED
 *     (excused, like a rest day: skipping is not working out)
 *   - anything still open -> PENDING. Only a plain "I worked out" overrides
 *     that; a game, a run or any other extra logged that day doesn't
 *     (v0.649 — they used to complete the day with the plan still open).
 *     A log leaves a SKIPPED day alone; only a skip change reopens one.
 *
 * A rest day is never overridden, and a day with nothing planned keeps the old
 * rule (`fallbackComplete`): logging completes it.
 */
export async function settleWorkoutTask(
  userId: string,
  dateISO: string,
  opts?: {
    fallbackComplete?: boolean;
    /** Called from a skip change, which is allowed to reopen a day it closed
     *  as SKIPPED. A log never reopens a SKIPPED day: that could be a missed
     *  workout someone closed on purpose. */
    fromSkip?: boolean;
    /** Internal: a linked day being settled (no further links). */
    linked?: boolean;
  },
): Promise<void> {
  await settleOne(userId, dateISO, opts);
  // One cardio covers every workout trained that day (0.924.0), so a day and
  // the days it's linked to by late logging settle together: a late day done
  // today, and the day a late day was done on.
  if (!opts?.linked) {
    for (const d of await linkedDays(userId, dateISO)) await settleOne(userId, d);
  }
}

/** Days tied to this one by late logging (0.924.0): earlier days logged on it,
 *  and the days it was logged on. */
async function linkedDays(userId: string, dateISO: string): Promise<string[]> {
  const day = toDateColumn(dateISO);
  const rows = (await prisma.workoutSession.findMany({
    where: {
      userId,
      isRest: false,
      OR: [{ completedOn: day, date: { lt: day } }, { date: day, completedOn: { not: null } }],
    },
    select: { date: true, completedOn: true },
  })) as { date: Date; completedOn: Date | null }[];
  const out = new Set<string>();
  for (const r of rows) {
    const d = fromDateColumn(r.date);
    const c = r.completedOn ? fromDateColumn(r.completedOn) : null;
    if (d !== dateISO) out.add(d);
    if (c && c !== dateISO) out.add(c);
  }
  return [...out];
}

async function settleOne(
  userId: string,
  dateISO: string,
  opts?: { fallbackComplete?: boolean; fromSkip?: boolean },
): Promise<void> {
  const target = await workoutTaskTarget(userId, dateISO, !!opts?.fallbackComplete);
  if (target === "LEAVE") return;
  if (target === "COMPLETE") {
    await completeWorkoutTask(userId, dateISO);
    return;
  }
  const task = (await prisma.task.findFirst({
    where: { userId, category: "EXERCISE", dueDate: toDateColumn(dateISO) },
    select: { id: true, status: true },
  })) as { id: string; status: string } | null;
  if (task) {
    const keep = task.status === "SKIPPED" && target === "PENDING" && !opts?.fromSkip;
    if (task.status !== target && !keep) {
      await prisma.task.update({
        where: { id: task.id },
        data: { status: target, completedAt: null },
      });
    }
  }
  revalidatePath(`/person/${userId}`);
}

/**
 * What the day's workout task should be, by the rules above. "LEAVE" = don't
 * touch it (a rest day, or nothing planned and no fallback). Read-only, so the
 * one-time repair below can use it while a page is rendering.
 */
async function workoutTaskTarget(
  userId: string,
  dateISO: string,
  fallbackComplete: boolean,
): Promise<"COMPLETE" | "SKIPPED" | "PENDING" | "LEAVE"> {
  const date = toDateColumn(dateISO);
  const rest = await prisma.workoutSession.findFirst({
    where: { userId, date, isRest: true },
    select: { id: true },
  });
  if (rest) return "LEAVE";

  const progress = await loadDayPlanProgress(userId, dateISO);
  if (progress.planCount === 0) return fallbackComplete ? "COMPLETE" : "LEAVE";

  // On a planned day the plan decides (v0.649). Extras — a game confirmed from
  // the calendar, a run, a custom entry, conditioning, a warm-up — don't
  // finish it. The one override is a plain "I worked out": a bare session with
  // no name, category or event, which only that button makes.
  const bare = await prisma.workoutSession.findFirst({
    where: { userId, date, isRest: false, name: null, category: null, sourceEventId: null },
    select: { id: true },
  });

  if ((progress.done && progress.logged) || bare) return "COMPLETE";
  return progress.done ? "SKIPPED" : "PENDING";
}

// V2 (v0.649): re-judge once more under the plan-decides rule, so a day an
// extra (a game) marked complete with the plan still open reopens.
const RESETTLE_KEY = "workout.settledV2";

/**
 * One-time repair (v0.586.1). Before v0.586 logging ONE movement completed the
 * whole day, and v0.586 only re-judges a day when something on it is logged or
 * skipped — so a day half-logged under the old rule kept saying "Complete for
 * today!". This re-judges each COMPLETE workout task in the overdue window
 * once, and reopens the ones the plan says aren't done. It only ever lowers a
 * COMPLETE; anything else is left as it is. Runs from the task generator (every
 * dashboard load, web and phone) and records that it ran, so it is a single
 * pass. No revalidatePath: it runs while a page renders, before the page reads.
 */
export async function resettleCompletedWorkoutsOnce(
  fromISO: string,
  toISO: string,
): Promise<void> {
  const done = await prisma.appSetting.findUnique({ where: { key: RESETTLE_KEY } });
  if (done) return;
  const tasks = (await prisma.task.findMany({
    where: {
      category: "EXERCISE",
      status: "COMPLETE",
      generatedFrom: { startsWith: "workout:" },
      dueDate: { gte: toDateColumn(fromISO), lte: toDateColumn(toISO) },
    },
    select: { id: true, userId: true, dueDate: true },
  })) as { id: string; userId: string; dueDate: Date }[];
  for (const t of tasks) {
    const iso = fromDateColumn(t.dueDate);
    const target = await workoutTaskTarget(t.userId, iso, false);
    if (target === "PENDING" || target === "SKIPPED") {
      await prisma.task.update({
        where: { id: t.id },
        data: { status: target, completedAt: null },
      });
    }
  }
  await prisma.appSetting.upsert({
    where: { key: RESETTLE_KEY },
    update: { value: new Date().toISOString() },
    create: { key: RESETTLE_KEY, value: new Date().toISOString() },
  });
}

// V3 (v0.718): today only, under the v0.716 rule (warm-ups, cardio and a
// sport's warm-up count; an open movement isn't done). Past days keep what
// they were judged as, so the new rule never turns them overdue after the fact.
// V4 (v0.720): again, both ways, after a sport's warm-up stopped counting.
const RESETTLE_TODAY_KEY = "workout.settledV4";

export async function resettleTodayOnce(todayISO: string): Promise<void> {
  const done = await prisma.appSetting.findUnique({ where: { key: RESETTLE_TODAY_KEY } });
  if (done) return;
  const tasks = (await prisma.task.findMany({
    where: {
      category: "EXERCISE",
      status: { in: ["COMPLETE", "PENDING"] as never },
      generatedFrom: { startsWith: "workout:" },
      dueDate: toDateColumn(todayISO),
    },
    select: { id: true, userId: true, status: true },
  })) as { id: string; userId: string; status: string }[];
  for (const t of tasks) {
    const target = await workoutTaskTarget(t.userId, todayISO, false);
    if (target === "LEAVE" || target === t.status) continue;
    await prisma.task.update({
      where: { id: t.id },
      data: { status: target, completedAt: target === "COMPLETE" ? new Date() : null },
    });
  }
  await prisma.appSetting.upsert({
    where: { key: RESETTLE_TODAY_KEY },
    update: { value: new Date().toISOString() },
    create: { key: RESETTLE_TODAY_KEY, value: new Date().toISOString() },
  });
}

// 0.924.0: one rule for a day, on time or late, and one cardio covering every
// workout trained that day. Days in the overdue window re-judged once so a
// late day already finished (its cardio covered by the day it was done on)
// closes. Only ever closes a day: nothing open is reopened after the fact.
const RESETTLE_LATE_KEY = "workout.settledLateV1";

export async function resettleLateDaysOnce(todayISO: string): Promise<void> {
  const done = await prisma.appSetting.findUnique({ where: { key: RESETTLE_LATE_KEY } });
  if (done) return;
  const from = new Date(`${todayISO}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 6);
  const tasks = (await prisma.task.findMany({
    where: {
      category: "EXERCISE",
      status: "PENDING",
      generatedFrom: { startsWith: "workout:" },
      dueDate: { gte: from, lt: toDateColumn(todayISO) },
    },
    select: { id: true, userId: true, dueDate: true },
  })) as { id: string; userId: string; dueDate: Date }[];
  for (const t of tasks) {
    const target = await workoutTaskTarget(t.userId, fromDateColumn(t.dueDate), false);
    if (target !== "COMPLETE" && target !== "SKIPPED") continue;
    await prisma.task.update({
      where: { id: t.id },
      data: { status: target, completedAt: target === "COMPLETE" ? new Date() : null },
    });
  }
  await prisma.appSetting.upsert({
    where: { key: RESETTLE_LATE_KEY },
    update: { value: new Date().toISOString() },
    create: { key: RESETTLE_LATE_KEY, value: new Date().toISOString() },
  });
}

/**
 * Skip or un-skip one planned movement for a day, then settle the day. A
 * skipped movement counts as done for it. `poolExerciseId` empty means the
 * plan itself (a HIIT workout logged as one result).
 */
export async function setMovementSkipped(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  poolExerciseId: string,
  skipped: boolean,
): Promise<boolean> {
  // A day extra (v0.667) skips like a plan entry.
  const plan = isExtraId(plannedWorkoutId)
    ? await extraPlanFor(userId, plannedWorkoutId)
    : ((await prisma.plannedWorkout.findUnique({
        where: { id: plannedWorkoutId },
        select: { userId: true },
      })) as { userId: string } | null);
  if (!plan || plan.userId !== userId) return false;
  const slot = poolExerciseId || planSlot(plannedWorkoutId);
  const date = toDateColumn(dateISO);
  if (skipped) {
    await prisma.workoutMovementSkip.upsert({
      where: { userId_date_slot: { userId, date, slot } },
      update: {},
      create: { userId, date, slot },
    });
  } else {
    await prisma.workoutMovementSkip.deleteMany({
      where: { userId, date, slot },
    });
  }
  await settleWorkoutTask(userId, dateISO, { fromSkip: true });
  return true;
}

/**
 * Skip (or un-skip) one program's workout for a day (v0.749), when two run:
 * every movement on its entries that day; the other program's stay as they
 * are.
 */
export async function setProgramDaySkipped(userId: string, dateISO: string, programId: string, skipped: boolean): Promise<boolean> {
  const block = (await dayProgramBlocks(userId, dateISO)).find((b) => b.programId === programId);
  if (!block) return false;
  const rows = (await prisma.plannedWorkout.findMany({
    where: { userId, id: { in: block.plannedWorkoutIds } },
    select: { id: true, exercises: { select: { poolExerciseId: true } } },
  })) as { id: string; exercises: { poolExerciseId: string }[] }[];
  for (const r of rows) {
    if (r.exercises.length === 0) await setMovementSkipped(userId, dateISO, r.id, "", skipped);
    for (const e of r.exercises) await setMovementSkipped(userId, dateISO, r.id, e.poolExerciseId, skipped);
  }
  return true;
}

export async function findOrCreateSession(
  userId: string,
  dateISO: string,
): Promise<string> {
  const date = toDateColumn(dateISO);
  // Reuse ONLY the day's own scheduled/placeholder session — one with no name,
  // category, or source event. Named custom logs, sport confirms, and rest days
  // are real, separate entries: a day can hold several, so grabbing "the first"
  // one and overwriting it was silently destroying logged workouts.
  const found = await prisma.workoutSession.findFirst({
    where: {
      userId,
      date,
      isRest: false,
      name: null,
      category: null,
      sourceEventId: null,
    },
    select: { id: true },
  });
  if (found) return found.id;
  const created = await prisma.workoutSession.create({
    data: { userId, date },
  });
  return created.id;
}

/**
 * "I worked out today" without set-by-set detail: create a placeholder session
 * and complete the day's workout task. `worked = false` undoes a placeholder —
 * it removes only empty sessions (never a real logged one) and reopens the task
 * if nothing real remains. Mirrors the web's markWorkedOut.
 */
export async function setWorkedOut(
  userId: string,
  dateISO: string,
  worked: boolean,
): Promise<void> {
  const date = toDateColumn(dateISO);
  if (worked) {
    const existing = await prisma.workoutSession.findFirst({
      where: { userId, date, isRest: false },
      select: { id: true },
    });
    if (!existing) {
      await prisma.workoutSession.create({ data: { userId, date } });
    }
    await completeWorkoutTask(userId, dateISO);
    return;
  }
  // Undo ONLY a bare "I worked out" placeholder: no sets, and no name,
  // category, or source event. A sport confirm (category SPORT, sourceEventId
  // set), a named session, or anything with logged sets is a real workout and
  // must survive un-marking the day — deleting those was silently dropping
  // logged workouts.
  await prisma.workoutSession.deleteMany({
    where: {
      userId,
      date,
      isRest: false,
      sets: { none: {} },
      name: null,
      category: null,
      sourceEventId: null,
    },
  });
  const remaining = await prisma.workoutSession.count({
    where: { userId, date, isRest: false },
  });
  if (remaining === 0) {
    const task = await prisma.task.findFirst({
      where: {
        userId,
        category: "EXERCISE",
        dueDate: date,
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
}

/** Mark the day a rest day. Mirrors the web's restDay. */
export async function setRestDay(
  userId: string,
  dateISO: string,
): Promise<void> {
  const date = toDateColumn(dateISO);
  // Convert only a bare, empty placeholder into the rest marker. If the day
  // holds real logged sessions (named, with sets, a sport confirm, etc.), leave
  // them alone and add a separate rest marker — marking a day rest must never
  // delete or hide a workout that was actually logged.
  const placeholder = await prisma.workoutSession.findFirst({
    where: {
      userId,
      date,
      isRest: false,
      name: null,
      category: null,
      sourceEventId: null,
      sets: { none: {} },
    },
    select: { id: true },
  });
  if (placeholder) {
    await prisma.workoutSession.update({
      where: { id: placeholder.id },
      data: { isRest: true, finished: false },
    });
  } else {
    const existingRest = await prisma.workoutSession.findFirst({
      where: { userId, date, isRest: true },
      select: { id: true },
    });
    if (!existingRest) {
      await prisma.workoutSession.create({
        data: { userId, date, isRest: true, finished: false },
      });
    }
  }
  await skipWorkoutTask(userId, dateISO);
}

export type WorkoutLogEntry = {
  exerciseId: string;
  weight?: number | null;
  reps?: number | null;
  distance?: number | null;
  meters?: number | null;
  seconds?: number | null;
  unit?: string | null;
  finished?: boolean;
};

/**
 * The guard-free core of logSession, shared by the web action and the mobile
 * API. Records one summary set (setNumber 1) per exercise on the day's session
 * and completes the workout task. An entry with no values clears that exercise's
 * set. Mirrors the web's logSession exactly.
 */
export async function logWorkoutSession(
  userId: string,
  dateISO: string,
  entries: WorkoutLogEntry[],
  opts?: { finished?: boolean; notes?: string },
): Promise<void> {
  const sessionId = await findOrCreateSession(userId, dateISO);

  await prisma.workoutSession.update({
    where: { id: sessionId },
    data: {
      finished: opts?.finished ?? true,
      isRest: false,
      ...(opts?.notes !== undefined ? { notes: opts.notes.slice(0, 300) } : {}),
    },
  });

  for (const e of entries) {
    if (!e.exerciseId) continue;
    const hasValue =
      e.weight != null ||
      e.reps != null ||
      e.distance != null ||
      e.meters != null ||
      e.seconds != null;

    if (!hasValue) {
      await prisma.sessionSet.deleteMany({
        where: { sessionId, exerciseId: e.exerciseId, setNumber: 1 },
      });
      continue;
    }

    await prisma.sessionSet.upsert({
      where: {
        sessionId_exerciseId_setNumber: {
          sessionId,
          exerciseId: e.exerciseId,
          setNumber: 1,
        },
      },
      update: {
        weight: e.weight ?? null,
        reps: e.reps ?? null,
        distance: e.distance ?? null,
        meters: e.meters ?? null,
        seconds: e.seconds ?? null,
        unit: e.unit ?? null,
        finished: e.finished ?? true,
      },
      create: {
        sessionId,
        exerciseId: e.exerciseId,
        setNumber: 1,
        weight: e.weight ?? null,
        reps: e.reps ?? null,
        distance: e.distance ?? null,
        meters: e.meters ?? null,
        seconds: e.seconds ?? null,
        unit: e.unit ?? null,
        finished: e.finished ?? true,
      },
    });
  }

  // Settled by the plan (v0.649): an extra logged on a planned day doesn't
  // finish it; on a day with nothing planned it does, as before.
  await settleWorkoutTask(userId, dateISO, { fallbackComplete: true });
}

export type PlannedLogEntry = {
  poolExerciseId: string | null;
  metric: string;
  value: number;
  unit: string;
  /** Set when this movement was swapped in for a planned one for this day only:
   *  the PLANNED movement's id. Stored on the set so the day's plan can show
   *  what was actually done in that slot instead of a blank row. */
  swappedFrom?: string | null;
  /** For a WEIGHT entry: how many reps that top set was. The RECORD stays the
   *  weight — reps are carried alongside it so "185 x 5" and "185 x 12" stop
   *  being the same log. Optional, so older clients keep working unchanged. */
  reps?: number | null;
};

/**
 * Log a planned workout (a named plan of shared pool movements, e.g. "Legs"):
 * one value per movement, typed by its metric. Edit-friendly — reuses the day's
 * session and replaces its sets — then completes the workout task. Mirrors the
 * web's completePlannedWorkout, adapted to a single editable session per day.
 */
export async function logPlannedWorkout(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  entries: PlannedLogEntry[],
  opts?: {
    replace?: boolean;
    detectConflict?: boolean;
    /** The day this was ACTUALLY logged, when it differs from `dateISO`.
     *  `dateISO` stays the day the workout counts for (adherence is keyed on
     *  it); this is only what gets DISPLAYED. The client has to tell us —
     *  inferring "past date means catch-up" would stamp today onto a
     *  deliberately back-dated log from the app's own date picker. */
    completedOnISO?: string | null;
  },
): Promise<{ conflict: LogConflict } | null> {
  const plan = isExtraId(plannedWorkoutId)
    ? await extraPlanFor(userId, plannedWorkoutId)
    : await prisma.plannedWorkout.findUnique({
        where: { id: plannedWorkoutId },
        select: { name: true, category: true, userId: true },
      });
  if (!plan || plan.userId !== userId) return null;

  const date = toDateColumn(dateISO);
  // Null whenever the two agree, which is every same-day log and every
  // deliberate back-date — so there is nothing to store and nothing to undo.
  const completedOn =
    opts?.completedOnISO &&
    /^\d{4}-\d{2}-\d{2}$/.test(opts.completedOnISO) &&
    opts.completedOnISO !== dateISO
      ? toDateColumn(opts.completedOnISO)
      : null;
  // Reuse THIS plan's own session for the day (so re-logging edits it), never
  // whichever session happens to be first — that could be a custom log.
  const own = await prisma.workoutSession.findFirst({
    where: {
      userId,
      date,
      isRest: false,
      name: plan.name,
      category: plan.category,
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      sets: {
        orderBy: { setNumber: "asc" },
        select: {
          poolExerciseId: true,
          swappedFromId: true,
          weight: true,
          reps: true,
          distance: true,
          meters: true,
          seconds: true,
          unit: true,
        },
      },
    },
  });
  // A movement logged set by set (the web's day page) keeps every set when an
  // older single-value client sends back the same top set unchanged: the phone
  // re-sends a plan's movements on Log, and replacing five sets with their top
  // one would quietly lose four. A changed value is an edit and replaces as
  // before.
  if (own) {
    const ownSets = own.sets as {
      poolExerciseId: string | null;
      swappedFromId: string | null;
      weight: number | null;
      reps: number | null;
      distance: number | null;
      meters: number | null;
      seconds: number | null;
    }[];
    entries = entries.filter((e) => {
      const slot = e.swappedFrom ?? e.poolExerciseId;
      if (!slot) return true;
      const existing = ownSets.filter((x) => (x.swappedFromId ?? x.poolExerciseId) === slot);
      if (existing.length < 2) return true;
      const top = topSet(existing);
      if (!top) return true;
      const same =
        e.metric === "WEIGHT"
          ? top.weight === e.value && (e.reps == null || e.reps === top.reps)
          : e.metric === "REPS"
            ? top.reps === e.value
            : e.metric === "DURATION"
              ? top.seconds === Math.round(e.value)
              : e.metric === "METERS"
                ? top.meters === e.value
                : top.distance === e.value;
      return !same;
    });
  }

  // The movements this submission covers. A swapped set occupies its planned
  // movement's slot, so both ids count.
  const touched = new Set<string>();
  for (const e of entries) {
    if (e.poolExerciseId) touched.add(e.poolExerciseId);
    if (e.swappedFrom) touched.add(e.swappedFrom);
  }
  if (own && opts?.detectConflict && !opts?.replace) {
    // Only a movement already logged is a conflict. Asking about the plan as
    // a whole meant the second movement of a three-movement day always asked
    // "already logged — update?" though nothing of it had been logged.
    type OwnSet = {
      poolExerciseId: string | null;
      swappedFromId: string | null;
      weight: number | null;
      reps: number | null;
      distance: number | null;
      meters: number | null;
      seconds: number | null;
      unit: string | null;
    };
    const clash = (own.sets as OwnSet[]).find((x: OwnSet) =>
      touched.size === 0
        ? x.poolExerciseId == null
        : (x.poolExerciseId != null && touched.has(x.poolExerciseId)) ||
          (x.swappedFromId != null && touched.has(x.swappedFromId)),
    );
    if (clash) {
      return { conflict: { name: plan.name, summary: summarizeSet(clash) } };
    }
  }
  const sessionId =
    own?.id ??
    (
      await prisma.workoutSession.create({
        data: {
          userId,
          date,
          completedOn,
          name: plan.name,
          category: plan.category,
          finished: true,
          isRest: false,
        },
      })
    ).id;
  await prisma.workoutSession.update({
    where: { id: sessionId },
    data: {
      name: plan.name,
      category: plan.category,
      finished: true,
      isRest: false,
      // Only ever SET, never cleared. This path also runs when an existing
      // session is edited, and a client that sends no completedOn (an older
      // app, or a same-day edit) must not erase the day a catch-up was
      // actually done on.
      ...(completedOn ? { completedOn } : {}),
    },
  });
  // Clear only the movements this submission covers, not the whole session.
  // Re-logging a plan still replaces what it sends, but a card that holds part
  // of a plan (one muscle group of several) no longer wipes the rest of the
  // day's work on its way in. A swapped set occupies its planned movement's
  // slot, so both ids have to be matched or the old set survives as a double.
  if (touched.size > 0) {
    const ids = [...touched];
    await prisma.sessionSet.deleteMany({
      where: {
        sessionId,
        OR: [
          { poolExerciseId: { in: ids } },
          { swappedFromId: { in: ids } },
        ],
      },
    });
  } else if (entries.length > 0) {
    // A one-result plan (HIIT, a run): its sets carry no movement id.
    await prisma.sessionSet.deleteMany({
      where: { sessionId, poolExerciseId: null },
    });
  }
  // An empty submission ("Mark complete" on a plan with nothing to enter, or a
  // Log tapped with the box blank) deletes nothing. It used to clear the whole
  // session, taking every other movement already logged on the plan with it.

  let setNumber = 0;
  for (const e of entries) {
    if (!Number.isFinite(e.value) || e.value <= 0) continue;
    setNumber++;
    const set: {
      sessionId: string;
      poolExerciseId: string | null;
      swappedFromId: string | null;
      setNumber: number;
      unit: string | null;
      finished: boolean;
      weight?: number;
      reps?: number;
      distance?: number;
      meters?: number;
      seconds?: number;
    } = {
      sessionId,
      poolExerciseId: e.poolExerciseId,
      // Only meaningful when it differs from the movement actually logged.
      swappedFromId:
        e.swappedFrom && e.swappedFrom !== e.poolExerciseId ? e.swappedFrom : null,
      setNumber,
      unit: e.unit || null,
      finished: true,
    };
    switch (e.metric) {
      case "WEIGHT":
        set.weight = e.value;
        if (e.reps != null && Number.isFinite(e.reps) && e.reps > 0) {
          set.reps = Math.round(e.reps);
        }
        break;
      case "REPS":
        set.reps = Math.round(e.value);
        break;
      case "DISTANCE":
        set.distance = e.value;
        break;
      case "METERS":
        set.meters = e.value;
        break;
      case "DURATION":
        set.seconds = Math.round(e.value);
        break;
    }
    await prisma.sessionSet.create({ data: set });
  }

  // Logging a movement un-skips it: it was done after all.
  const slots = [...touched];
  if (slots.length === 0) slots.push(planSlot(plannedWorkoutId));
  await prisma.workoutMovementSkip.deleteMany({
    where: { userId, date, slot: { in: slots } },
  });

  // Not completeWorkoutTask: one movement of several is not the whole day.
  await settleWorkoutTask(userId, dateISO, { fallbackComplete: true });
  return null;
}

export type MovementSetIn = {
  weight?: number | null;
  reps?: number | null;
  seconds?: number | null;
  /** A Max test single tried and not made (0.928.0). */
  missed?: boolean | null;
};

/**
 * Save one planned movement's sets for a day, replacing whatever that
 * movement had: the day page's logger sends every set it has saved each time
 * a set is ticked, removed or the movement is finished, so the call is the
 * same whether it adds, edits or removes, and safe to repeat.
 *
 * `slotId` is the PLANNED movement. `loggedId` is what was actually done
 * (the same, or a swap for the day), stored the way swaps always have been:
 * on the swapped movement with `swappedFromId` pointing at the planned one.
 *
 * An empty `sets` clears the movement, and the plan's session too once
 * nothing is left in it, so a day emptied by mistake reads as not logged.
 * `dateISO` is the day it counts for; `completedOnISO` (catching up on a
 * missed day) is when it was really done, exactly as for logPlannedWorkout.
 */
export type SetData = { weight?: number; reps?: number | null; seconds?: number };

/**
 * What each logged set stores (v0.864.1), by how the movement is measured.
 * Kept apart and tested so a field typed in can't be dropped on save again:
 * a timed hold's weight was, from v0.677.1 until this.
 */
export function setRowsFor(metric: string, sets: MovementSetIn[]): SetData[] {
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
  const rows: SetData[] = [];
  for (const s of sets) {
    const weight = num(s.weight);
    const reps = num(s.reps);
    const seconds = num(s.seconds);
    // A missed single (0.928.0) is kept apart (MissedSet), not a set.
    if (s.missed === true) continue;
    if (metric === "WEIGHT" && weight != null) {
      rows.push({ weight, reps: reps != null ? Math.round(reps) : null });
    } else if (metric === "REPS" && reps != null) {
      rows.push({ reps: Math.round(reps) });
    } else if (metric === "DURATION" && seconds != null) {
      rows.push(weight != null ? { weight, seconds: Math.round(seconds) } : { seconds: Math.round(seconds) });
    }
  }
  return rows;
}

export async function logMovementSets(
  userId: string,
  dateISO: string,
  plannedWorkoutId: string,
  slotId: string,
  input: { loggedId: string; metric: string; unit: string; sets: MovementSetIn[] },
  /** `open` (v0.716): sets still to tick and Log not pressed, so the movement
   *  doesn't count as done yet. Absent or false = finished. */
  opts?: { completedOnISO?: string | null; open?: boolean },
): Promise<"ok" | "not_found"> {
  const plan = (isExtraId(plannedWorkoutId)
    ? await extraPlanFor(userId, plannedWorkoutId)
    : await prisma.plannedWorkout.findUnique({
        where: { id: plannedWorkoutId },
        select: {
          name: true,
          category: true,
          userId: true,
          exercises: { select: { poolExerciseId: true } },
        },
      })) as {
    name: string;
    category: DbWorkoutCategory | null;
    userId: string;
    exercises: { poolExerciseId: string }[];
  } | null;
  if (!plan || plan.userId !== userId) return "not_found";
  if (!plan.exercises.some((e) => e.poolExerciseId === slotId)) return "not_found";
  const loggedId = input.loggedId || slotId;
  if (loggedId !== slotId) {
    const exists = await prisma.poolExercise.findUnique({ where: { id: loggedId }, select: { id: true } });
    if (!exists) return "not_found";
  }

  const rows = setRowsFor(input.metric, input.sets);
  // Each made set keeps its place among the day's sets (0.928.0), so a missed
  // single shows where it was tried.
  const positions: number[] = [];
  const missed: { position: number; weight: number }[] = [];
  input.sets.forEach((s, i) => {
    if (s.missed === true) {
      if (typeof s.weight === "number" && Number.isFinite(s.weight) && s.weight > 0) missed.push({ position: i + 1, weight: s.weight });
    } else if (setRowsFor(input.metric, [s]).length > 0) positions.push(i + 1);
  });

  const date = toDateColumn(dateISO);
  const completedOn =
    opts?.completedOnISO &&
    /^\d{4}-\d{2}-\d{2}$/.test(opts.completedOnISO) &&
    opts.completedOnISO !== dateISO
      ? toDateColumn(opts.completedOnISO)
      : null;

  let session = (await prisma.workoutSession.findFirst({
    where: { userId, date, isRest: false, name: plan.name, category: plan.category },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  })) as { id: string } | null;
  if (!session && rows.length > 0) {
    session = (await prisma.workoutSession.create({
      data: {
        userId,
        date,
        completedOn,
        name: plan.name,
        category: plan.category,
        finished: true,
        isRest: false,
        // A program's light or test week: charts draw the day hollow.
        intent: await dayIntentFor(userId, dateISO),
      },
      select: { id: true },
    })) as { id: string };
  } else if (session && completedOn) {
    // Only ever set, never cleared, as in logPlannedWorkout.
    await prisma.workoutSession.update({ where: { id: session.id }, data: { completedOn } });
  }

  if (session) {
    await prisma.sessionSet.deleteMany({
      where: {
        sessionId: session.id,
        OR: [{ poolExerciseId: { in: [...new Set([slotId, loggedId])] } }, { swappedFromId: slotId }],
      },
    });
    let setNumber = 0;
    for (const [ri, r] of rows.entries()) {
      setNumber = positions[ri] ?? setNumber + 1;
      await prisma.sessionSet.create({
        data: {
          sessionId: session.id,
          poolExerciseId: loggedId,
          swappedFromId: loggedId !== slotId ? slotId : null,
          setNumber,
          unit: input.unit || null,
          finished: true,
          ...r,
        },
      });
    }
    if (rows.length === 0) {
      const left = await prisma.sessionSet.count({ where: { sessionId: session.id } });
      if (left === 0) await prisma.workoutSession.delete({ where: { id: session.id } });
    }
  }

  // Missed singles (0.928.0): replaced with each save, like the sets.
  await prisma.missedSet.deleteMany({ where: { userId, date, slot: slotId } });
  if (missed.length > 0) {
    await prisma.missedSet.createMany({
      data: missed.map((m) => ({ userId, date, slot: slotId, poolExerciseId: loggedId, position: m.position, weight: m.weight, unit: input.unit || null })),
    });
  }

  if (rows.length > 0) {
    // Logging a movement un-skips it: it was done after all.
    await prisma.workoutMovementSkip.deleteMany({ where: { userId, date, slot: slotId } });
  }
  const mark = openSlot(plannedWorkoutId, slotId);
  await setDayNote(userId, dateISO, DAY_NOTE.openMove, opts?.open && rows.length > 0 ? "1" : null, mark);
  await markCircuit(userId, dateISO, plannedWorkoutId);
  await settleWorkoutTask(userId, dateISO, { fallbackComplete: true });
  return "ok";
}

/**
 * An endurance circuit or carry finisher (v0.754): once anything in it is
 * logged that day, its minutes count toward the endurance heart (a marker,
 * "<minutes>|<name>"); cleared when nothing in it is logged any more. High
 * reps elsewhere never count.
 */
async function markCircuit(userId: string, dateISO: string, plannedWorkoutId: string): Promise<void> {
  const date = toDateColumn(dateISO);
  if (isExtraId(plannedWorkoutId)) return;
  const row = (await prisma.plannedWorkout.findUnique({
    where: { id: plannedWorkoutId },
    select: { core: true, exercises: { select: { poolExerciseId: true } } },
  })) as { core: unknown; exercises: { poolExerciseId: string }[] } | null;
  const day = row?.core as { kind?: string; rotation?: string[]; at?: number } | null | undefined;
  if (!row || !day || (day.kind !== "endurance" && day.kind !== "carry")) return;
  const ids = row.exercises.map((e) => e.poolExerciseId);
  const logged = (await prisma.sessionSet.count({
    where: { poolExerciseId: { in: ids }, session: { userId, date, isRest: false } },
  })) as number;
  if (logged === 0) {
    await setDayNote(userId, dateISO, DAY_NOTE.endurance, null, plannedWorkoutId);
    return;
  }
  const kind = day.kind === "carry" ? "carry" : "endurance";
  const id = day.rotation?.[day.at ?? 0];
  const { coreWorkoutsFor } = await import("@/lib/workouts/core-run");
  const w = (await coreWorkoutsFor(userId, kind)).find((x) => x.id === id);
  const answer = enduranceNote(w?.minutes ?? 15, w?.name ?? (kind === "carry" ? "Carries" : "Circuit"));
  await setDayNote(userId, dateISO, DAY_NOTE.endurance, answer, plannedWorkoutId);
}

/** Delete one of the caller's own workout sessions (for the Recent page's
 *  "remove a mistake"). Cascade removes its sets. */
export async function deleteWorkoutSessionOwned(
  sessionId: string,
  userId: string,
): Promise<"ok" | "not_found" | "forbidden"> {
  const s = await prisma.workoutSession.findUnique({
    where: { id: sessionId },
    select: { userId: true },
  });
  if (!s) return "not_found";
  if (s.userId !== userId) return "forbidden";
  await prisma.workoutSession.delete({ where: { id: sessionId } });
  return "ok";
}

export type CustomLogInput = {
  poolExerciseId?: string | null;
  hiitWorkoutId?: string | null; // a named HIIT/CrossFit workout logged as one result
  category?: string | null; // WorkoutCategory, for metric-only logs (a run, a row)
  metric: string;
  value: number;
  unit: string;
  load?: number | null;
  /** For a WEIGHT log: how many reps that set was. The weight stays the
   *  record; reps ride alongside it, as on a planned log. */
  reps?: number | null;
  notes?: string;
  replace?: boolean; // overwrite the same movement already logged that day
  detectConflict?: boolean; // report a same-movement conflict instead of writing
};

/**
 * Log an ad-hoc "different workout" — a pool movement or a metric-only activity.
 * Each is its own named session (a day can hold several). The web's
 * logCustomWorkout calls this too; completes the workout task.
 */
export async function logCustomEntry(
  userId: string,
  dateISO: string,
  input: CustomLogInput,
): Promise<{ conflict: LogConflict } | null> {
  if (!Number.isFinite(input.value) || input.value <= 0) return null;

  let name: string;
  let category: WorkoutCategory;
  let poolExerciseId: string | null = null;
  if (input.hiitWorkoutId) {
    const w = await prisma.hiitWorkout.findFirst({
      where: {
        id: input.hiitWorkoutId,
        OR: [{ ownerId: null, approved: true }, { ownerId: userId }],
      },
      select: { name: true },
    });
    if (!w) return null;
    name = w.name;
    category = "HIIT" as WorkoutCategory;
  } else if (input.poolExerciseId) {
    const pool = await prisma.poolExercise.findUnique({
      where: { id: input.poolExerciseId },
      select: { name: true, category: true },
    });
    if (!pool) return null;
    name = pool.name;
    category = pool.category as WorkoutCategory;
    poolExerciseId = input.poolExerciseId;
  } else if (input.category) {
    category = input.category as WorkoutCategory;
    name = CATEGORY_LABEL[category];
  } else {
    return null;
  }

  const unit = input.unit.trim().slice(0, 8);
  const date = toDateColumn(dateISO);

  const existing = await prisma.workoutSession.findFirst({
    where: { userId, date, isRest: false, name },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      sets: {
        orderBy: { setNumber: "asc" },
        take: 1,
        select: {
          weight: true,
          reps: true,
          distance: true,
          meters: true,
          seconds: true,
          unit: true,
        },
      },
    },
  });
  if (existing && input.detectConflict && !input.replace) {
    const summary = existing.sets[0] ? summarizeSet(existing.sets[0]) : name;
    return { conflict: { name, summary } };
  }

  let sessionId: string;
  if (existing && input.replace) {
    sessionId = existing.id;
    await prisma.workoutSession.update({
      where: { id: sessionId },
      data: {
        category,
        finished: true,
        isRest: false,
        notes: input.notes?.slice(0, 300) || null,
      },
    });
    await prisma.sessionSet.deleteMany({ where: { sessionId } });
  } else {
    const session = await prisma.workoutSession.create({
      data: {
        userId,
        date,
        name,
        category,
        finished: true,
        isRest: false,
        notes: input.notes?.slice(0, 300) || null,
      },
    });
    sessionId = session.id;
  }

  const set: {
    sessionId: string;
    poolExerciseId: string | null;
    setNumber: number;
    unit: string | null;
    finished: boolean;
    weight?: number;
    reps?: number;
    distance?: number;
    meters?: number;
    seconds?: number;
  } = {
    sessionId,
    poolExerciseId,
    setNumber: 1,
    unit: unit || null,
    finished: true,
  };
  switch (input.metric) {
    case "WEIGHT":
      set.weight = input.value;
      if (input.reps != null && Number.isFinite(input.reps) && input.reps > 0) {
        set.reps = Math.round(input.reps);
      }
      break;
    case "REPS":
      set.reps = Math.round(input.value);
      break;
    case "DISTANCE":
      set.distance = input.value;
      break;
    case "METERS":
      set.meters = input.value;
      break;
    case "DURATION":
      set.seconds = Math.round(input.value);
      break;
  }
  if (input.load != null && input.load > 0 && set.weight == null) {
    set.weight = input.load;
  }
  await prisma.sessionSet.create({ data: set });

  await settleWorkoutTask(userId, dateISO, { fallbackComplete: true });
  return null;
}
