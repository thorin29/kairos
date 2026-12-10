import { describe, expect, it } from "vitest";
import { bestStrength, maxTestSets, trainingMaxFromStrength, weightForRepsInTank } from "@/lib/workouts/strength";
import { carryFinishers } from "@/lib/workouts/other-days";
import { startSetsText } from "@/lib/workouts/start-text";
import { parseScheme, programByKey, targetsFor, weekLabel } from "@/lib/workouts/programs";

describe("starting strength (v0.866)", () => {
  it("takes the best estimate from the last 8 weeks, not the heaviest ever", () => {
    const s = bestStrength(
      [
        { weight: 245, reps: 1, date: "2026-06-01" },
        { weight: 185, reps: 5, date: "2026-12-02" },
        { weight: 205, reps: 1, date: "2026-11-20" },
      ],
      "2026-12-09",
    );
    expect(s).toMatchObject({ weight: 185, reps: 5, recent: true });
    expect(Math.round(s!.e1rm)).toBe(216);
  });
  it("ignores sets over 10 reps; falls back to the newest day, marked older", () => {
    expect(bestStrength([{ weight: 100, reps: 15, date: "2026-12-01" }], "2026-12-09")).toBeNull();
    expect(bestStrength([{ weight: 150, reps: 5, date: "2026-08-01" }], "2026-12-09")).toMatchObject({ recent: false });
  });
  it("training max is 90% of the estimate", () => {
    const s = bestStrength([{ weight: 185, reps: 5, date: "2026-12-02" }], "2026-12-09")!;
    expect(trainingMaxFromStrength(s, "lb")).toBe(195);
  });
  it("a rep scheme starts with 2 reps in the tank, rounded down to a loadable weight", () => {
    // 216 e1RM, 8 reps + 2 in the tank = the 10-rep weight: 216 / (1 + 10/30) = 162 → 160.
    expect(weightForRepsInTank(215.8, 8, "lb")).toBe(160);
    expect(weightForRepsInTank(60, 10, "lb", 2, [5, 10, 20])).toBe(20);
  });
});

describe("carrying over (v0.866)", () => {
  it("finishers stay on kept days and move to new ones in order", () => {
    expect(carryFinishers({ 1: "core", 3: "iso" }, [1, 2, 4, 5])).toEqual({ 1: "core", 2: "iso" });
  });
  it("week 1 in a line", () => {
    expect(startSetsText([{ weight: 150, reps: 8 }, { weight: 150, reps: 8 }, { weight: 150, reps: 8 }])).toBe("3 × 8 @ 150");
    expect(
      startSetsText([
        { weight: 130, reps: 5, pct: 0.65 },
        { weight: 150, reps: 5, pct: 0.75 },
        { weight: 170, reps: 5, pct: 0.85, plus: true },
      ]),
    ).toBe("130×5, 150×5, 170×5+");
  });
});

describe("maxTestSets", () => {
  it("warms up, then three singles ending just past the estimate", () => {
    const sets = maxTestSets(300, true, "lb");
    expect(sets.map((s) => s.reps)).toEqual([8, 4, 2, 1, 1, 1]);
    expect(sets.slice(0, 3).every((s) => s.warmup)).toBe(true);
    expect(sets.map((s) => s.weight)).toEqual([135, 195, 255, 275, 300, 309]);
  });
  it("upper body goes 2.5% past, in kg rounds to 0.5", () => {
    const sets = maxTestSets(100, false, "kg");
    expect(sets[5].weight).toBe(102.5);
    expect(sets[3].weight).toBe(92.5);
  });
});

describe("Max test week program", () => {
  const program = programByKey("max-test")!;
  it("tests the main lift from the training max; companions are ordinary sets", () => {
    expect(weekLabel(program, 1)).toBe("Max test week");
    const main = targetsFor({ program, week: 1, scheme: { kind: "MAX" }, unit: "lb", lower: true, trainingMax: 270, last: [], main: true });
    expect(main.map((s) => s.weight)).toEqual([135, 195, 255, 275, 300, 309]);
    const comp = targetsFor({ program, week: 1, scheme: { kind: "SAME", sets: 3, reps: 8 }, unit: "lb", last: [], startWeight: 100 });
    expect(comp).toEqual([{ weight: 100, reps: 8 }, { weight: 100, reps: 8 }, { weight: 100, reps: 8 }]);
  });
  it("stores its scheme as max", () => {
    expect(parseScheme("max")).toEqual({ kind: "MAX" });
    expect(program.days.every((d) => d.roles.some((r) => r.main && r.scheme.kind === "MAX" && r.optional))).toBe(true);
  });
});
