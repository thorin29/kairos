import { describe, expect, it } from "vitest";
/**
 * A missed single (0.928.0): kept apart from the logged sets, shown in its
 * place, never a lift or a best, and the movement still counts as done.
 * Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("missed single (0.928.0)", () => {
  it("keeps a missed single out of the sets but in the logger", async () => {
    const { prisma } = await import("@/lib/prisma");
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `M ${n}` } })).id;
    const dl = (await prisma.poolExercise.create({ data: { name: `Deadlift ${n}`, category: "WEIGHTS", muscleGroup: "DEADLIFT" as never, ownerId: uid } })).id;
    const plan = await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 3, name: "Deadlift test", category: "WEIGHTS" as never, exercises: { create: [{ poolExerciseId: dl }] } },
    });
    const { logMovementSets } = await import("@/lib/workouts/mark");
    const r = await logMovementSets(uid, "2026-12-30", plan.id, dl, {
      loggedId: dl,
      metric: "WEIGHT",
      unit: "lb",
      sets: [
        { weight: 145, reps: 2 },
        { weight: 160, reps: 1 },
        { weight: 170, reps: 1 },
        { weight: 177, reps: 1, missed: true },
      ],
    });
    expect(r).toBe("ok");
    const sets = await prisma.sessionSet.findMany({ where: { poolExerciseId: dl }, orderBy: { setNumber: "asc" }, select: { weight: true, setNumber: true } });
    expect(sets.map((s) => s.weight)).toEqual([145, 160, 170]);
    const { loadMovementLog } = await import("@/lib/queries/workout-log");
    const log = await loadMovementLog(uid, "2026-12-30", dl);
    expect(log.sets.map((s) => [s.weight, !!s.missed])).toEqual([[145, false], [160, false], [170, false], [177, true]]);
    // Saving again without the miss takes it away.
    await logMovementSets(uid, "2026-12-30", plan.id, dl, { loggedId: dl, metric: "WEIGHT", unit: "lb", sets: [{ weight: 145, reps: 2 }] });
    expect(await prisma.missedSet.count({ where: { userId: uid } })).toBe(0);
  });
});
