import { describe, expect, it } from "vitest";
import { parseScheme, programByKey, schemeKey, schemeLabel, targetsFor, type Scheme } from "@/lib/workouts/programs";
import { programFlows } from "@/lib/workouts/program-flow";

const free = programByKey("ppl-6")!;
const t = (scheme: Scheme, extra: Partial<Parameters<typeof targetsFor>[0]> = {}) =>
  targetsFor({ program: free, week: 1, scheme, unit: "lb", last: [], ...extra });

describe("new set schemes (v0.901)", () => {
  it("round-trip", () => {
    for (const raw of ["interval:10x10/30", "interval:10x1/60", "amrap:5", "ladderup", "train:9"]) {
      expect(schemeKey(parseScheme(raw)!)).toBe(raw);
    }
    expect(schemeLabel(parseScheme("interval:10x10/30")!)).toBe("10 × 10 · one every 30 s");
  });
  it("AMRAP beats last time set by set", () => {
    const s = t({ kind: "AMRAP", sets: 3 }, { last: [{ weight: null, reps: 12 }, { weight: null, reps: 9 }] });
    expect(s.map((x) => [x.reps, x.plus])).toEqual([[12, true], [9, true], [1, true]]);
  });
  it("the pyramid goes one rung past last time, then an all-out set", () => {
    const last = [1, 2, 3, 4, 3].map((reps) => ({ weight: null, reps }));
    const s = t({ kind: "LADDER_UP" }, { last });
    expect(s.map((x) => x.reps)).toEqual([1, 2, 3, 4, 5, 5]);
    expect(s[s.length - 1].plus).toBe(true);
  });
  it("training sets are about a third of the best set", () => {
    expect(t({ kind: "TRAIN", sets: 9 }, { repBest: 14 }).map((x) => x.reps)).toEqual(Array(9).fill(5));
  });
  it("clocked sets keep the bell until a session feels easy, then the next bell", () => {
    const scheme: Scheme = { kind: "INTERVAL", sets: 10, reps: 10, every: 30 };
    const last = Array.from({ length: 10 }, () => ({ weight: 53, reps: 10 }));
    const bells = [35, 45, 53, 62];
    expect(t(scheme, { last, sizes: bells })[0].weight).toBe(53);
    expect(t(scheme, { last, sizes: bells, lastEasy: true })[0].weight).toBe(62);
    expect(t(scheme, { last: last.map((x) => ({ ...x, weight: 62 })), sizes: bells, lastEasy: true })[0].weight).toBe(62);
  });
});

describe("push/pull/legs (v0.901)", () => {
  it("is pull, push, legs twice, deadlift and row taking turns, bench and press", () => {
    expect(free.defaultDays).toEqual([1, 2, 3, 4, 5, 6]);
    expect(free.days.map((d) => d.roles.find((r) => r.main)?.key)).toEqual(["deadlift", "bench", "squat", "row", "press", "squat"]);
  });
  it("the last set of a main lift is a + set", () => {
    const s = targetsFor({ program: free, week: 1, scheme: { kind: "SAME", sets: 5, reps: 5 }, unit: "lb", last: [{ weight: 100, reps: 5 }], progress: true });
    expect(s.map((x) => !!x.plus)).toEqual([false, false, false, false, true]);
  });
  it("role keys are unique across days where main and accessory differ", () => {
    const roles = free.days.flatMap((d) => d.roles);
    for (const k of ["bench", "press"]) expect(new Set(roles.filter((r) => r.key === k).map((r) => !!r.main))).toEqual(new Set([true]));
  });
});

describe("Simple & Sinister and Armstrong (v0.901)", () => {
  it("S&S: swings 10 × 10 every 30 s, get-ups 10 × 1 every minute, five days, done on the clock", () => {
    const ss = programByKey("simple-sinister")!;
    expect(ss.days).toHaveLength(5);
    expect(ss.days[0].roles.map((r) => schemeKey(r.scheme))).toEqual(["interval:10x10/30", "interval:10x1/60"]);
    expect(programFlows("simple-sinister", ["swing", "getup"])).toEqual([{ kind: "clock", title: "Simple & Sinister", roles: ["swing", "getup"] }]);
  });
  it("Armstrong: max sets, pyramid, three grips, training sets, hardest day; push-ups daily", () => {
    const a = programByKey("armstrong-pullups")!;
    expect(a.days.map((d) => d.name)).toEqual(["Max sets", "Pyramid", "Three grips", "Training sets", "Hardest day"]);
    expect(a.days.every((d) => d.roles.some((r) => r.key === "pushup"))).toBe(true);
    expect(a.days[2].roles.slice(0, 3).map((r) => r.key)).toEqual(["pullup", "chinup", "wide"]);
  });
});
