import "server-only";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { addDays, fromDateColumn, toDateColumn } from "@/lib/dates";

/**
 * Categories the app schedules for you that a household pause silences —
 * chores and workout prompts. Bible reading keeps going through a break, and
 * hand-added one-offs (appointments, tasks) are left alone.
 */
export const PAUSABLE_CATEGORIES: Category[] = [
  Category.CHORE,
  Category.EXERCISE,
];

/**
 * The set of ISO days covered by a household pause (vacation) within a window.
 * Generators use this to skip paused days: a paused day produces no tasks, so
 * it also drops out of scoring, and the same shape works for chores, workouts,
 * and anything else scheduled by day.
 */
export async function loadPausedDates(
  fromISO: string,
  toISO: string,
): Promise<Set<string>> {
  const pauses = await prisma.pause.findMany({
    where: {
      // The household's only (v0.688): a person's pause is theirs alone.
      userId: null,
      startDate: { lte: toDateColumn(toISO) },
      endDate: { gte: toDateColumn(fromISO) },
    },
    select: { startDate: true, endDate: true },
  });

  const days = new Set<string>();
  for (const p of pauses) {
    let d = fromDateColumn(p.startDate);
    if (d < fromISO) d = fromISO;
    const end = fromDateColumn(p.endDate);
    const stop = end > toISO ? toISO : end;
    while (d <= stop) {
      days.add(d);
      d = addDays(d, 1);
    }
  }
  return days;
}

export type ActivePause = { name: string; startISO: string; endISO: string };

/**
 * Delete pending scheduled tasks (chores, reading, workouts) that fall on a
 * paused day — including days already in the past within the break, which the
 * generators' forward-only reconciliation never revisits. Completed rows are
 * left untouched so the record stands, and hand-added tasks are never touched.
 * Idempotent: safe to run on every load.
 */
export async function clearPausedTasks(dayISO: string): Promise<number> {
  const paused = await loadPausedDates(addDays(dayISO, -120), addDays(dayISO, 30));
  if (paused.size === 0) return 0;

  const dates = [...paused].map((iso) => toDateColumn(iso));
  const res = await prisma.task.deleteMany({
    where: {
      status: TaskStatus.PENDING,
      category: { in: PAUSABLE_CATEGORIES },
      dueDate: { in: dates },
      // Only sweep generated rows — a hand-added task keeps its place.
      // Not recurring tasks (v0.876.13): those need doing regardless (the
      // dog's vitamin), and sweeping them fought the recurring generator,
      // which put them back on the next phone load.
      OR: [{ generatedFrom: { not: null }, NOT: { generatedFrom: { startsWith: "rtask:" } } }, { choreId: { not: null } }],
    },
  });
  return res.count + (await clearPersonPausedTasks(dayISO));
}

/** The same for one person's pauses (v0.688): their chores and workout
 *  prompts on those days, nobody else's. */
async function clearPersonPausedTasks(dayISO: string): Promise<number> {
  const from = addDays(dayISO, -120);
  const to = addDays(dayISO, 30);
  const pauses = (await prisma.pause.findMany({
    where: { userId: { not: null }, startDate: { lte: toDateColumn(to) }, endDate: { gte: toDateColumn(from) } },
    select: { userId: true, startDate: true, endDate: true },
  })) as { userId: string; startDate: Date; endDate: Date }[];
  let n = 0;
  for (const p of pauses) {
    const s = fromDateColumn(p.startDate) < from ? from : fromDateColumn(p.startDate);
    const e = fromDateColumn(p.endDate) > to ? to : fromDateColumn(p.endDate);
    if (e < s) continue;
    const res = await prisma.task.deleteMany({
      where: {
        userId: p.userId,
        status: TaskStatus.PENDING,
        category: { in: PAUSABLE_CATEGORIES },
        dueDate: { gte: toDateColumn(s), lte: toDateColumn(e) },
        OR: [{ generatedFrom: { not: null }, NOT: { generatedFrom: { startsWith: "rtask:" } } }, { choreId: { not: null } }],
      },
    });
    n += res.count;
  }
  return n;
}

/**
 * The pause covering a given day, if any — for the "we're on a break" banners.
 * Earliest start wins when two overlap, which is a non-issue in practice.
 */
export async function loadActivePause(
  dayISO: string,
): Promise<ActivePause | null> {
  const day = toDateColumn(dayISO);
  const pause = await prisma.pause.findFirst({
    where: { userId: null, startDate: { lte: day }, endDate: { gte: day } },
    orderBy: { startDate: "asc" },
    select: { name: true, startDate: true, endDate: true },
  });
  if (!pause) return null;
  return {
    name: pause.name,
    startISO: fromDateColumn(pause.startDate),
    endISO: fromDateColumn(pause.endDate),
  };
}
