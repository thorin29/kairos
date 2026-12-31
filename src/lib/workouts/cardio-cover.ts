import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, toDateColumn } from "@/lib/dates";
import { CARDIO_CATEGORIES } from "@/lib/workouts/blocks";

/**
 * One cardio a day covers every workout trained that day (0.924.0).
 *
 * A day's Cardio plan is done by any cardio:
 *  - logged for that day (on its day, or late on its page);
 *  - logged on that day for another day (a late workout's page, done today);
 *  - on a day its workout was worked on late: do Tuesday's lifts on Wednesday
 *    and Wednesday's run covers Tuesday's cardio too.
 *
 * `by` names the covering cardio when it was logged for another day, so the
 * card can say so; null when the day's own cardio did it, or none.
 */
export type CardioCover = { done: boolean; by: { name: string; date: string } | null };

export async function cardioCover(userId: string, dayISO: string): Promise<CardioCover> {
  const own = (await prisma.workoutSession.findMany({
    where: { userId, date: toDateColumn(dayISO), isRest: false },
    select: { category: true, completedOn: true },
  })) as { category: string | null; completedOn: Date | null }[];
  const isCardio = (c: string | null) => c != null && CARDIO_CATEGORIES.includes(c);
  if (own.some((s) => isCardio(s.category))) return { done: true, by: null };
  // The days this day was trained on: itself, and any day it was logged late.
  const days = new Set<string>([dayISO]);
  for (const s of own) if (s.completedOn) days.add(fromDateColumn(s.completedOn));
  const cols = [...days].map((d) => toDateColumn(d));
  const other = (await prisma.workoutSession.findFirst({
    where: {
      userId,
      isRest: false,
      category: { in: [...CARDIO_CATEGORIES] as never },
      OR: [{ date: { in: cols } }, { completedOn: { in: cols } }],
    },
    orderBy: { createdAt: "asc" },
    select: { name: true, category: true, date: true, completedOn: true },
  })) as { name: string | null; category: string | null; date: Date; completedOn: Date | null } | null;
  if (!other) return { done: false, by: null };
  return { done: true, by: { name: other.name || "Cardio", date: fromDateColumn(other.completedOn ?? other.date) } };
}
