import { describe, expect, it, vi } from "vitest";
/**
 * One rule for a day, on time or late (0.924.0): a late day stays late until
 * everything on its plan is done or skipped, cardio included, and one cardio
 * covers every workout trained that day. The home chip's count, the late list
 * and the day's task agree; a late workout done on a day stays listed there.
 * Needs DATABASE_URL.
 */
let uid = "";
vi.mock("@/lib/api/device-auth", () => ({
  requireDevice: async () => ({ device: { person: { id: uid } } }),
}));

describe.skipIf(!process.env.DATABASE_URL)("one late-day rule (0.924.0)", () => {
  it("closes a late day when today's cardio covers it, and keeps it on today", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-30T18:00:00Z")); // Wednesday
    const { prisma } = await import("@/lib/prisma");
    const n = Math.random().toString(36).slice(2, 8);
    uid = (await prisma.user.create({ data: { name: `R ${n}` } })).id;
    const bench = (await prisma.poolExercise.create({ data: { name: `Bench ${n}`, category: "WEIGHTS", muscleGroup: "CHEST" as never, ownerId: uid } })).id;
    const old = new Date("2026-12-01T12:00:00Z");
    // Tuesday: chest and cardio. Thursday: cardio (Wednesday has none, so
    // Tuesday's cardio hasn't come back up yet: 0.924.1).
    const chest = await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 2, name: "Chest", category: "WEIGHTS" as never, muscleGroup: "CHEST" as never, createdAt: old, exercises: { create: [{ poolExerciseId: bench }] } },
    });
    const tueCardio = await prisma.plannedWorkout.create({ data: { userId: uid, dayOfWeek: 2, name: "Cardio", category: "CARDIO" as never, sortOrder: 1, createdAt: old } });
    await prisma.plannedWorkout.create({ data: { userId: uid, dayOfWeek: 4, name: "Cardio", category: "CARDIO" as never, createdAt: old } });
    await prisma.task.create({
      data: { userId: uid, title: "Workout", category: "EXERCISE" as never, generatedFrom: `workout:${uid}`, dueDate: new Date("2026-12-29T00:00:00Z") },
    });
    const { loadOverdueWorkoutDates } = await import("@/lib/queries/workout-log");
    const late = () => loadOverdueWorkoutDates(uid, "2026-12-30");
    const status = async () =>
      (await prisma.task.findMany({ where: { userId: uid, category: "EXERCISE" as never, dueDate: new Date("2026-12-29T00:00:00Z") } })).map((t) => t.status).join(",");

    // Lifts done late: still late, its cardio open (it used to drop off here
    // while the task stayed open and home still said overdue).
    const { logMovementSets } = await import("@/lib/workouts/mark");
    await logMovementSets(uid, "2026-12-29", chest.id, bench, { loggedId: bench, metric: "WEIGHT", unit: "lb", sets: [{ weight: 150, reps: 10 }] as never }, { completedOnISO: "2026-12-30" });
    expect(await late()).toEqual(["2026-12-29"]);
    expect(await status()).toBe("PENDING");
    // This week outlines Tuesday as done late (0.930.0); Wednesday isn't.
    const { loadWeeklyTraining } = await import("@/lib/queries/workout-log");
    const wk = (await loadWeeklyTraining(uid, "2026-12-30", 1)).weeks.at(-1)!;
    expect(wk.dayList.filter((d) => d.late).map((d) => d.date)).toEqual(["2026-12-29"]);
    const { lateWorkoutCards } = await import("@/lib/workouts/late-cards");
    expect((await lateWorkoutCards(uid, "2026-12-30")).map((c) => [c.done, c.total, c.parts.includes("Cardio")])).toEqual([[1, 2, true]]);

    // The home chip and rows go by the same list.
    const { loadApiDashboard } = await import("@/lib/queries/dashboard-api");
    let dash = await loadApiDashboard(uid, "2026-12-30", "2026-12-30");
    expect(dash.workoutOverdue).toBe(1);
    expect(dash.categories.find((c) => c.category === "EXERCISE")?.overdue).toBe(1);

    // Wednesday's run, logged on Wednesday's page, covers Tuesday's cardio.
    const { logCardio, simplePlansFor } = await import("@/lib/workouts/cardio-run");
    await logCardio(uid, "2026-12-30", { activity: "run", seconds: 1500 });
    expect(await late()).toEqual([]);
    expect(await status()).toBe("COMPLETE");
    const tue = (await simplePlansFor(uid, "2026-12-29")).find((p) => p.plannedWorkoutId === tueCardio.id)!;
    expect(tue.done).toBe(true);
    expect(tue.coveredBy?.date).toBe("2026-12-30");
    dash = await loadApiDashboard(uid, "2026-12-30", "2026-12-30");
    expect(dash.workoutOverdue).toBe(0);
    expect(dash.categories.find((c) => c.category === "EXERCISE")?.overdue ?? 0).toBe(0);

    // Kept on the day it was done, and Tuesday knows when it was done.
    const { GET } = await import("@/app/api/v1/workouts/route");
    const get = async (date: string) => {
      const req = { nextUrl: new URL(`http://localhost/api/v1/workouts?date=${date}`) } as never;
      return (await (await GET(req)).json()) as { lateDone: { date: string; cardio: { done: boolean }[] }[]; loggedLateOn: string[] };
    };
    expect((await get("2026-12-30")).lateDone.map((d) => [d.date, d.cardio[0]?.done])).toEqual([["2026-12-29", true]]);
    vi.setSystemTime(new Date("2027-01-02T18:00:00Z")); // days later
    expect((await get("2026-12-30")).lateDone.map((d) => d.date)).toEqual(["2026-12-29"]);
    expect((await get("2026-12-29")).loggedLateOn).toEqual(["2026-12-30"]);
    const { doneLateCards } = await import("@/lib/workouts/late-cards");
    expect((await doneLateCards(uid, "2026-12-30", "2027-01-02")).map((c) => [c.date, c.finished])).toEqual([["2026-12-29", true]]);
    vi.useRealTimers();
  });
});
