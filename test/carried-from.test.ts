import { describe, expect, it } from "vitest";
import { carriedFrom } from "@/lib/workouts/start-text";

describe("switching after a cycle ends (0.905.1)", () => {
  it("says where the training max came from", () => {
    expect(carriedFrom({ tm: 170, program: "5/3/1" })).toBe("Carried from 5/3/1.");
    expect(carriedFrom({ tm: 175, program: "5/3/1", was: 170, reason: "+ set: 3 reps" })).toBe("Carried from 5/3/1: 170 +5 for the next cycle (+ set: 3 reps).");
    expect(carriedFrom({ tm: 170, program: "5/3/1", was: 170, reason: "+ set: 1 rep" })).toBe("Carried from 5/3/1, held for the next cycle (+ set: 1 rep).");
    expect(carriedFrom({ tm: 153, program: "5/3/1", was: 170, reason: "+ set: 2 reps, missed" })).toBe("Carried from 5/3/1: 170 \u221217 for the next cycle (+ set: 2 reps, missed).");
  });
});
