import { describe, expect, it } from "vitest";
import { programByKey, raisedMaxes, steadySession, targetsFor } from "@/lib/workouts/programs";
import { rotationPick, type WodChoice } from "@/lib/workouts/wod-run";

const op = programByKey("tb-operator")!;

describe("Tactical Barbell Operator (v0.899)", () => {
  it("squat, bench, weighted pull-up; deadlift in place of the pull-up on day 3", () => {
    expect(op.days.map((d) => d.roles.map((r) => r.key))).toEqual([
      ["squat", "bench", "pull"],
      ["squat", "bench", "pull"],
      ["squat", "bench", "deadlift"],
    ]);
    expect(op.weeks).toBe(6);
    expect(op.conditioningDays).toEqual([2]);
    expect(op.cardioDays).toEqual([4]);
    expect(op.steady).toBe(true);
  });
  it("runs 70-80-90, 75-85-95 at 3 sets of 5, 5, 3, 5, 3, 1", () => {
    const week = (w: number) => targetsFor({ program: op, week: w, scheme: { kind: "WAVE" }, unit: "lb", trainingMax: 200, last: [] });
    expect([1, 2, 3, 4, 5, 6].map((w) => week(w).map((s) => `${s.weight}x${s.reps}`))).toEqual([
      ["140x5", "140x5", "140x5"],
      ["160x5", "160x5", "160x5"],
      ["180x3", "180x3", "180x3"],
      ["150x5", "150x5", "150x5"],
      ["170x3", "170x3", "170x3"],
      ["190x1", "190x1", "190x1"],
    ]);
  });
  it("raises +5 upper, +10 lower after the block", () => {
    expect(raisedMaxes({ s: 300, b: 200 }, new Set(["s"]), "lb")).toEqual({ s: 310, b: 205 });
  });
});

const c = (id: string, type: WodChoice["type"], lastDate: string | null, extra: Partial<WodChoice> = {}): WodChoice => ({
  hiitWorkoutId: id,
  name: id,
  type,
  capSec: null,
  minutes: 20,
  kind: "DAILY",
  mine: false,
  about: null,
  equipment: [],
  movements: [],
  scaled: null,
  resultLabel: "",
  resultMetric: "REPS",
  last: null,
  lastDate,
  best: null,
  myBest: null,
  ...extra,
});

describe("conditioning rotation (v0.899)", () => {
  const have = new Set(["kettlebells"]);
  it("suggests one never done first, then the one done longest ago", () => {
    expect(rotationPick([c("a", "AMRAP", "2026-12-01"), c("b", "EMOM", null)], have, "2026-12-20")?.name).toBe("b");
    expect(rotationPick([c("a", "AMRAP", "2026-12-10"), c("b", "EMOM", "2026-12-01"), c("x", "FOR_TIME", "2026-12-15")], have, "2026-12-20")?.name).toBe("b");
  });
  it("skips the same kind as the last one done", () => {
    const list = [c("a", "AMRAP", "2026-12-01"), c("b", "EMOM", "2026-12-05"), c("last", "AMRAP", "2026-12-18")];
    expect(rotationPick(list, have, "2026-12-20")?.name).toBe("b");
  });
  it("leaves out hero, benchmark, long and gear you don't have", () => {
    const list = [
      c("hero", "FOR_TIME", null, { kind: "HERO" }),
      c("bench", "FOR_TIME", null, { kind: "BENCHMARK" }),
      c("long", "AMRAP", null, { minutes: 45 }),
      c("bag", "AMRAP", null, { equipment: ["sandbags"] }),
      c("ok", "EMOM", "2026-12-01", { equipment: ["kettlebells"] }),
    ];
    expect(rotationPick(list, have, "2026-12-20")?.name).toBe("ok");
  });
  it("holds all day: what's logged that day doesn't change it", () => {
    const list = [c("a", "AMRAP", "2026-12-01"), c("b", "EMOM", "2026-12-05")];
    expect(rotationPick(list, have, "2026-12-20")?.name).toBe("a");
    expect(rotationPick([c("a", "AMRAP", "2026-12-20"), c("b", "EMOM", "2026-12-05")], have, "2026-12-20")?.name).toBe("a");
  });
});

describe("Operator's steady session (v0.900)", () => {
  it("builds 30, 35, 40 minutes through the block", () => {
    expect([1, 2, 3, 4, 5, 6].map((w) => steadySession(w, 1, false))).toEqual([
      "Easy 30 min run",
      "Easy 30 min run",
      "Easy 35 min run",
      "Easy 35 min run",
      "Easy 40 min run",
      "Easy 40 min run",
    ]);
  });
  it("rows and runs take turns by week with a rower", () => {
    expect(steadySession(1, 0, true)).toBe("Easy 30 min row");
    expect(steadySession(1, 1, true)).toBe("Easy 30 min run");
  });
});
