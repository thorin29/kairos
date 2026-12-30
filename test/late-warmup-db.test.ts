import { describe, expect, it, vi } from "vitest";
/**
 * A late workout brings its day's warm-up (0.921.0): the phone's day carries,
 * for each overdue day, that day's Warm-up with its done state for that day.
 * Needs DATABASE_URL.
 */
let uid = "";
vi.mock("@/lib/api/device-auth", () => ({
  requireDevice: async () => ({ device: { person: { id: uid } } }),
}));

describe.skipIf(!process.env.DATABASE_URL)("a late workout's warm-up (0.921.0)", () => {
  it("comes with the overdue day, ticked for that day", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-30T18:00:00Z")); // Wednesday
    const { prisma } = await import("@/lib/prisma");
    const n = Math.random().toString(36).slice(2, 8);
    uid = (await prisma.user.create({ data: { name: `L ${n}` } })).id;
    const squat = (await prisma.poolExercise.create({ data: { name: `Squat ${n}`, category: "WEIGHTS", muscleGroup: "LEGS" as never } })).id;
    const old = new Date("2026-12-01T12:00:00Z");
    // Monday: a warm-up and legs; Wednesday (today): a warm-up of its own.
    const warm = await prisma.plannedWorkout.create({ data: { userId: uid, dayOfWeek: 1, name: "Warm-up", category: "WARMUP" as never, createdAt: old } });
    await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 1, name: "Legs", category: "WEIGHTS" as never, sortOrder: 1, createdAt: old, exercises: { create: [{ poolExerciseId: squat }] } },
    });
    await prisma.plannedWorkout.create({ data: { userId: uid, dayOfWeek: 3, name: "Warm-up", category: "WARMUP" as never, createdAt: old } });
    await prisma.task.create({
      data: { userId: uid, title: "Workout", category: "EXERCISE" as never, generatedFrom: `workout:${n}`, dueDate: new Date("2026-12-28T00:00:00Z") },
    });
    const { GET } = await import("@/app/api/v1/workouts/route");
    const get = async () => {
      const req = { nextUrl: new URL("http://localhost/api/v1/workouts?date=2026-12-30") } as never;
      return ((await (await GET(req)).json()) as { overdue: { date: string; warmups: { plannedWorkoutId: string; done: boolean }[] }[] });
    };
    const { lateWorkoutCards } = await import("@/lib/workouts/late-cards");
    const card = async () => (await lateWorkoutCards(uid, "2026-12-30")).map((c) => [c.date, c.done, c.total]);
    // The squat and the warm-up count (0.921.1).
    expect(await card()).toEqual([["2026-12-28", 0, 2]]);
    let d = await get();
    expect(d.overdue.map((o) => o.date)).toEqual(["2026-12-28"]);
    expect(d.overdue[0].warmups.map((w) => [w.plannedWorkoutId, w.done])).toEqual([[warm.id, false]]);
    // Done today for Monday: Monday's warm-up reads done.
    const { setWarmupDone } = await import("@/lib/workouts/cardio-run");
    await setWarmupDone(uid, "2026-12-28", warm.id, true, "2026-12-30");
    d = await get();
    expect(d.overdue[0].warmups[0].done).toBe(true);
    expect(await card()).toEqual([["2026-12-28", 1, 2]]);
    // Still late: the day waits on its lifts, not its warm-up.
    expect(d.overdue.map((o) => o.date)).toEqual(["2026-12-28"]);
    vi.useRealTimers();
  });
});
