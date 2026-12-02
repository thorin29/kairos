import { describe, expect, it } from "vitest";
import { withoutTestHolds, type WarmupRoutine } from "@/lib/workouts/warmup-library";

const r: WarmupRoutine = {
  id: "x",
  name: "Mine",
  mine: true,
  steps: [
    { name: "Cat-cow", kind: "REPS", amount: "10" },
    { name: "Forearm plank", kind: "TIME", seconds: 30 },
    { name: "Side plank", kind: "TIME", seconds: 20, sides: true },
    { name: "Plank shoulder taps", kind: "REPS", amount: "10 each" },
    { name: "Reverse plank", kind: "TIME", seconds: 20 },
    { name: "Back plank", kind: "REPS", amount: "2 × 20s" },
    { name: "Dead hang", kind: "TIME", seconds: 20 },
  ],
};

describe("withoutTestHolds (v0.833)", () => {
  it("drops every plank hold (front, side, back) on plank-test day, keeps moving drills", () => {
    expect(withoutTestHolds(r, ["Plank"])!.steps.map((s) => s.name)).toEqual([
      "Cat-cow",
      "Plank shoulder taps",
      "Dead hang",
    ]);
  });
  it("drops Isometric's holds on its test day", () => {
    expect(withoutTestHolds(r, ["Wall sit", "Dead hang", "Push-up hold"])!.steps.map((s) => s.name)).not.toContain("Dead hang");
  });
  it("leaves the routine alone with no test", () => {
    expect(withoutTestHolds(r, [])).toBe(r);
    expect(withoutTestHolds(null, ["Plank"])).toBeNull();
  });
});
