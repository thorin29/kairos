import { describe, expect, it } from "vitest";
import { cleanOnOff, dayList, proposePart, type PartDayInfo } from "@/lib/workouts/parts-plan";

// A 5/3/1-like week: Mon legs, Tue chest, Thu deadlift, Fri shoulders, Sat hockey, Sun rest.
const week: PartDayInfo[] = [
  { dow: 0, rest: true, groups: [], sports: 0, busy: false },
  { dow: 1, rest: false, groups: ["LEGS"], sports: 0, busy: true },
  { dow: 2, rest: false, groups: ["CHEST", "BACK"], sports: 0, busy: true },
  { dow: 3, rest: false, groups: [], sports: 0, busy: false },
  { dow: 4, rest: false, groups: ["DEADLIFT"], sports: 0, busy: true },
  { dow: 5, rest: false, groups: ["SHOULDERS"], sports: 0, busy: true },
  { dow: 6, rest: false, groups: [], sports: 4, busy: false },
];
const on = (kind: Parameters<typeof proposePart>[0]) => proposePart(kind, week).filter((d) => d.role === "on").map((d) => d.dow);

describe("proposePart", () => {
  it("never uses the rest day", () => {
    for (const k of ["core", "arms", "iso", "cardio", "conditioning"] as const) expect(on(k)).not.toContain(0);
  });

  it("puts core on two spread-out workout days", () => {
    const d = on("core");
    expect(d).toHaveLength(2);
    expect(Math.abs(d[0] - d[1])).toBeGreaterThanOrEqual(2);
  });

  it("keeps cardio off leg days, the day before them and hockey days", () => {
    const d = on("cardio");
    for (const x of [1, 4, 3, 0, 6]) expect(d).not.toContain(x);
  });

  it("puts arms on a day without pressing or pulling", () => {
    expect(on("arms").every((d) => ![2, 5].includes(d))).toBe(true);
  });

  it("keeps conditioning away from the day before hockey", () => {
    expect(on("conditioning")).not.toContain(5);
  });
});

describe("helpers", () => {
  it("lists days Monday first", () => expect(dayList([0, 3, 1])).toBe("Mon, Wed, Sun"));
  it("cleans roles", () => expect(cleanOnOff(["on", 1])).toEqual(["on", "off", "off", "off", "off", "off", "off"]));
});
