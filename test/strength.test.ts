import { describe, expect, it } from "vitest";
import { bestStrength, firstWeekCheck, trainingMaxFromStrength, weightForRepsInTank } from "@/lib/workouts/strength";
import { carryFinishers } from "@/lib/workouts/other-days";
import { startSetsText } from "@/lib/workouts/start-text";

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
  it("week 1's + set checks the training max", () => {
    expect(firstWeekCheck({ tm: 200, weight: 170, reps: 12, asked: 5, step: 5 })?.tm).toBe(215);
    expect(firstWeekCheck({ tm: 200, weight: 170, reps: 4, asked: 5, step: 5 })?.tm).toBe(180);
    expect(firstWeekCheck({ tm: 200, weight: 170, reps: 7, asked: 5, step: 5 })).toBeNull();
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
