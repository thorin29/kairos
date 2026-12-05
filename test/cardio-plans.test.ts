import { describe, expect, it } from "vitest";
import { cardioPlanLength, cardioPlanProgress, cardioSessionName, sessionsByWeekday } from "@/lib/workouts/cardio-plans";

describe("cardio plans", () => {
  it("has the NHS plan's 27 runs, ending at 30 minutes", () => {
    expect(cardioPlanLength("c25k")).toBe(27);
    expect(cardioSessionName("c25k", 0)).toBe("C25K W1 · 8 × run 1 min, walk 90 s");
    expect(cardioSessionName("c25k", 14)).toBe("C25K W5 · Run 20 min");
    expect(cardioSessionName("c25k", 26)).toBe("C25K W9 · Run 30 min");
    expect(cardioSessionName("c25k", 27)).toBe("C25K done · Run 30 min");
  });

  it("puts 4 × 4 in from week 3 of Aerobic base", () => {
    expect(cardioPlanLength("base")).toBe(24);
    expect(cardioSessionName("base", 6)).toBe("Base W3 · Easy 25 min (you can talk)");
    expect(cardioSessionName("base", 7)).toBe("Base W3 · 3 × 4 min hard, 3 min easy");
    expect(cardioSessionName("base", 10)).toBe("Base W4 · 4 × 4 min hard, 3 min easy");
    expect(cardioPlanProgress("base", 10)).toBe("week 4 of 8");
    expect(cardioPlanProgress("base", 24)).toBe("finished");
  });

  it("gives the next session to the next plan day", () => {
    // Mon, Wed, Fri; today Wednesday, 4 done, not logged today.
    const m = sessionsByWeekday([1, 3, 5], 3, false, 4);
    expect(m.get(3)).toBe(4);
    expect(m.get(5)).toBe(5);
    expect(m.get(1)).toBe(6);
    // Logged today: today keeps the session it was.
    const n = sessionsByWeekday([1, 3, 5], 3, true, 5);
    expect(n.get(3)).toBe(4);
    expect(n.get(5)).toBe(5);
  });
});
