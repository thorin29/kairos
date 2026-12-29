import { beforeAll, describe, expect, it, vi } from "vitest";
let prisma: typeof import("@/lib/prisma").prisma;
let run: typeof import("@/lib/workouts/program-run");
/**
 * A program changed in the evening keeps today's plan (0.915.1). Plan rows
 * made at 7:54 pm Central are the 29th in UTC; "made by the end of the 28th"
 * compared against midnight UTC, so the day lost its plan. Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("an evening plan change (0.915.1)", () => {
  beforeAll(async () => {
    ({ prisma } = await import("@/lib/prisma"));
    run = await import("@/lib/workouts/program-run");
  });
  it("keeps today's plan, with the 5 × 10 lift added", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-21T14:00:00Z"));
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `R ${n}` } })).id;
    const mk = async (name: string, g: string) => (await prisma.poolExercise.create({ data: { name: `${name} ${n}`, category: "WEIGHTS", muscleGroup: g as never } })).id;
    const press = await mk("Shoulder press", "SHOULDERS"), dead = await mk("Deadlift", "DEADLIFT"), bench = await mk("Bench", "CHEST"), back = await mk("Back squat", "LEGS"), front = await mk("Front squat", "LEGS"), chin = await mk("Chin-up", "BACK"), curl = await mk("Leg curl", "LEGS");
    const base = {
      key: "wendler-bbb", days: [1, 2, 4, 5], tops: {},
      picks: { "0:press": press, "0:chin": chin, "1:deadlift": dead, "1:legraise": null, "2:bench": bench, "2:dbrow": null, "3:squat": back, "3:legcurl": curl } as Record<string, string | null>,
      maxes: { [press]: 115, [dead]: 315, [bench]: 205, [back]: 255 },
      warmup: true, warmupRoutine: "", cardioDays: [1, 2, 4, 5], conditioningDays: [],
      other: { "0": "rest", "3": "core", "6": "rest" }, finishers: { "1": "none", "2": "none", "4": "none", "5": "none" },
    };
    expect(await run.startProgram(uid, base)).toBe("ok");
    const dump = async () => (await prisma.plannedWorkout.findMany({ where: { userId: uid }, orderBy: [{ dayOfWeek: "asc" }, { sortOrder: "asc" }], select: { dayOfWeek: true, name: true, category: true, programId: true, exercises: { select: { programRole: true } } } })).map((w) => `${w.dayOfWeek} ${w.name} ${w.programId ? "P" : "-"} ${w.exercises.map((e) => e.programRole).join(",")}`);
    vi.setSystemTime(new Date("2026-12-29T01:54:00Z"));
    const setup = await run.currentSetup(uid);
    const r = await run.startProgram(uid, { ...base, picks: { ...setup!.picks, "3:squat:supp": front }, maxes: { ...base.maxes, [front]: 215 }, programId: (await run.loadActivePrograms(uid))[0].id });
    expect(r).toBe("ok");
    expect((await dump()).some((x) => x.startsWith("5 Legs P squat,squat:supp,legcurl"))).toBe(true);
    // Made at 7:54 pm Central on the 28th (the database stamps its own clock).
    await prisma.plannedWorkout.updateMany({ where: { userId: uid }, data: { createdAt: new Date("2026-12-29T01:54:00Z") } });
    vi.resetModules();
    vi.stubEnv("HOUSEHOLD_TZ", "America/Chicago");
    const { dayPlanWhere } = await import("@/lib/queries/workout-log");
    const today = await prisma.plannedWorkout.count({ where: dayPlanWhere(uid, "2026-12-28") });
    expect(today).toBe(4); // warm-up, cardio, shoulders, back
    vi.unstubAllEnvs();
  });
});
