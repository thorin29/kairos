import { describe, expect, it } from "vitest";
import { aiPackText } from "@/lib/workouts/ai-pack";
import { extractFileJson, readWorkoutsFile } from "@/lib/workouts/plan-file";

const facts = {
  request: "Get stronger, 4 days, keep Sunday off.",
  week: ["Mon: Press day (Press, Chin-up)"],
  parts: ["Core: Wed"],
  restDays: ["Sun"],
  sport: "Hockey on Sat",
  equipment: ["Barbell and plates", "Dumbbells (5, 10, 20 lb)"],
  movements: [{ category: "Strength", group: "Legs", names: ["Back squat", "Lunge"] }],
  lifts: ["Back squat: 225 lb × 5 (Nov 30)"],
};

describe("export for AI", () => {
  it("writes the request, the facts and a format example Kairos can read back", () => {
    const text = aiPackText(facts, "2026-12-05");
    for (const bit of ["Get stronger, 4 days", "Hockey on Sat", "Back squat, Lunge", "225 lb × 5", '"kind": "kairos-workouts"'])
      expect(text).toContain(bit);
    const example = extractFileJson(text);
    expect(example).not.toBeNull();
    const r = readWorkoutsFile(example);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.file.parts).toEqual([
        { kind: "core", days: [2, 5] },
        { kind: "cardio", days: [2, 4, 6], plan: "base" },
      ]);
      expect(r.file.notes).toContain("Full-body strength");
    }
  });

  it("reads a whole AI reply with prose around the JSON", () => {
    const reply = `Here's your plan! It's based on 5/3/1.\n\n\`\`\`json\n{"kind":"kairos-workouts","format":1,"plan":[{"day":1,"name":"Squat day","category":"WEIGHTS","muscleGroup":"LEGS","movements":[{"name":"Back squat","category":"WEIGHTS","muscleGroup":"LEGS","scheme":"same:3x5"}]}],"parts":[{"kind":"splits","days":[1,2,3]},{"kind":"bogus","days":[1]}],"notes":"Squats first."}\n\`\`\`\nLet me know!`;
    const r = readWorkoutsFile(reply);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.file.plan[0].movements[0].scheme).toBe("same:3x5");
      expect(r.file.parts).toEqual([{ kind: "splits", days: [1, 2, 3] }]);
    }
  });

  it("finds a bare JSON object without a code block", () => {
    const s = 'Sure: {"kind":"kairos-workouts","format":1,"plan":[{"day":0,"name":"Rest","rest":true}]} done';
    expect(extractFileJson(s)).toContain('"day":0');
    expect(readWorkoutsFile("no json here").ok).toBe(false);
  });
});
