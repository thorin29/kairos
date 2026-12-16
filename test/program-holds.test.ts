import { describe, expect, it } from "vitest";
import { blockStartAfter, blocksDone, heldWeeks, programByKey, programWeek } from "@/lib/workouts/programs";

// v0.876.7: a program's weeks hold through a pause.
describe("program weeks hold through pauses", () => {
  const p = programByKey("wendler-531")!;
  const start = "2026-11-29";
  const sick = [{ from: "2026-12-06", to: "2026-12-12" }];

  it("the week missed is the week you come back to", () => {
    expect(programWeek(p, start, "2026-12-03", sick)).toBe(1);
    expect(programWeek(p, start, "2026-12-16", sick)).toBe(2);
    expect(programWeek(p, start, "2026-12-16")).toBe(3);
    expect(programWeek(p, start, "2026-12-20", sick)).toBe(3);
  });

  it("the cycle ends a week later", () => {
    expect(blockStartAfter(p, start, 1, sick)).toBe("2026-12-27");
    expect(blockStartAfter(p, start, 1)).toBe("2026-12-20");
    expect(blocksDone(p, start, "2026-12-26", sick)).toBe(0);
    expect(blocksDone(p, start, "2026-12-27", sick)).toBe(1);
  });

  it("counts whole weeks: two days off is just missed days, four is a week", () => {
    expect(heldWeeks([{ from: "2026-12-08", to: "2026-12-09" }], start, "2026-12-16")).toBe(0);
    expect(heldWeeks([{ from: "2026-12-08", to: "2026-12-11" }], start, "2026-12-16")).toBe(1);
    // A pause ahead doesn't move today.
    expect(heldWeeks([{ from: "2026-12-20", to: "2026-12-26" }], start, "2026-12-16")).toBe(0);
  });
});
