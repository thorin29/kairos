import { describe, expect, it } from "vitest";
import { buildPlan, cleanBuildInput, placeProgram, suggestProgram, type BuildProgram } from "@/lib/workouts/build-plan";

const programs: BuildProgram[] = [
  { key: "wendler-531", name: "5/3/1", defaultDays: [1, 2, 4, 5], groups: [["SHOULDERS"], ["DEADLIFT"], ["CHEST"], ["LEGS"]], minutes: 45 },
  { key: "wendler-beginners", name: "5/3/1 for Beginners", defaultDays: [1, 3, 5], groups: [["LEGS", "CHEST"], ["DEADLIFT", "SHOULDERS"], ["LEGS", "CHEST"]], minutes: 50 },
  { key: "full-body-3", name: "In-season full body", defaultDays: [1, 3, 5], groups: [["LEGS", "CHEST"], ["DEADLIFT", "SHOULDERS"], ["CHEST"]], minutes: 40 },
  { key: "maintain", name: "Maintain", defaultDays: [2, 5], groups: [["LEGS"], ["CHEST"]], minutes: 40 },
  { key: "get-moving", name: "Just get moving", defaultDays: [1, 3, 5], groups: [["LEGS"], ["BACK"], ["LEGS"]], minutes: 30 },
];
const sat = [0, 0, 1, 0, 0, 0, 3];

describe("buildPlan", () => {
  it("builds a goalie's week with the rest day off and no lifting on hockey days", () => {
    const plan = buildPlan(
      { goals: ["strength", "flexibility", "hockey"], goalie: true, days: [1, 2, 3, 4, 5, 6], minutes: 45, sports: sat },
      programs,
    );
    expect(plan.program?.key).toBe("full-body-3");
    expect(plan.program?.days.some((d) => d === 2 || d === 6)).toBe(false);
    expect(plan.restDays).toEqual([0]);
    expect(plan.parts.map((p) => p.kind)).toEqual(expect.arrayContaining(["splits", "stretch", "core"]));
    expect(plan.parts.find((p) => p.kind === "splits")!.roles[0]).toBe("off");
    expect(plan.leftOut.find((l) => l.kind === "cardio")?.why).toBe("Your hockey covers it");
  });

  it("uses the counts a person changed", () => {
    const plan = buildPlan({ goals: ["strength"], goalie: false, days: [1, 2, 4, 5], minutes: 60, sports: [0, 0, 0, 0, 0, 0, 0], counts: { cardio: 2 } }, programs);
    expect(plan.program?.key).toBe("wendler-531");
    expect(plan.parts.find((p) => p.kind === "cardio")?.roles.filter((r) => r === "on").length).toBeGreaterThan(0);
  });

  it("falls back to Maintain with two days", () => {
    expect(suggestProgram({ goals: ["strength"], goalie: false, days: [2, 5], minutes: 45, sports: [] }, programs)?.key).toBe("maintain");
  });

  it("spreads program days and keeps them off hockey", () => {
    expect(placeProgram([1, 3, 5], [1, 2, 3, 4, 5, 6], sat)).toEqual([1, 3, 5]);
    expect(placeProgram([1, 3, 5], [1, 2, 3, 4, 6], [0, 0, 0, 1, 0, 0, 0])).not.toContain(3);
  });

  it("cleans input", () => {
    const i = cleanBuildInput({ goals: ["strength", "x", "hockey", "muscle", "healthy"], days: [1, 9, 3], minutes: 7 });
    expect(i.goals).toEqual(["strength", "hockey", "muscle"]);
    expect(i.days).toEqual([1, 3]);
    expect(i.minutes).toBe(45);
  });
});

describe("rebuilding (v0.851)", () => {
  it("keeps the running program's own days", () => {
    const plan = buildPlan(
      { goals: ["strength"], goalie: false, days: [1, 2, 4, 5, 6], minutes: 45, sports: [0, 0, 0, 0, 0, 0, 0], program: "wendler-531", programDays: [1, 2, 4, 6] },
      programs,
    );
    expect(plan.program?.days).toEqual([1, 2, 4, 6]);
  });
});
