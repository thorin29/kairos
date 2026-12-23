import { describe, expect, it } from "vitest";
import { DAY_GROUPS, OTHER_BLOCK, blockOf, dayGroupOf } from "@/lib/workouts/day-groups";
import { LIBRARY, liftGroupFor } from "@/lib/workouts/library";
import { shownGroup } from "@/lib/workouts/involvement";

describe("Workout days groups (v0.889)", () => {
  it("is the eight lift groups and nothing else", () => {
    expect([...DAY_GROUPS]).toEqual(["ARMS", "BACK", "CHEST", "CORE", "DEADLIFT", "FULL_BODY", "LEGS", "SHOULDERS"]);
    expect(dayGroupOf("LOWER_BACK")).toBe("BACK");
    expect(dayGroupOf(null)).toBeNull();
    expect(dayGroupOf("Russian twist")).toBeNull();
    expect(blockOf(null)).toBe(OTHER_BLOCK);
    expect(blockOf("LOWER_BACK")).toBe("BACK");
  });

  it("never adds a ninth: every library movement lands in a lift group or Other training", () => {
    for (const e of LIBRARY) {
      const g = shownGroup(e.name, e.category === "WEIGHTS" ? e.muscleGroup : null);
      const b = blockOf(g);
      expect([...DAY_GROUPS, OTHER_BLOCK], e.name).toContain(b);
    }
  });

  it("gives a copy saved without a group the library's", () => {
    expect(liftGroupFor("Russian twist")).toBe("CORE");
    expect(liftGroupFor("russian twist")).toBe("CORE");
    expect(liftGroupFor("Farmer hold")).toBeNull();
    expect(liftGroupFor("Ball slam")).toBeNull();
  });
});

describe("a renamed library movement keeps its key (v0.891)", () => {
  it("Gerber lift-off hold is still arm-lift-off-hold", async () => {
    const { libraryKeyFor } = await import("@/lib/workouts/core-library");
    expect(libraryKeyFor("Gerber lift-off hold")).toBe("arm-lift-off-hold");
    expect(LIBRARY.filter((e) => e.key === "arm-lift-off-hold")).toHaveLength(1);
  });
});
