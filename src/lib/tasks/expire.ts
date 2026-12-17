import "server-only";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { daysBetween, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { loadStaleContext } from "@/lib/chores/stale";

/**
 * Marks rows that can never come back from expired (0.878.0), so the busy
 * reads (home, the phones' dashboard, a person's page) can skip them instead
 * of reading every miss ever and dropping them in code. Staleness itself is
 * still worked out at read time (lib/chores/stale.ts); this only records the
 * permanent cases:
 *
 *  - a chore superseded for more than a day (a newer one came due), and
 *  - a workout prompt more than 6 days late, past any overdue window the
 *    admin setting allows (0..6), so changing the setting still works.
 *
 * The rows stay PENDING against their due date, so a miss is still a miss in
 * every report. Run by the background timer once a day.
 */
const MAX_WORKOUT_OVERDUE_DAYS = 6;
let doneOn: string | null = null;

export async function expireOldTasks(): Promise<number> {
  const today = todayISO();
  if (doneOn === today && !process.env.VITEST) return 0;
  const ctx = await loadStaleContext(today);
  const rows = (await prisma.task.findMany({
    where: {
      status: TaskStatus.PENDING,
      expiredAt: null,
      dueDate: { lt: toDateColumn(today) },
      OR: [{ choreId: { not: null } }, { category: Category.EXERCISE }],
    },
    select: { id: true, category: true, choreId: true, dueDate: true },
  })) as { id: string; category: Category; choreId: string | null; dueDate: Date }[];
  const ids: string[] = [];
  for (const t of rows) {
    const due = fromDateColumn(t.dueDate);
    if (t.category === Category.EXERCISE) {
      if (daysBetween(due, today) > MAX_WORKOUT_OVERDUE_DAYS) ids.push(t.id);
      continue;
    }
    if (!t.choreId) continue;
    const latest = ctx.latestBefore.get(t.choreId);
    if (latest && latest > due) ids.push(t.id);
  }
  let marked = 0;
  for (let i = 0; i < ids.length; i += 500) {
    marked += (await prisma.task.updateMany({ where: { id: { in: ids.slice(i, i + 500) } }, data: { expiredAt: new Date() } })).count;
  }
  doneOn = today;
  return marked;
}
