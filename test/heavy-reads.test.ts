import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { lastDoneByChore } from "@/lib/chores/last-done";
import { loadBonuses, loadBonusWindows } from "@/lib/queries/bonus";
import { bestByReps } from "@/lib/queries/workout-log";
import { repRecords } from "@/lib/workouts/records";
import { boardWeightSets, bodyweightSets, heatSets, loadPersonSets, statSets } from "@/lib/queries/person-sets";
import { expireOldTasks } from "@/lib/tasks/expire";
import { loadChoreMetrics } from "@/lib/queries/chore-metrics";
import { addDays, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";

/**
 * Heavy reads (0.878.0): each faster read gives exactly what the read it
 * replaced gave. The old reads are written out here as they were, and both
 * run against the same rows.
 */

async function resetDb(): Promise<void> {
  const rows = await prisma.$queryRawUnsafe<{ tablename: string }[]>(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public'",
  );
  const names = rows.map((r) => `"${r.tablename}"`).join(", ");
  if (names) await prisma.$executeRawUnsafe(`TRUNCATE ${names} RESTART IDENTITY CASCADE`);
}

const today = todayISO();
const day = (n: number) => toDateColumn(addDays(today, n));
const at = (n: number, hour = 12) => new Date(day(n).getTime() + hour * 3_600_000);

describe.skipIf(!process.env.DATABASE_URL)("heavy reads give the same answers (0.878.0)", () => {
  beforeEach(resetDb);
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("latest completion per chore and person", async () => {
    const [a, b] = await Promise.all([
      prisma.user.create({ data: { name: "Alex" } }),
      prisma.user.create({ data: { name: "Sam" } }),
    ]);
    const chore = await prisma.chore.create({ data: { title: "Mow", isPool: true } });
    const rows = [
      { userId: a.id, dueDate: day(-20), completedAt: at(-19) },
      { userId: a.id, dueDate: day(-10), completedAt: null }, // an old row with no time
      { userId: a.id, dueDate: day(-5), completedAt: at(-6) },
      { userId: b.id, dueDate: day(-30), completedAt: null },
      { userId: b.id, dueDate: day(-40), completedAt: null },
    ];
    for (const [i, r] of rows.entries()) {
      await prisma.task.create({
        data: { ...r, choreId: chore.id, category: "CHORE", title: "Mow", status: "COMPLETE", repeatKey: i },
      });
    }
    const all = await prisma.task.findMany({
      where: { choreId: chore.id, status: "COMPLETE" },
      select: { userId: true, completedAt: true, dueDate: true },
    });
    const naive = new Map<string, number>();
    for (const r of all) {
      const ms = (r.completedAt ?? r.dueDate).getTime();
      naive.set(r.userId, Math.max(naive.get(r.userId) ?? -Infinity, ms));
    }
    const got = (await lastDoneByChore([chore.id])).get(chore.id)!;
    expect(Object.fromEntries(got)).toEqual(Object.fromEntries(naive));
  });

  it("bonus windows match separate reads", async () => {
    const u = await prisma.user.create({ data: { name: "Jordan" } });
    const chore = await prisma.chore.create({ data: { title: "Dishes", effort: 3 } });
    // Done ahead of time and on time, across a few weeks.
    for (let i = 0; i < 12; i++) {
      await prisma.task.create({
        data: {
          userId: u.id,
          choreId: chore.id,
          category: "CHORE",
          title: "Dishes",
          status: "COMPLETE",
          dueDate: day(-i * 3 + 2),
          completedAt: at(-i * 3, 20),
          repeatKey: i,
        },
      });
    }
    const season = addDays(today, -14);
    const life = "2000-01-01";
    const [s, l] = await loadBonusWindows([season, life], today);
    expect(s).toEqual(await loadBonuses(season, today));
    expect(l).toEqual(await loadBonuses(life, today));
  });

  it("rep records from the database match the full history", async () => {
    const u = await prisma.user.create({ data: { name: "Riley" } });
    const bench = await prisma.poolExercise.create({ data: { name: "Bench press", category: "WEIGHTS", muscleGroup: "CHEST" } });
    const sets: [number, number, number][] = [
      // [days ago, weight, reps]
      [-30, 135, 5], [-30, 145, 3], [-20, 145, 5], [-20, 145, 5], [-10, 150, 3],
      [-10, 150, 3], [-5, 140, 8], [-2, 155, 1], [0, 200, 1], // today's doesn't count
    ];
    for (const [i, [d, w, r]] of sets.entries()) {
      const s = await prisma.workoutSession.create({ data: { userId: u.id, date: day(d) } });
      await prisma.sessionSet.create({ data: { sessionId: s.id, poolExerciseId: bench.id, weight: w, reps: r, setNumber: i + 1 } });
    }
    const all = await prisma.sessionSet.findMany({
      where: { poolExerciseId: bench.id, weight: { gt: 0 }, reps: { gt: 0 }, session: { userId: u.id, isRest: false, date: { lt: day(0) } } },
      select: { weight: true, reps: true, session: { select: { date: true } } },
    });
    const old = repRecords(all.map((s) => ({ weight: s.weight, reps: s.reps, date: fromDateColumn(s.session.date) })));
    const now = repRecords(
      (await bestByReps(u.id, bench.id, today)).map((s) => ({ weight: s.weight, reps: s.reps, date: fromDateColumn(s.session.date) })),
    );
    expect(now).toEqual(old);
  });

  it("each slice of the shared set read matches its old query", async () => {
    const u = await prisma.user.create({ data: { name: "Alex" } });
    const bench = await prisma.poolExercise.create({ data: { name: "Bench press", category: "WEIGHTS", muscleGroup: "CHEST" } });
    const pushup = await prisma.poolExercise.create({ data: { name: "Push-up", category: "WEIGHTS", muscleGroup: "CHEST", metric: "REPS" } });
    const plank = await prisma.poolExercise.create({ data: { name: "Plank", category: "ISOMETRIC", muscleGroup: "CORE", metric: "DURATION" } });
    const run = await prisma.poolExercise.create({ data: { name: "Run", category: "RUNNING" } });
    for (let d = -6; d <= 0; d++) {
      const s = await prisma.workoutSession.create({ data: { userId: u.id, date: day(d), isRest: d === -3 } });
      await prisma.sessionSet.createMany({
        data: [
          { sessionId: s.id, poolExerciseId: bench.id, weight: 100 + d, reps: 5, setNumber: 1 },
          { sessionId: s.id, poolExerciseId: pushup.id, reps: 20, setNumber: 2 },
          { sessionId: s.id, poolExerciseId: plank.id, seconds: 60, setNumber: 3, finished: d !== -1 },
          { sessionId: s.id, poolExerciseId: run.id, distance: 3, setNumber: 4 },
        ],
      });
    }
    const ids = (rows: { poolExerciseId: string | null; weight: number | null; reps: number | null; seconds: number | null; session: { date: Date } }[]) =>
      rows.map((r) => `${r.poolExerciseId}|${r.weight}|${r.reps}|${r.seconds}|${fromDateColumn(r.session.date)}`).sort();
    const mine = await loadPersonSets(u.id);

    const oldBoard = await prisma.sessionSet.findMany({
      where: { weight: { not: null }, poolExerciseId: { not: null }, session: { userId: u.id }, poolExercise: { category: "WEIGHTS" } },
      select: { poolExerciseId: true, weight: true, reps: true, seconds: true, session: { select: { date: true } } },
    });
    expect(ids(boardWeightSets(mine))).toEqual(ids(oldBoard));

    const oldBody = await prisma.sessionSet.findMany({
      where: {
        weight: null,
        reps: { gt: 0 },
        poolExerciseId: { not: null },
        session: { userId: u.id, isRest: false },
        poolExercise: { metric: "REPS", muscleGroup: { not: null, notIn: ["CORE"] } },
      },
      select: { poolExerciseId: true, weight: true, reps: true, seconds: true, session: { select: { date: true } } },
    });
    expect(ids(bodyweightSets(mine))).toEqual(ids(oldBody));

    const oldHeat = await prisma.sessionSet.findMany({
      where: {
        finished: true,
        OR: [{ reps: { gt: 0 } }, { seconds: { gt: 0 } }],
        poolExerciseId: { not: null },
        session: { userId: u.id, isRest: false },
      },
      select: { poolExerciseId: true, weight: true, reps: true, seconds: true, session: { select: { date: true } } },
    });
    expect(ids(heatSets(mine))).toEqual(ids(oldHeat));

    const want = [bench.id, pushup.id];
    const oldStats = await prisma.sessionSet.findMany({
      where: { session: { userId: u.id }, poolExerciseId: { in: want }, weight: { not: null } },
      select: { poolExerciseId: true, weight: true, reps: true, seconds: true, session: { select: { date: true } } },
    });
    expect(ids(statSets(mine, want))).toEqual(ids(oldStats));
  });

  it("marking misses keeps the missed counts the same", async () => {
    const u = await prisma.user.create({ data: { name: "Sam" } });
    const chore = await prisma.chore.create({ data: { title: "Trash" } });
    // Due every other day; nothing done, so the older ones are superseded.
    for (let i = 1; i <= 10; i++) {
      await prisma.task.create({
        data: { userId: u.id, choreId: chore.id, category: "CHORE", title: "Trash", dueDate: day(-i * 2) },
      });
    }
    // Workout prompts: two recent (still due), two long gone.
    for (const d of [-1, -3, -9, -20]) {
      await prisma.task.create({
        data: { userId: u.id, category: "EXERCISE", title: "Workout", dueDate: day(d), generatedFrom: `workout:${u.id}` },
      });
    }
    const before = await loadChoreMetrics(today);
    const marked = await expireOldTasks();
    expect(marked).toBeGreaterThan(0);
    expect(await loadChoreMetrics(today)).toEqual(before);
    // Only rows that can never come back: not the newest chore, not a recent workout.
    const left = await prisma.task.findMany({ where: { expiredAt: null }, select: { dueDate: true, category: true } });
    const leftDays = left.map((t) => `${t.category}|${fromDateColumn(t.dueDate)}`).sort();
    expect(leftDays).toContain(`CHORE|${addDays(today, -2)}`);
    expect(leftDays).toContain(`EXERCISE|${addDays(today, -1)}`);
    expect(leftDays).toContain(`EXERCISE|${addDays(today, -3)}`);
  });
});
