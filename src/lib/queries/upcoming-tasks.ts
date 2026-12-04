import { prisma } from "@/lib/prisma";
import { toDateColumn, fromDateColumn } from "@/lib/dates";
import { Category, TaskStatus } from "@/generated/prisma/client";

export type UpcomingTask = {
  id: string;
  title: string;
  dueISO: string;
  /** Due time in minutes after midnight; null = any time that day. */
  dueMinute: number | null;
};

/**
 * A person's tasks due after today, for the Tasks tile (v0.839): soonest
 * first, a repeating task once, at its next date, and not at all when it
 * already shows today or late.
 */
export async function loadUpcomingTasks(
  userId: string,
  today: string,
  limit = 8,
): Promise<{ items: UpcomingTask[]; total: number }> {
  const [ahead, current] = await Promise.all([
    prisma.task.findMany({
      where: { userId, category: Category.OTHER, status: TaskStatus.PENDING, dueDate: { gt: toDateColumn(today) } },
      orderBy: [{ dueDate: "asc" }, { dueMinute: { sort: "asc", nulls: "first" } }, { title: "asc" }],
      select: { id: true, title: true, dueDate: true, dueMinute: true, generatedFrom: true },
      take: 300,
    }),
    prisma.task.findMany({
      where: {
        userId,
        category: Category.OTHER,
        generatedFrom: { startsWith: "rtask:" },
        dueDate: { lte: toDateColumn(today) },
        OR: [{ status: TaskStatus.PENDING }, { dueDate: toDateColumn(today) }],
      },
      select: { generatedFrom: true },
    }),
  ]);
  const seen = new Set(current.map((t) => t.generatedFrom));
  const out: UpcomingTask[] = [];
  for (const t of ahead) {
    const series = t.generatedFrom?.startsWith("rtask:") ? t.generatedFrom : null;
    if (series) {
      if (seen.has(series)) continue;
      seen.add(series);
    }
    out.push({ id: t.id, title: t.title, dueISO: fromDateColumn(t.dueDate), dueMinute: t.dueMinute });
  }
  return { items: out.slice(0, limit), total: out.length };
}
