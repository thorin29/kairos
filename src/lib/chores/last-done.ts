import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Each person's latest completion of each chore (0.878.0), as milliseconds:
 * the completion time, or the due date for an old row with none. Two small
 * grouped reads instead of every completed row ever. Same answer as taking
 * the max of `(completedAt ?? dueDate)` over all COMPLETE rows.
 */
export async function lastDoneByChore(choreIds: string[]): Promise<Map<string, Map<string, number>>> {
  const out = new Map<string, Map<string, number>>();
  if (choreIds.length === 0) return out;
  const [timed, untimed] = (await Promise.all([
    prisma.task.groupBy({
      by: ["choreId", "userId"],
      where: { choreId: { in: choreIds }, status: "COMPLETE", completedAt: { not: null } },
      _max: { completedAt: true },
    }),
    prisma.task.groupBy({
      by: ["choreId", "userId"],
      where: { choreId: { in: choreIds }, status: "COMPLETE", completedAt: null },
      _max: { dueDate: true },
    }),
  ])) as [
    { choreId: string | null; userId: string; _max: { completedAt: Date | null } }[],
    { choreId: string | null; userId: string; _max: { dueDate: Date | null } }[],
  ];
  const put = (choreId: string | null, userId: string, at: Date | null) => {
    if (!choreId || !userId || !at) return;
    const per = out.get(choreId) ?? new Map<string, number>();
    const ms = at.getTime();
    const cur = per.get(userId);
    if (cur === undefined || ms > cur) per.set(userId, ms);
    out.set(choreId, per);
  };
  for (const r of timed) put(r.choreId, r.userId, r._max.completedAt);
  for (const r of untimed) put(r.choreId, r.userId, r._max.dueDate);
  return out;
}
