import { describe, expect, it } from "vitest";
import { parseScheme, programByKey, schemeKey, schemeLabel, supplementalScheme, targetsFor, withSeventh } from "@/lib/workouts/programs";

describe("BBB's 5 × 10 with another lift (0.915.0)", () => {
  const bbb = programByKey("wendler-bbb")!;
  const supp = supplementalScheme(bbb)!;

  it("is BBB's only, 5 × 10 at 50%, and round-trips", () => {
    expect(schemeKey(supp)).toBe("supp:5x10@50");
    expect(parseScheme("supp:5x10@50")).toEqual(supp);
    expect(schemeLabel(supp)).toContain("variation");
    expect(supplementalScheme(programByKey("wendler-beginners")!)).toBeNull();
  });

  it("works off its own training max", () => {
    const sets = targetsFor({ program: bbb, week: 1, scheme: supp, unit: "lb", trainingMax: 215, last: [] });
    expect(sets).toHaveLength(5);
    expect(sets.every((s) => s.weight === 110 && s.reps === 10 && s.supplemental)).toBe(true);
  });

  it("leaves the main lift's own 5 × 10 out", () => {
    const wave = parseScheme("wave")!;
    const all = targetsFor({ program: bbb, week: 1, scheme: wave, unit: "lb", trainingMax: 255, last: [], main: true });
    const without = targetsFor({ program: bbb, week: 1, scheme: wave, unit: "lb", trainingMax: 255, last: [], main: true, noSupplemental: true });
    expect(all.filter((s) => s.supplemental)).toHaveLength(5);
    expect(without.filter((s) => s.supplemental)).toHaveLength(0);
    expect(without.length).toBe(all.length - 5);
  });

  it("sits out the 7th week, as the main lift's own does", () => {
    const deload = withSeventh(bbb, "deload");
    expect(targetsFor({ program: deload, week: 4, scheme: supp, unit: "lb", trainingMax: 215, last: [] })).toEqual([]);
    expect(targetsFor({ program: deload, week: 2, scheme: supp, unit: "lb", trainingMax: 215, last: [] })).toHaveLength(5);
  });
});
