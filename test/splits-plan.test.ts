import { describe, expect, it } from "vitest";
import { proposeSplitsWeek, splitsRoleOf, splitsRotationFor, cleanSplitsRoles } from "@/lib/workouts/splits-plan";

const day = (dow: number, groups: string[] = [], o: { rest?: boolean; sports?: number } = {}) => ({
  dow,
  rest: !!o.rest,
  groups,
  sports: o.sports ?? 0,
  busy: groups.length > 0,
});

describe("proposeSplitsWeek", () => {
  it("keeps rest days off, spaces two long days and skips legs and deadlifts", () => {
    // A week like: Sun rest, Mon legs, Tue chest, Wed core, Thu deadlift, Fri shoulders, Sat arms + hockey.
    const plan = proposeSplitsWeek([
      day(0, [], { rest: true }),
      day(1, ["LEGS"]),
      day(2, ["CHEST", "BACK"]),
      day(3, ["CORE"], { sports: 2 }),
      day(4, ["DEADLIFT", "BACK", "CORE"]),
      day(5, ["SHOULDERS"], { sports: 5 }),
      day(6, ["ARMS"], { sports: 9 }),
    ]);
    const roles = plan.map((p) => p.role);
    expect(roles[0]).toBe("off");
    expect(roles[1]).toBe("short");
    expect(roles[4]).toBe("middle");
    const longs = plan.filter((p) => p.role === "long").map((p) => p.dow);
    expect(longs).toEqual([2, 5]);
    expect(roles[6]).toBe("short");
  });
  it("never puts a long day before a leg day", () => {
    const plan = proposeSplitsWeek([day(0, ["CHEST"]), day(1, ["LEGS"]), day(2, ["BACK"]), day(3, ["ARMS"]), day(4, ["LEGS"]), day(5, ["CHEST"]), day(6, [], { rest: true })]);
    const longs = plan.filter((p) => p.role === "long").map((p) => p.dow);
    expect(longs).not.toContain(0);
    expect(longs).not.toContain(3);
  });
});

describe("rotations", () => {
  it("alternates the long sessions and reads roles back", () => {
    expect(splitsRotationFor("long", 0)[0]).toBe("lib:splits-long-a");
    expect(splitsRotationFor("long", 1)[0]).toBe("lib:splits-long-b");
    expect(splitsRoleOf(splitsRotationFor("middle", 0))).toBe("middle");
    expect(cleanSplitsRoles(["long", "x"])).toEqual(["long", "off", "off", "off", "off", "off", "off"]);
  });
});
