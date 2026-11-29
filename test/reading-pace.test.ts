import { describe, expect, it } from "vitest";
import { bookPace, type PaceGoal } from "@/lib/reading-pace";

// Page 100 → 200 by Nov 30 (set Nov 1), then 200 → 300 by Dec 31.
const goals: PaceGoal[] = [
  { startPage: 100, target: 200, dueDate: "2026-11-30", createdAt: "2026-11-01T15:00:00Z" },
  { startPage: 200, target: 300, dueDate: "2026-12-31", createdAt: "2026-11-01T15:00:00Z" },
];

describe("bookPace (v0.817)", () => {
  it("counts the catch-up into pages a day after a missed goal", () => {
    const p = bookPace(132, goals, "2026-12-01")!;
    expect(p.left).toBe(168);
    expect(p.daysLeft).toBe(31);
    expect(p.perDay).toBe(6);
    expect(p.behind).toBe(68);
    expect(p.missedDue).toBe("2026-11-30");
    expect(p.barPct).toBe(44);
    expect(p.onPace).toBe(200);
  });

  it("is ahead when past where steady reading would be", () => {
    const p = bookPace(272, goals, "2026-12-08")!;
    expect(p.missedDue).toBeNull();
    expect(p.behind).toBe(0);
    expect(p.ahead).toBe(46);
    expect(p.perDay).toBe(2);
    expect(p.barPct).toBe(91);
  });

  it("isn't behind while the goal is still to come, only asks more a day (v0.818.1)", () => {
    const p = bookPace(110, goals, "2026-11-20")!;
    expect(p.target).toBe(200);
    expect(p.missedDue).toBeNull();
    expect(p.behind).toBe(0);
    expect(p.perDay).toBe(Math.ceil(90 / 11));
  });

  it("asks for the rest today once the last goal's date has gone", () => {
    const p = bookPace(250, goals, "2027-01-05")!;
    expect(p.daysLeft).toBe(1);
    expect(p.perDay).toBe(50);
    expect(p.behind).toBe(50);
  });
});
