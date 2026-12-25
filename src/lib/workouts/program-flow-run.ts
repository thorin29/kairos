import "server-only";
import { parityWhere } from "@/lib/workouts/week-parity";
import { prisma } from "@/lib/prisma";
import { loadActivePrograms } from "@/lib/workouts/program-run";
import { programFlows, type ProgramFlowKind } from "@/lib/workouts/program-flow";

/** A day's program lifts done together (v0.894): the slots, in order, each
 *  with its planned workout. */
export type DayFlow = { kind: ProgramFlowKind; title: string; moves: { slot: string; workoutId: string }[] };

export async function dayFlows(userId: string, dateISO: string): Promise<DayFlow[]> {
  const { planDow } = await import("@/lib/workouts/day-swap-run");
  const rows = (await prisma.plannedExercise.findMany({
    where: { programRole: { not: null }, plannedWorkout: { userId, dayOfWeek: await planDow(userId, dateISO), ...parityWhere(dateISO) } },
    select: { poolExerciseId: true, programRole: true, plannedWorkoutId: true, plannedWorkout: { select: { programId: true } } },
  })) as { poolExerciseId: string; programRole: string; plannedWorkoutId: string; plannedWorkout: { programId: string | null } }[];
  if (rows.length === 0) return [];
  const actives = await loadActivePrograms(userId);
  const out: DayFlow[] = [];
  for (const a of actives) {
    const mine = rows.filter((r) => r.plannedWorkout.programId === a.id || (!r.plannedWorkout.programId && actives.length === 1));
    for (const f of programFlows(a.program.key, mine.map((r) => r.programRole))) {
      const moves = f.roles
        .map((role) => mine.find((r) => r.programRole === role))
        .filter((r): r is (typeof mine)[number] => !!r)
        .map((r) => ({ slot: r.poolExerciseId, workoutId: r.plannedWorkoutId }));
      if (moves.length >= 2) out.push({ kind: f.kind, title: f.title, moves });
    }
  }
  return out;
}
