import { describe, expect, it } from "vitest";
import { groupMoves } from "@/lib/workouts/group-moves";

describe("every-movement lists (0.908.0)", () => {
  it("groups by muscle group A–Z, movements A–Z, Other last", () => {
    const g = groupMoves([
      { name: "Squat", muscleGroup: "LEGS" },
      { name: "Burpee", muscleGroup: null },
      { name: "Bench press", muscleGroup: "CHEST" },
      { name: "Box jump", muscleGroup: null },
      { name: "Lunge", muscleGroup: "LEGS" },
      { name: "Made-up move", muscleGroup: null },
    ]);
    expect(g.map((x) => x.label)).toEqual(["Chest", "Full body", "Legs", "Other"]);
    expect(g.find((x) => x.label === "Legs")!.items.map((x) => x.name)).toEqual(["Box jump", "Lunge", "Squat"]);
  });
});
