import { describe, expect, it } from "vitest";
import { cleanOtherKind, hasItemKind, itemKinds, joinItems, otherItems, otherKindOf } from "@/lib/workouts/other-days";
import { cleanRoutineRotation, routineAhead, stepRoutineRotation } from "@/lib/workouts/routine-rotation";

describe("several adds on one day (0.905)", () => {
  it("cleans each, a kind once, without Rest or Skip", () => {
    expect(cleanOtherKind("core@a,b|test;iso@c")).toBe("core@a,b|test;iso@c");
    expect(cleanOtherKind("core;core@x;rest;iso")).toBe("core;iso");
    expect(cleanOtherKind("rest;skip")).toBeNull();
    expect(cleanOtherKind("arms;mobility@m1,m2")).toBe("arms;mobility@m1,m2");
    expect(cleanOtherKind("strength:LEGS;strength:BACK;core")).toBe("strength:LEGS;core");
  });
  it("reads a day back as its adds, in plan order", () => {
    const core = { category: "WEIGHTS", muscleGroup: "CORE", isRest: false, core: { rotation: ["x"] } };
    const iso = { category: "ISOMETRIC", muscleGroup: null, isRest: false, core: { kind: "iso", rotation: ["y"] } };
    const mob = { category: "MOBILITY", muscleGroup: null, isRest: false };
    expect(otherKindOf([core, iso])).toBe("core;iso");
    expect(otherKindOf([mob])).toBe("mobility");
    expect(otherKindOf([core, { ...core }])).toBe("custom");
  });
  it("helpers", () => {
    expect(otherItems("core@a;iso")).toEqual(["core@a", "iso"]);
    expect(itemKinds("core@a;strength:LEGS@p")).toEqual(["core", "strength:LEGS"]);
    expect(hasItemKind("arms;cardio", "cardio")).toBe(true);
    expect(joinItems([])).toBe("skip");
  });
});

describe("Mobility rotation (0.905)", () => {
  const rot = cleanRoutineRotation({ ids: ["a", "b", "c"], at: 0, since: "2026-12-26" })!;
  it("needs two or more routines", () => {
    expect(cleanRoutineRotation({ ids: ["a"], at: 0, since: "2026-12-26" })).toBeNull();
  });
  it("moves on the day after it's done on its weekday, once a week", () => {
    // Saturday 2026-12-26 is weekday 6.
    expect(stepRoutineRotation(rot, 6, ["2026-12-26"], "2026-12-26")).toBe(rot); // done today: not yet
    expect(stepRoutineRotation(rot, 6, ["2026-12-26"], "2026-12-27")).toEqual({ ids: ["a", "b", "c"], at: 1, since: "2026-12-27" });
    expect(stepRoutineRotation(rot, 6, ["2026-12-27"], "2026-12-28")).toBe(rot); // not its weekday
    expect(stepRoutineRotation(rot, 6, ["2026-12-26", "2027-01-02"], "2027-01-03").at).toBe(2);
  });
  it("a week ahead shows the next one", () => {
    expect(routineAhead(rot, 6, "2027-01-02", "2026-12-27")).toBe("a");
    expect(routineAhead(rot, 6, "2027-01-09", "2026-12-27")).toBe("b");
  });
});
