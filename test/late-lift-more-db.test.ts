import { describe, expect, it, vi } from "vitest";
/**
 * Lift more on a late workout (0.923.0): once a late day's lifts are logged
 * today, that day (no longer late) stays on the phone's today as `lateDone`
 * with Lift more for its own muscle group, which adds to that day. Today's own
 * workout doesn't get it, and the day browsed later doesn't either.
 * Needs DATABASE_URL.
 */
let uid = "";
vi.mock("@/lib/api/device-auth", () => ({
  requireDevice: async () => ({ device: { person: { id: uid } } }),
}));

type Day = { date: string; workouts: { plannedWorkoutId: string; name: string }[]; liftMore?: { group: string; groups: { group: string; lifts: { id: string }[] }[] } | null };

describe.skipIf(!process.env.DATABASE_URL)("Lift more on a late workout (0.923.0)", () => {
  it("offers it in the late workout, for that day", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-30T18:00:00Z")); // Wednesday
    const { prisma } = await import("@/lib/prisma");
    const n = Math.random().toString(36).slice(2, 8);
    uid = (await prisma.user.create({ data: { name: `M ${n}` } })).id;
    const lift = async (name: string, g: string) =>
      (await prisma.poolExercise.create({ data: { name: `${name} ${n}`, category: "WEIGHTS", muscleGroup: g as never, ownerId: uid } })).id;
    const squat = await lift("Squat", "LEGS");
    await lift("Walking lunge", "LEGS");
    await lift("Step-up", "LEGS");
    const press = await lift("Press", "SHOULDERS");
    const old = new Date("2026-12-01T12:00:00Z");
    // Monday legs (missed), Wednesday shoulders (today, not done).
    const legs = await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 1, name: "Legs", category: "WEIGHTS" as never, muscleGroup: "LEGS" as never, createdAt: old, exercises: { create: [{ poolExerciseId: squat }] } },
    });
    await prisma.plannedWorkout.create({
      data: { userId: uid, dayOfWeek: 3, name: "Shoulders", category: "WEIGHTS" as never, muscleGroup: "SHOULDERS" as never, createdAt: old, exercises: { create: [{ poolExerciseId: press }] } },
    });
    await prisma.task.create({
      data: { userId: uid, title: "Workout", category: "EXERCISE" as never, generatedFrom: `workout:${n}`, dueDate: new Date("2026-12-28T00:00:00Z") },
    });
    const { GET } = await import("@/app/api/v1/workouts/route");
    const get = async () => {
      const req = { nextUrl: new URL("http://localhost/api/v1/workouts?date=2026-12-30") } as never;
      return (await (await GET(req)).json()) as { overdue: Day[]; lateDone: Day[]; liftMore: unknown };
    };
    let d = await get();
    expect(d.overdue.map((o) => o.date)).toEqual(["2026-12-28"]);
    expect(d.lateDone).toEqual([]);

    // The squat logged late, today.
    const { logMovementSets } = await import("@/lib/workouts/mark");
    expect(
      await logMovementSets(uid, "2026-12-28", legs.id, squat, { loggedId: squat, metric: "WEIGHT", unit: "lb", sets: [{ weight: 135, reps: 5 }] as never }, { completedOnISO: "2026-12-30" }),
    ).toBe("ok");
    d = await get();
    expect(d.overdue).toEqual([]);
    expect(d.lateDone.map((o) => o.date)).toEqual(["2026-12-28"]);
    const lm = d.lateDone[0].liftMore!;
    expect(lm.group).toBe("LEGS");
    const legLifts = lm.groups.find((g) => g.group === "LEGS")!.lifts.map((l) => l.id);
    expect(legLifts).not.toContain(squat);
    // Not on today's own workout.
    expect(d.liftMore).toBeNull();
    // Browsing Monday tomorrow: no offer.
    const { liftMoreFor } = await import("@/lib/workouts/extra-lifts-run");
    const day = { planIds: [legs.id], doneWorkouts: [legs.id] };
    expect(await liftMoreFor(uid, "2026-12-28", day)).not.toBeNull();
    vi.setSystemTime(new Date("2026-12-31T18:00:00Z"));
    expect(await liftMoreFor(uid, "2026-12-28", day)).toBeNull();
    vi.setSystemTime(new Date("2026-12-30T18:00:00Z"));

    // Added: on Monday, shown in the late workout, and the offer is gone.
    const { addLiftMore } = await import("@/lib/workouts/extra-lifts-run");
    const r = await addLiftMore(uid, "2026-12-28", "LEGS", legLifts.slice(0, 1));
    expect(r.ok).toBe(true);
    d = await get();
    expect(d.lateDone[0].workouts.length).toBe(2);
    expect(d.lateDone[0].liftMore).toBeNull();
    expect(d.overdue).toEqual([]);

    vi.useRealTimers();
  });
});
