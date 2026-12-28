import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { cleanRoutineRotation, stepRoutineRotation } from "@/lib/workouts/routine-rotation";

/** Move each Mobility rotation on (0.905): `warmup` becomes the routine now
 *  due. Writes only when something changed. */
export async function syncRoutineRotations(userId?: string, today: string = todayISO()): Promise<void> {
  const rows = (await prisma.plannedWorkout.findMany({
    where: { ...(userId ? { userId } : {}), category: "MOBILITY" as never, routineRotation: { not: null as never } },
    select: { id: true, userId: true, dayOfWeek: true, name: true, warmup: true, routineRotation: true },
  })) as { id: string; userId: string; dayOfWeek: number; name: string; warmup: string | null; routineRotation: unknown }[];
  for (const r of rows) {
    const rot = cleanRoutineRotation(r.routineRotation);
    if (!rot) continue;
    const sessions = (await prisma.workoutSession.findMany({
      where: { userId: r.userId, isRest: false, finished: true, category: "MOBILITY" as never, date: { gte: toDateColumn(rot.since), lt: toDateColumn(today) } },
      select: { date: true },
    })) as { date: Date }[];
    const next = stepRoutineRotation(rot, r.dayOfWeek, sessions.map((s) => fromDateColumn(s.date)), today);
    const want = next.ids[next.at];
    if (next === rot && r.warmup === want) continue;
    await prisma.plannedWorkout.update({ where: { id: r.id }, data: { warmup: want, routineRotation: next as never } });
  }
}
