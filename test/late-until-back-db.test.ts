import { describe, expect, it, vi } from "vitest";
/**
 * Late only until it comes back up (0.924.1): a late day is just missed once
 * everything still open on it is planned again on a later day through today,
 * or a new program starts after it. Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("late until it comes back up (0.924.1)", () => {
  it("drops a late day when its workout comes back up, or a program starts", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const { prisma } = await import("@/lib/prisma");
    const { loadOverdueWorkoutDates } = await import("@/lib/queries/workout-log");
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `B ${n}` } })).id;
    const bench = (await prisma.poolExercise.create({ data: { name: `Bench ${n}`, category: "WEIGHTS", muscleGroup: "CHEST" as never, ownerId: uid } })).id;
    const squat = (await prisma.poolExercise.create({ data: { name: `Squat ${n}`, category: "WEIGHTS", muscleGroup: "LEGS" as never, ownerId: uid } })).id;
    const old = new Date("2026-11-01T12:00:00Z");
    const lift = (dow: number, name: string, g: string, ex: string) =>
      prisma.plannedWorkout.create({
        data: { userId: uid, dayOfWeek: dow, name, category: "WEIGHTS" as never, muscleGroup: g as never, createdAt: old, exercises: { create: [{ poolExerciseId: ex }] } },
      });
    // Tue chest, Wed legs, Fri chest.
    await lift(2, "Chest", "CHEST", bench);
    await lift(3, "Legs", "LEGS", squat);
    await lift(5, "Chest", "CHEST", bench);
    const task = (iso: string) =>
      prisma.task.create({ data: { userId: uid, title: "Workout", category: "EXERCISE" as never, generatedFrom: `workout:${uid}`, dueDate: new Date(`${iso}T00:00:00Z`) } });
    await task("2026-12-29");
    await task("2026-12-30");

    // Thursday: Tuesday's chest and Wednesday's legs both still late.
    expect(await loadOverdueWorkoutDates(uid, "2026-12-31")).toEqual(["2026-12-29", "2026-12-30"]);
    // Friday: chest is back up, so Tuesday's is missed; legs still late.
    expect(await loadOverdueWorkoutDates(uid, "2027-01-01")).toEqual(["2026-12-30"]);

    // A new program started Thursday: everything before it is missed.
    vi.setSystemTime(new Date("2026-12-31T18:00:00Z"));
    await prisma.personProgram.create({
      data: { userId: uid, programKey: "bbb", days: "2,5", startedOn: new Date("2026-12-31T00:00:00Z"), blockStartedOn: new Date("2026-12-31T00:00:00Z") },
    });
    expect(await loadOverdueWorkoutDates(uid, "2026-12-31")).toEqual([]);
    vi.useRealTimers();
  });
});
