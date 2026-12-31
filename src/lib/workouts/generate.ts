import { Category } from "@/generated/prisma/client";
import { loadPlayRules, playsIn } from "@/lib/sport/playing";
import { replacedOccurrences } from "@/lib/calendar/overrides";
import { OPTIONAL_CATEGORIES } from "@/lib/workouts/blocks";
import { occurrenceSpanMs } from "@/lib/calendar/repeat-span";
import { prisma } from "@/lib/prisma";
import { parseSwaps, planWeekday } from "@/lib/workouts/day-swap";
import {
  addDays,
  dayOfWeek,
  daysBetween,
  fromDateColumn,
  householdTz,
  localParts,
  toDateColumn,
  todayISO,
} from "@/lib/dates";
import { occurrencesIn } from "@/lib/calendar/recur";
import {
  isRotationWorkoutDay,
  type RotationShape,
} from "@/lib/workouts/rotation";
import { WORKOUT_OVERDUE_MAX } from "@/lib/settings";
import { resettleCompletedWorkoutsOnce, resettleLateDaysOnce, resettleTodayOnce } from "@/lib/workouts/mark";
import { snapshotPlannedPartsAll } from "@/lib/queries/workout-log";

const HORIZON_DAYS = 14;

/**
 * The dashboard's workout task is binary: on a day a person has any scheduled
 * exercise, they get one "Worked out?" task. Logging a session completes it
 * (handled in the log action); this only keeps the pending prompts in line
 * with the schedule, the same reconciling shape as chores.
 *
 * generatedFrom is `workout:<userId>` — one prompt per person per day. Ad-hoc
 * logged days get their own completed task from the log action and are left
 * alone here.
 */
export async function generateWorkoutTasks(
  fromISO: string = todayISO(),
  days: number = HORIZON_DAYS,
): Promise<{ created: number; removed: number }> {
  const toISO = addDays(fromISO, days - 1);
  // Always cover the overdue window behind the requested start, whatever the
  // caller passed — otherwise a scheduled day that slipped by (the generator
  // didn't run that day) never gets its task and so can't show as overdue.
  const backfillStart = addDays(todayISO(), -WORKOUT_OVERDUE_MAX);
  if (backfillStart < fromISO) {
    fromISO = backfillStart;
    days = daysBetween(fromISO, toISO) + 1;
  }

  const [schedules, planned, pauses, rotations] = await Promise.all([
    prisma.workoutSchedule.findMany({
      where: {
        isActive: true,
        isPaused: false,
        exercise: { isActive: true },
        effectiveFrom: { lte: toDateColumn(toISO) },
        OR: [{ endDate: null }, { endDate: { gte: toDateColumn(fromISO) } }],
      },
      select: {
        userId: true,
        dayOfWeek: true,
        effectiveFrom: true,
        endDate: true,
      },
    }),
    // Warm-up and Cardio never make a day due (v0.615.1): a day with only
    // those gets no prompt, so nothing goes late or missed.
    prisma.plannedWorkout.findMany({
      where: {
        isRest: false,
        OR: [{ category: null }, { category: { notIn: OPTIONAL_CATEGORIES as never } }],
      },
      select: { userId: true, dayOfWeek: true, createdAt: true },
    }),
    // Household pauses (vacations) suppress workouts for everyone on the days
    // they cover — no prompt is generated, so nothing shows as due or overdue.
    // People can still log a session for the record; workouts resume the day
    // after the pause ends.
    prisma.pause.findMany({
      where: {
        startDate: { lte: toDateColumn(toISO) },
        endDate: { gte: toDateColumn(fromISO) },
      },
      select: { startDate: true, endDate: true, userId: true },
    }),
    // People on a rotation are scheduled by their cycle, not by weekday.
    prisma.workoutRotation.findMany({
      where: { isActive: true },
      select: {
        userId: true,
        anchorDate: true,
        restMask: true,
        slots: {
          select: {
            position: true,
            name: true,
            category: true,
            muscleGroup: true,
            isRest: true,
          },
        },
      },
    }),
  ]);

  // A user-set weekly start date (a future day) holds the weekly plan off until
  // then — no prompts, nothing overdue, before it. Empty/absent means active now.
  const weeklyStartRows = await prisma.appSetting.findMany({
    where: { key: { startsWith: "weeklyStart:" } },
    select: { key: true, value: true },
  });
  const weeklyStart = new Map<string, string>();
  for (const r of weeklyStartRows) {
    if (r.value) weeklyStart.set(r.key.slice("weeklyStart:".length), r.value);
  }
  // An optional end date (v0.686): after it, the weekly plan stops — no
  // prompts, nothing overdue. Empty/absent means it runs on.
  const weeklyEndRows = (await prisma.appSetting.findMany({
    where: { key: { startsWith: "weeklyEnd:" } },
    select: { key: true, value: true },
  })) as { key: string; value: string }[];
  const weeklyEnd = new Map<string, string>();
  for (const r of weeklyEndRows) {
    if (r.value) weeklyEnd.set(r.key.slice("weeklyEnd:".length), r.value);
  }

  // A paused weekly plan (weeklyActive:"0") produces no weekly prompts, so it can
  // sit alongside a rotation and be turned back on later. Default (absent) is on.
  const weeklyPausedRows = await prisma.appSetting.findMany({
    where: { key: { startsWith: "weeklyActive:" } },
    select: { key: true, value: true },
  });
  const weeklyPaused = new Set<string>();
  for (const r of weeklyPausedRows) {
    if (r.value === "0") weeklyPaused.add(r.key.slice("weeklyActive:".length));
  }
  // Days swapped for a week (v0.677): a day's prompt follows the plan it took.
  const swapRows = (await prisma.appSetting.findMany({
    where: { key: { startsWith: "workouts.swap." } },
    select: { key: true, value: true },
  })) as { key: string; value: string }[];
  const swaps = new Map(swapRows.map((r) => [r.key.slice("workouts.swap.".length), parseSwaps(r.value)]));
  const weekdayFor = (userId: string, iso: string) => planWeekday(swaps.get(userId), iso);
  // A person's own pause (v0.678): no prompt on its days, like a household pause.
  const ownPauses = (await prisma.workoutPause.findMany({
    where: { endDate: { gte: toDateColumn(fromISO) }, startDate: { lte: toDateColumn(toISO) } },
    select: { userId: true, startDate: true, endDate: true },
  })) as { userId: string; startDate: Date; endDate: Date }[];
  // An admin's pause for one person (v0.688) works the same way.
  const personPauses = (pauses as { userId: string | null; startDate: Date; endDate: Date }[]).filter((p) => p.userId);
  const ownPaused = (userId: string, iso: string) =>
    [...ownPauses, ...personPauses].some(
      (p) => p.userId === userId && fromDateColumn(p.startDate) <= iso && fromDateColumn(p.endDate) >= iso,
    );

  const pausedDates = new Set<string>();
  for (const p of (pauses as { userId: string | null; startDate: Date; endDate: Date }[]).filter((x) => !x.userId)) {
    let d = fromDateColumn(p.startDate);
    const end = fromDateColumn(p.endDate);
    while (d <= end) {
      pausedDates.add(d);
      d = addDays(d, 1);
    }
  }

  // People on a rotation are scheduled by their cycle instead of by weekday, so
  // their weekly planned workouts and schedules are ignored here.
  const rotationShapes = rotations.map((r) => ({
    userId: r.userId,
    shape: {
      anchorISO: fromDateColumn(r.anchorDate),
      restMask: r.restMask,
      slots: r.slots.map((s) => ({
        position: s.position,
        name: s.name,
        category: s.category,
        muscleGroup: s.muscleGroup,
        isRest: s.isRest,
      })),
    } as RotationShape,
  }));

  // A person trains on a weekday if they have a planned workout for it, or a
  // scheduled exercise still in its date window.
  const trains = new Set<string>();
  const trainsSince = new Map<string, string>();
  for (const w of planned) {
    if (weeklyPaused.has(w.userId)) continue;
    const key = `${w.userId}|${w.dayOfWeek}`;
    trains.add(key);
    // The household day it was made (0.915.1), not the UTC one: a plan
    // changed after 6 pm Central was a day late and lost today's workout.
    const since = todayISO(w.createdAt);
    const prev = trainsSince.get(key);
    if (!prev || since < prev) trainsSince.set(key, since);
  }

  const expected = new Map<
    string,
    { userId: string; category: Category; title: string; dueDate: Date; generatedFrom: string }
  >();

  for (let i = 0; i < days; i++) {
    const iso = addDays(fromISO, i);
    if (pausedDates.has(iso)) continue;
    const dow = dayOfWeek(iso);

    for (const s of schedules) {
      if (weeklyPaused.has(s.userId)) continue;
      if (s.dayOfWeek !== (swaps.has(s.userId) ? weekdayFor(s.userId, iso) : dow)) continue;
      if (fromDateColumn(s.effectiveFrom) > iso) continue;
      if (s.endDate && fromDateColumn(s.endDate) < iso) continue;

      if (ownPaused(s.userId, iso)) continue;
      expected.set(`${s.userId}|${iso}`, {
        userId: s.userId,
        category: Category.EXERCISE,
        title: "Workout",
        dueDate: toDateColumn(iso),
        generatedFrom: `workout:${s.userId}`,
      });
    }

    for (const key of trains) {
      const sep = key.lastIndexOf("|");
      const userId = key.slice(0, sep);
      if (Number(key.slice(sep + 1)) !== weekdayFor(userId, iso)) continue;
      const since = trainsSince.get(key);
      if (since && iso < since) continue;
      const wStart = weeklyStart.get(userId);
      if (wStart && iso < wStart) continue;
      const wEnd = weeklyEnd.get(userId);
      if (wEnd && iso > wEnd) continue;
      if (ownPaused(userId, iso)) continue;
      expected.set(`${userId}|${iso}`, {
        userId,
        category: Category.EXERCISE,
        title: "Workout",
        dueDate: toDateColumn(iso),
        generatedFrom: `workout:${userId}`,
      });
    }

    // Rotation days: a workout slot on this date earns a prompt; rest weekdays
    // and rest slots don't.
    for (const { userId, shape } of rotationShapes) {
      if (!isRotationWorkoutDay(shape, iso)) continue;
      if (ownPaused(userId, iso)) continue;
      expected.set(`${userId}|${iso}`, {
        userId,
        category: Category.EXERCISE,
        title: "Workout",
        dueDate: toDateColumn(iso),
        generatedFrom: `workout:${userId}`,
      });
    }
  }

  const existing = await prisma.task.findMany({
    where: {
      category: Category.EXERCISE,
      generatedFrom: { startsWith: "workout:" },
      dueDate: { gte: toDateColumn(fromISO), lte: toDateColumn(toISO) },
    },
    select: { id: true, generatedFrom: true, dueDate: true, status: true },
  });

  const present = new Set<string>();
  const orphaned: string[] = [];
  for (const t of existing) {
    const userId = (t.generatedFrom ?? "").slice("workout:".length);
    const key = `${userId}|${fromDateColumn(t.dueDate)}`;
    present.add(key);
    if (!expected.has(key) && t.status === "PENDING") orphaned.push(t.id);
  }

  let removed = 0;
  if (orphaned.length > 0) {
    removed = (await prisma.task.deleteMany({ where: { id: { in: orphaned } } })).count;
  }

  // Sweep stranded prompts: past, still-pending workout tasks that no current
  // plan or schedule would ever produce — e.g. a rest day that was later
  // deleted, back when resting could manufacture a task. A genuinely missed
  // workout is safe, because the weekday it fell on still has a plan or an
  // active schedule behind it.
  const planDow = new Set<string>();
  for (const w of planned) planDow.add(`${w.userId}|${w.dayOfWeek}`);
  const rotByUser = new Map<string, RotationShape>();
  for (const { userId, shape } of rotationShapes) rotByUser.set(userId, shape);
  const schedWindows = new Map<string, { from: string; to: string | null }[]>();
  for (const s of schedules) {
    const key = `${s.userId}|${s.dayOfWeek}`;
    const arr = schedWindows.get(key) ?? [];
    arr.push({
      from: fromDateColumn(s.effectiveFrom),
      to: s.endDate ? fromDateColumn(s.endDate) : null,
    });
    schedWindows.set(key, arr);
  }

  const pastPending = await prisma.task.findMany({
    where: {
      category: Category.EXERCISE,
      generatedFrom: { startsWith: "workout:" },
      status: "PENDING",
      dueDate: { lt: toDateColumn(fromISO) },
    },
    select: { id: true, generatedFrom: true, dueDate: true },
  });
  const strays: string[] = [];
  for (const t of pastPending) {
    const userId = (t.generatedFrom ?? "").slice("workout:".length);
    const iso = fromDateColumn(t.dueDate);
    const key = `${userId}|${weekdayFor(userId, iso)}`;
    const rot = rotByUser.get(userId);
    const backed =
      planDow.has(key) ||
      (schedWindows.get(key) ?? []).some(
        (w) => w.from <= iso && (w.to === null || w.to >= iso),
      ) ||
      (rot ? isRotationWorkoutDay(rot, iso) : false);
    if (!backed) strays.push(t.id);
  }
  if (strays.length > 0) {
    removed += (await prisma.task.deleteMany({ where: { id: { in: strays } } }))
      .count;
  }

  const missing = [...expected.entries()]
    .filter(([key]) => !present.has(key))
    .map(([, row]) => row);

  let created = 0;
  if (missing.length > 0) {
    created = (await prisma.task.createMany({ data: missing, skipDuplicates: true })).count;
  }

  // Once ever: re-judge days completed under the pre-0.586 rule, where logging
  // one movement completed the whole day. Cheap no-op after the first run.
  await resettleCompletedWorkoutsOnce(backfillStart, todayISO());
  await resettleTodayOnce(todayISO());
  await resettleLateDaysOnce(todayISO());
  // The day's planned parts, for Weekly training's Planned line (v0.745).
  await snapshotPlannedPartsAll(todayISO());
  return { created, removed };
}

/**
 * Sport calendar events → dashboard prompts. For a given day, any person whose
 * event is of a type flagged "sport workout" (recurring practices included)
 * gets a "did you do it?" prompt — unless they've already logged it (a
 * WorkoutSession linked by sourceEventId) or declined it (a SportSkip). Keyed
 * on the occurrence date, so each day and each person is independent. Nothing
 * is written here; confirming or declining happens through the sport actions.
 */
export type SportPrompt = {
  eventId: string;
  userId: string;
  title: string;
  /** The occurrence date this prompt is for (YYYY-MM-DD) — so a carried-over
   *  prompt confirms the right day, not today. */
  dateISO: string;
};

/** How many days an unanswered sport prompt keeps showing before it drops. */
const SPORT_LOOKBACK_DAYS = 7;

export async function pendingSportPrompts(
  dateISO: string = todayISO(),
): Promise<SportPrompt[]> {
  const tz = householdTz();

  const events = await prisma.event.findMany({
    where: {
      // A cancelled single occurrence never asks (v0.785).
      cancelled: false,
      OR: [
        { eventType: { is: { sportWorkout: true } } },
        { externalCalendar: { is: { sportWorkout: true } } },
      ],
    },
    select: {
      id: true,
      userId: true,
      title: true,
      startsAt: true,
      endsAt: true,
      rrule: true,
      participants: { select: { userId: true } },
      externalCalendarId: true,
      eventType: { select: { sportWorkout: true } },
      externalCalendar: { select: { sportWorkout: true, userId: true, memberIds: true, name: true } },
    },
  });
  if (events.length === 0) return [];

  // Only ask after the event has actually happened — its occurrence today must
  // have ended (start + duration ≤ now), matching how class prompts work.
  const now = Date.now();

  // Carry unanswered prompts forward: gather every ended occurrence from the
  // lookback window up to the dashboard day, not just that single day, so a
  // practice nobody confirmed keeps a pending prompt until it's answered.
  const fromISO = addDays(dateISO, -(SPORT_LOOKBACK_DAYS - 1));
  const occs: { e: (typeof events)[number]; iso: string }[] = [];
  // Occurrences moved, changed or cancelled on their own: the edited copy is
  // its own event, so the series must not ask on the original day (v0.785).
  const replaced = await replacedOccurrences(events);
  for (const e of events) {
    // One occurrence's length (occurrenceSpanMs): an older series saved with a
    // multi-day span would otherwise never count as ended.
    const durationMs = e.rrule
      ? occurrenceSpanMs(e.startsAt, e.endsAt, false, tz)
      : e.endsAt.getTime() - e.startsAt.getTime();
    if (e.rrule) {
      for (const start of occurrencesIn(e.startsAt, e.rrule, fromISO, dateISO, tz)) {
        const iso = localParts(start).iso;
        if (start.getTime() + durationMs <= now && !replaced.get(e.id)?.has(iso)) {
          occs.push({ e, iso });
        }
      }
    } else {
      const iso = localParts(e.startsAt).iso;
      if (iso >= fromISO && iso <= dateISO && e.endsAt.getTime() <= now) {
        occs.push({ e, iso });
      }
    }
  }
  if (occs.length === 0) return [];

  const ids = [...new Set(occs.map((o) => o.e.id))];
  const [done, skipped] = await Promise.all([
    prisma.workoutSession.findMany({
      where: {
        date: { gte: toDateColumn(fromISO), lte: toDateColumn(dateISO) },
        sourceEventId: { in: ids },
      },
      select: { userId: true, sourceEventId: true, date: true },
    }),
    prisma.sportSkip.findMany({
      where: {
        date: { gte: toDateColumn(fromISO), lte: toDateColumn(dateISO) },
        eventId: { in: ids },
      },
      select: { userId: true, eventId: true, date: true },
    }),
  ]);
  const doneSet = new Set(
    done.map((s) => `${s.userId}|${s.sourceEventId}|${fromDateColumn(s.date)}`),
  );
  const skipSet = new Set(
    skipped.map((s) => `${s.userId}|${s.eventId}|${fromDateColumn(s.date)}`),
  );

  // A sport feed's games ask only the people playing them (0.920.0).
  const rules = await loadPlayRules(fromISO, dateISO);
  const prompts: SportPrompt[] = [];
  for (const { e, iso } of occs) {
    // Who gets asked. For an event on a sport-flagged type, whoever's going
    // (participants, else the owner). For an event from a sport-flagged
    // subscribed feed, the feed's owner. An event can be both.
    // Everyone included in a sport event gets asked: the owner AND every added
    // participant (the owner was previously dropped whenever participants
    // existed, so an added kid was asked but the owner wasn't), plus a
    // sport-flagged subscribed feed's owner. Covers custom sport events and
    // subscribed sport feeds alike.
    const targets = new Set<string>();
    if (e.eventType?.sportWorkout || e.externalCalendar?.sportWorkout) {
      if (e.userId) targets.add(e.userId);
      for (const p of e.participants) targets.add(p.userId);
      if (e.externalCalendar?.sportWorkout) {
        // A subscribed sport feed: everyone it belongs to — the feed's owner and
        // everyone it's shared with (memberIds) — same set the calendar shows,
        // so an added kid gets the prompt too, not just the owner.
        if (e.externalCalendar.userId) targets.add(e.externalCalendar.userId);
        for (const m of e.externalCalendar.memberIds ?? []) targets.add(m);
      }
    }
    for (const userId of targets) {
      const key = `${userId}|${e.id}|${iso}`;
      const fromFeed = !!e.externalCalendar?.sportWorkout && !e.eventType?.sportWorkout && !e.participants.some((p) => p.userId === userId);
      if (!doneSet.has(key) && !skipSet.has(key) && playsIn(rules, { id: e.id, externalCalendarId: e.externalCalendarId, fromFeed }, userId, iso)) {
        // v0.855: a subscribed feed's event goes by the name given to the
        // feed ("Hockey practice"), not the feed's own title.
        prompts.push({ eventId: e.id, userId, title: e.externalCalendar?.name?.trim() || e.title || "Sport", dateISO: iso });
      }
    }
  }
  return prompts;
}
