import { describe, expect, it } from "vitest";
import { missesInARow, programByKey, stepFor, targetsFor, withSeventh, type Scheme } from "@/lib/workouts/programs";
import { alternateDay, showsOn, weekParity } from "@/lib/workouts/week-parity";

const SL = programByKey("stronglifts-5x5")!;
const SS = programByKey("starting-strength")!;
const five: Scheme = { kind: "SAME", sets: 5, reps: 5 };
const sets = (w: number, reps: number[]) => reps.map((r) => ({ weight: w, reps: r }));

describe("alternating weeks (v0.898)", () => {
  it("flips every Sunday and holds through the week", () => {
    expect(weekParity("2026-12-27")).toBe(weekParity("2027-01-02"));
    expect(weekParity("2027-01-03")).not.toBe(weekParity("2027-01-02"));
    expect(weekParity("2027-01-10")).toBe(weekParity("2026-12-27"));
  });
  it("shows every-week rows and this week's half", () => {
    const p = weekParity("2027-01-04");
    expect(showsOn({ weekParity: null }, "2027-01-04")).toBe(true);
    expect(showsOn({ weekParity: p }, "2027-01-04")).toBe(true);
    expect(showsOn({ weekParity: 1 - p }, "2027-01-04")).toBe(false);
  });
  it("pairs A slots with B and the B slot with A", () => {
    expect([0, 1, 2].map(alternateDay)).toEqual([1, 0, 1]);
  });
});

describe("novice programs (v0.898)", () => {
  it("are A, B, A on three days, alternating", () => {
    for (const p of [SL, SS]) {
      expect(p.alternate).toBe(true);
      expect(p.days.map((d) => d.name)).toEqual(["Workout A", "Workout B", "Workout A"]);
      expect(p.defaultDays).toEqual([1, 3, 5]);
      expect(p.days.every((d) => d.roles.some((r) => r.key === "squat"))).toBe(true);
    }
  });
  it("StrongLifts: A is squat, bench, row 5 × 5; B is squat, press 5 × 5 and deadlift 1 × 5", () => {
    expect(SL.days[0].roles.map((r) => r.key)).toEqual(["squat", "bench", "row"]);
    expect(SL.days[1].roles.map((r) => r.key)).toEqual(["squat", "press", "deadlift"]);
    expect(SL.days[1].roles[2].scheme).toEqual({ kind: "SAME", sets: 1, reps: 5 });
  });
  it("Starting Strength: 3 × 5, press and bench alternate, deadlift 1 × 5 both days", () => {
    expect(SS.days[0].roles.map((r) => r.key)).toEqual(["squat", "press", "deadlift"]);
    expect(SS.days[1].roles.map((r) => r.key)).toEqual(["squat", "bench", "deadlift"]);
    expect(SS.days[0].roles[0].scheme).toEqual({ kind: "SAME", sets: 3, reps: 5 });
  });
  it("squat goes up 5 lb, deadlift 10", () => {
    const squat = SL.days[0].roles[0];
    const dead = SL.days[1].roles[2];
    expect(squat.smallStep && squat.lower).toBe(true);
    expect(dead.smallStep).toBeUndefined();
    const step = squat.smallStep ? stepFor(false, "lb") : stepFor(true, "lb");
    const t = targetsFor({ program: SL, week: 1, scheme: five, unit: "lb", lower: true, last: sets(135, [5, 5, 5, 5, 5]), progress: true, step });
    expect(t.map((s) => s.weight)).toEqual([140, 140, 140, 140, 140]);
    const d = targetsFor({ program: SL, week: 1, scheme: { kind: "SAME", sets: 1, reps: 5 }, unit: "lb", lower: true, last: sets(185, [5]), progress: true });
    expect(d[0].weight).toBe(195);
  });
  it("a miss repeats the weight; 3 in a row drops it 10%", () => {
    const last = sets(150, [5, 5, 4, 3, 3]);
    const hold = targetsFor({ program: SL, week: 1, scheme: five, unit: "lb", last, progress: true, misses: 2 });
    expect(hold[0].weight).toBe(150);
    const drop = targetsFor({ program: SL, week: 1, scheme: five, unit: "lb", last, progress: true, misses: 3 });
    expect(drop[0].weight).toBe(135);
  });
  it("counts misses in a row at one weight", () => {
    const miss = sets(150, [5, 5, 4, 3, 3]);
    const good = sets(150, [5, 5, 5, 5, 5]);
    expect(missesInARow([miss, miss, miss], 5, 5)).toBe(3);
    expect(missesInARow([miss, good, miss], 5, 5)).toBe(1);
    expect(missesInARow([miss, sets(145, [5, 5, 4, 4, 4]), miss], 5, 5)).toBe(1);
    expect(missesInARow([good], 5, 5)).toBe(0);
  });
});

describe("Boring But Big's 7th week (v0.898)", () => {
  it("runs 3-week cycles with 5/3/1's 7th week", () => {
    const bbb = programByKey("wendler-bbb")!;
    expect(bbb.weeks).toBe(3);
    expect(bbb.seventh).toBeDefined();
    const test = withSeventh(bbb, "test");
    expect(test.weeks).toBe(4);
    expect(test.testWeeks).toEqual([4]);
    expect(withSeventh(bbb, "deload").lightWeeks).toEqual([4]);
  });
});
