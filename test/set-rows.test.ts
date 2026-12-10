import { describe, expect, it } from "vitest";
import { setRowsFor } from "@/lib/workouts/mark";

// Every field the logger takes must come back out to be saved (v0.864.1).
describe("setRowsFor", () => {
  it("keeps a weighted hold's weight with its time", () => {
    expect(setRowsFor("DURATION", [{ weight: 40, reps: null, seconds: 45.4 }])).toEqual([{ weight: 40, seconds: 45 }]);
  });
  it("a plain hold is time only", () => {
    expect(setRowsFor("DURATION", [{ weight: null, reps: null, seconds: 30 }])).toEqual([{ seconds: 30 }]);
  });
  it("weight and reps for lifts, reps for bodyweight", () => {
    expect(setRowsFor("WEIGHT", [{ weight: 135, reps: 5, seconds: null }])).toEqual([{ weight: 135, reps: 5 }]);
    expect(setRowsFor("REPS", [{ weight: null, reps: 12, seconds: null }])).toEqual([{ reps: 12 }]);
  });
  it("skips empty sets", () => {
    expect(setRowsFor("DURATION", [{ weight: 40, reps: null, seconds: null }])).toEqual([]);
  });
});
