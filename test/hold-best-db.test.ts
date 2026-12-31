import { describe, expect, it } from "vitest";
/** A hold's best time (0.929.0): the longest before the day. Needs DATABASE_URL. */
describe.skipIf(!process.env.DATABASE_URL)("hold best time (0.929.0)", () => {
  it("is the longest hold before the day, either side", async () => {
    const { prisma } = await import("@/lib/prisma");
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `H ${n}` } })).id;
    const plank = (await prisma.poolExercise.create({ data: { name: `Side plank ${n}`, category: "ISOMETRIC", metric: "DURATION", ownerId: uid } as never })).id;
    const plan = await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 3, name: "Core", category: "ISOMETRIC" as never, exercises: { create: [{ poolExerciseId: plank }] } },
    });
    const { logMovementSets } = await import("@/lib/workouts/mark");
    await logMovementSets(uid, "2026-12-23", plan.id, plank, { loggedId: plank, metric: "DURATION", unit: "", sets: [{ seconds: 45 }, { seconds: 52 }] });
    await logMovementSets(uid, "2026-12-30", plan.id, plank, { loggedId: plank, metric: "DURATION", unit: "", sets: [{ seconds: 60 }] });
    const { loadMovementLog } = await import("@/lib/queries/workout-log");
    expect((await loadMovementLog(uid, "2026-12-30", plank)).bestSeconds).toBe(52);
    expect((await loadMovementLog(uid, "2026-12-23", plank)).bestSeconds).toBeNull();
  });
});
