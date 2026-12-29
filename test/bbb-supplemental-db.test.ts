import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
let prisma: typeof import("@/lib/prisma").prisma;
let run: typeof import("@/lib/workouts/program-run");
let movementTarget: typeof import("@/lib/queries/workout-log").movementTarget;

/**
 * BBB's 5 × 10 with another lift (0.915.0), against a real database: the
 * plan gets the lift after the main lift, with its own training max; the
 * main lift's own 5 × 10 goes; Change movements can add or take it away.
 * Runs only with DATABASE_URL (a disposable test Postgres).
 */
const at = (iso: string) => vi.setSystemTime(new Date(`${iso}T14:00:00Z`));
let uid = "";
let back = "";
let front = "";
let press = "";

describe.skipIf(!process.env.DATABASE_URL)("BBB 5 × 10 with another lift (0.915.0)", () => {
  beforeAll(async () => {
    ({ prisma } = await import("@/lib/prisma"));
    run = await import("@/lib/workouts/program-run");
    ({ movementTarget } = await import("@/lib/queries/workout-log"));
  });
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at("2026-11-02"); // a Monday
    await prisma.plannedExercise.deleteMany();
    await prisma.plannedWorkout.deleteMany();
    await prisma.personProgram.deleteMany();
    const n = Math.random().toString(36).slice(2, 8);
    uid = (await prisma.user.create({ data: { name: `Alex ${n}` } })).id;
    back = (await prisma.poolExercise.create({ data: { name: `Back squat ${n}`, category: "WEIGHTS", muscleGroup: "LEGS" } })).id;
    front = (await prisma.poolExercise.create({ data: { name: `Front squat ${n}`, category: "WEIGHTS", muscleGroup: "LEGS" } })).id;
    press = (await prisma.poolExercise.create({ data: { name: `Shoulder press ${n}`, category: "WEIGHTS", muscleGroup: "SHOULDERS" } })).id;
  });

  const startWith = (supp: string | null, maxes: Record<string, number>) =>
    run.startProgram(uid, {
      key: "wendler-bbb",
      days: [1, 2, 4, 5],
      // Press day and squat day only; squat day is day 3 (Friday).
      picks: { "0:press": press, "0:chin": null, "1:deadlift": null, "1:legraise": null, "2:bench": null, "2:dbrow": null, "3:squat": back, "3:legcurl": null, ...(supp ? { "3:squat:supp": supp } : {}) },
      tops: {},
      maxes,
    });

  it("plans it after the squat, 85% of its training max, and the squat loses its own 5 × 10", async () => {
    expect(await startWith(front, { [back]: 255, [press]: 115 })).toBe("ok");
    const p = (await run.loadActivePrograms(uid))[0];
    expect(p.supplemental).toEqual({ [front]: { of: back, tm: 215 } });
    const rows = await prisma.plannedExercise.findMany({ where: { plannedWorkout: { userId: uid, dayOfWeek: 5 } }, orderBy: { sortOrder: "asc" } });
    expect(rows.map((r) => [r.poolExerciseId, r.programRole, r.scheme])).toEqual([
      [back, "squat", "wave"],
      [front, "squat:supp", "supp:5x10@50"],
    ]);
    const fri = "2026-11-06";
    const sq = await movementTarget(uid, fri, back, back, [], []);
    expect(sq!.sets.some((s) => s.supplemental)).toBe(false);
    const fs = await movementTarget(uid, fri, front, front, [], []);
    expect(fs!.sets.map((s) => [s.weight, s.reps])).toEqual(Array(5).fill([110, 10]));
    // Press day keeps the book's own 5 × 10.
    const pr = await movementTarget(uid, "2026-11-02", press, press, [], []);
    expect(pr!.sets.filter((s) => s.supplemental)).toHaveLength(5);
    // Change movements opens on it.
    const setup = await run.currentSetup(uid);
    expect(setup!.picks["3:squat:supp"]).toBe(front);
    expect(setup!.maxes[front]).toBe(215);
  });

  it("can be added to a program already running, keeping its week, and taken away", async () => {
    expect(await startWith(null, { [back]: 255, [press]: 115 })).toBe("ok");
    const before = (await run.loadActivePrograms(uid))[0];
    at("2026-11-10");
    expect(await startWith(front, { [back]: 255, [press]: 115, [front]: 200 })).toBe("ok");
    let p = (await run.loadActivePrograms(uid))[0];
    expect(p.id).toBe(before.id);
    expect(p.blockStartedOn).toBe(before.blockStartedOn);
    expect(p.supplemental[front]).toEqual({ of: back, tm: 200 });
    expect(await startWith(null, { [back]: 255, [press]: 115 })).toBe("ok");
    p = (await run.loadActivePrograms(uid))[0];
    expect(p.supplemental).toEqual({});
    const rows = await prisma.plannedExercise.findMany({ where: { plannedWorkout: { userId: uid, dayOfWeek: 5 } } });
    expect(rows.map((r) => r.poolExerciseId)).toEqual([back]);
  });

  it("moves with the squat at the next cycle", async () => {
    expect(await startWith(front, { [back]: 255, [press]: 115 })).toBe("ok");
    at("2026-11-23");
    await run.nextBlock(uid, false, { [back]: 10, [press]: 5 });
    const p = (await run.loadActivePrograms(uid))[0];
    expect(p.trainingMaxes[back]).toBe(265);
    expect(p.supplemental[front].tm).toBe(225);
  });
});
