import { describe, expect, it } from "vitest";
import { parseScheme, schemeKey, schemeLabel, targetsFor } from "@/lib/workouts/programs";
import { pyramidDone, pyramidRungs, pyramidSide, pyramidSteps } from "@/lib/workouts/pyramid";
import { CORE_LIBRARY, coreMetric, coreMoveLabel, coreScheme } from "@/lib/workouts/core-library";

describe("pyramid holds (v0.888)", () => {
  it("stores, reads and labels the scheme", () => {
    const s = parseScheme("pyramid:6-4-2x10");
    expect(s).toEqual({ kind: "PYRAMID", rungs: [6, 4, 2], hold: 10 });
    expect(schemeKey(s!)).toBe("pyramid:6-4-2x10");
    expect(schemeLabel(s!)).toBe("6-4-2 · 10 s holds");
    expect(parseScheme("pyramid:6-4-2x1")).toBeNull();
  });

  it("McGill Big 3 is a 6-4-2 of 10-second holds", () => {
    const w = CORE_LIBRARY.find((x) => x.id === "lib:mcgill")!;
    expect(w.moves.map((m) => coreScheme(m))).toEqual(["pyramid:6-4-2x10", "pyramid:6-4-2x10", "pyramid:6-4-2x10"]);
    expect(w.moves.every((m) => coreMetric(m) === "REPS")).toBe(true);
    expect(coreMoveLabel(w.moves[1])).toBe("6-4-2 · 10 s holds each side");
    expect(coreMoveLabel(w.moves[0])).toBe("6-4-2 · 10 s holds switch legs each rep");
  });

  it("moves up a rep a rung only after an Easy day with every rung done", () => {
    expect(pyramidRungs([6, 4, 2], [], false)).toEqual([6, 4, 2]);
    expect(pyramidRungs([6, 4, 2], [6, 4, 2], false)).toEqual([6, 4, 2]);
    expect(pyramidRungs([6, 4, 2], [6, 4, 2], true)).toEqual([7, 5, 3]);
    expect(pyramidRungs([6, 4, 2], [7, 5, 3], false)).toEqual([7, 5, 3]);
    expect(pyramidRungs([6, 4, 2], [6, 3, 2], true)).toEqual([6, 4, 2]);
    expect(pyramidRungs([6, 4, 2], [10, 8, 6], true)).toEqual([10, 8, 6]);
  });

  it("targets a set a rung, no weight", () => {
    const sets = targetsFor({
      program: { key: "", name: "", blurb: "", weeks: 1, lightWeeks: [], testWeeks: [], defaultDays: [], days: [] },
      week: 1,
      scheme: parseScheme("pyramid:6-4-2x10")!,
      unit: "lb",
      lower: false,
      trainingMax: null,
      last: [],
    } as never);
    expect(sets).toEqual([
      { weight: null, reps: 6 },
      { weight: null, reps: 4 },
      { weight: null, reps: 2 },
    ]);
  });

  it("runs one movement at a time, sides as each goes, from the first open set", () => {
    const moves = ["McGill curl-up", "Side plank", "Bird dog"].map((name) => ({ name, rungs: [6, 4, 2], side: pyramidSide(name) }));
    const steps = pyramidSteps(moves, { hold: 10, reset: 5, roundRest: 30 });
    const holds = steps.filter((s) => s.kind === "hold");
    expect(holds).toHaveLength(6 + 4 + 2 + 12 + 8 + 4 + 12 + 8 + 4);
    // Curl-up: every set first, switching the bent knee every hold.
    expect(holds.slice(0, 3).map((h) => h.kind === "hold" && h.side)).toEqual(["Left knee", "Right knee", "Left knee"]);
    expect(holds[6]).toMatchObject({ move: 0, round: 1, of: 4 });
    // Side plank: 6 on the left, then 6 on the right.
    expect(holds.slice(12, 24).map((h) => h.kind === "hold" && h.side)).toEqual([...Array(6).fill("Left"), ...Array(6).fill("Right")]);
    expect(steps.filter((s) => s.kind === "rest" && s.between === "sides")).toHaveLength(3);
    // Bird dog: left, right every rep.
    expect(holds.slice(36, 40).map((h) => h.kind === "hold" && h.side)).toEqual(["Left", "Right", "Left", "Right"]);
    expect(pyramidDone(moves, steps, steps.length)).toEqual([
      [6, 4, 2],
      [6, 4, 2],
      [6, 4, 2],
    ]);
    // Stopped in the side plank's first set: all 6 left and 2 right held.
    const idx = steps.indexOf(holds[20]);
    expect(pyramidDone(moves, steps, idx)).toEqual([
      [6, 4, 2],
      [2, null, null],
      [null, null, null],
    ]);
    // A set already ticked is skipped: the timer starts at the curl-up's 4.
    const later = pyramidSteps([{ ...moves[0], rungs: [0, 4, 2] }], { hold: 10, reset: 5, roundRest: 30 });
    expect(later[0]).toMatchObject({ kind: "hold", round: 1, of: 4 });
    expect(pyramidDone([{ ...moves[0], rungs: [0, 4, 2] }], later, later.length)).toEqual([[null, 4, 2]]);
  });
});
