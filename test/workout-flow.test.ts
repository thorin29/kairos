import { describe, expect, it } from "vitest";
import { ARMS_LIBRARY, CARRY_LIBRARY, CORE_LIBRARY, ENDURANCE_LIBRARY, flowFor, flowOrder } from "@/lib/workouts/core-library";

describe("workout flow (v0.893)", () => {
  it("knows which workouts go in pairs or circuits", () => {
    expect(flowFor("Arms · EZ bar classic")).toBe("pairs");
    expect(flowFor("Arms · Heavy barbell")).toBeNull();
    expect(flowFor("Endurance · High-rep dumbbell circuit")).toBe("circuit");
    expect(flowFor("Endurance · Bodyweight 100s")).toBe("circuit");
    expect(flowFor("Endurance · Carry and hold ladder")).toBe("circuit");
    expect(flowFor("Core · Sit-up and crunch circuit")).toBe("circuit");
    expect(flowFor("Carries · Carry medley")).toBe("circuit");
    expect(flowFor("Core · McGill Big 3")).toBeNull();
    expect(flowFor("Core · Core strength")).toBeNull();
  });

  it("every arms workout but Heavy barbell is pairs, in biceps/triceps order", () => {
    for (const w of ARMS_LIBRARY) expect(w.flow ?? null, w.name).toBe(w.name === "Heavy barbell" ? null : "pairs");
    const flows = [...CORE_LIBRARY, ...ENDURANCE_LIBRARY, ...CARRY_LIBRARY].filter((w) => w.flow).map((w) => w.name);
    expect(flows.sort()).toEqual(["Bodyweight 100s", "Carry and hold ladder", "Carry medley", "High-rep dumbbell circuit", "Sit-up and crunch circuit"]);
  });

  it("pairs alternate a set of each, then the next pair", () => {
    const { steps } = flowOrder("pairs", [2, 2, 2, 3]);
    expect(steps.map((s) => `${s.move}.${s.set}`)).toEqual(["0.0", "1.0", "0.1", "1.1", "2.0", "3.0", "2.1", "3.1", "3.2"]);
  });

  it("a circuit goes round by round", () => {
    const { steps } = flowOrder("circuit", [2, 1, 2]);
    expect(steps.map((s) => `${s.move}.${s.set}`)).toEqual(["0.0", "1.0", "2.0", "0.1", "2.1"]);
  });

  it("straight sets are each movement's sets in turn", () => {
    expect(flowOrder(null, [2, 1]).steps.map((s) => `${s.move}.${s.set}`)).toEqual(["0.0", "0.1", "1.0"]);
  });
});
