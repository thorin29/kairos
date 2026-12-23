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
    expect(coreMoveLabel(w.moves[0])).toBe("6-4-2 · 10 s holds switch legs halfway");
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

  it("runs round by round, sides in turn, and counts what was held", () => {
    const moves = ["McGill curl-up", "Side plank", "Bird dog"].map((name) => ({ name, rungs: [6, 4, 2], side: pyramidSide(name) }));
    const steps = pyramidSteps(moves, { hold: 10, reset: 5, roundRest: 30 });
    const holds = steps.filter((s) => s.kind === "hold");
    expect(holds).toHaveLength(6 + 12 + 12 + 4 + 8 + 8 + 2 + 4 + 4);
    expect(steps.filter((s) => s.kind === "rest" && s.between === "rounds")).toHaveLength(2);
    expect(holds[0]).toMatchObject({ move: 0, round: 0, side: "Left knee bent" });
    expect(holds[3]).toMatchObject({ move: 0, side: "Right knee bent" });
    expect(holds[6]).toMatchObject({ move: 1, side: "Left" });
    expect(holds[7]).toMatchObject({ move: 1, side: "Right" });
    // Round 2 starts with the curl-up at 4.
    expect(holds[30]).toMatchObject({ move: 0, round: 1, of: 4 });
    expect(pyramidDone(moves, steps, steps.length)).toEqual([
      [6, 4, 2],
      [6, 4, 2],
      [6, 4, 2],
    ]);
    // Stopped partway into round 1's side plank: 3 left, 2 right held.
    const idx = steps.indexOf(holds[11]);
    expect(pyramidDone(moves, steps, idx)).toEqual([
      [6, null, null],
      [2, null, null],
      [null, null, null],
    ]);
  });
});
