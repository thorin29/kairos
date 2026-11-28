import { describe, expect, it } from "vitest";
import { addPaced, pacedReadings, passageSize, planWeekdays, type PlanDay } from "@/lib/bible/plan-edit";

// A weekday plan: Mon Nov 30 – Fri Dec 18 2026, one chapter of Mark a day.
const plan: PlanDay[] = [];
{
  let ch = 1;
  for (let d = Date.UTC(2026, 10, 30); d <= Date.UTC(2026, 11, 18); d += 86_400_000) {
    const wd = new Date(d).getUTCDay();
    if (wd === 0 || wd === 6) continue;
    plan.push({ iso: new Date(d).toISOString().slice(0, 10), passage: `Mark ${ch++}` });
  }
}

describe("readings at a pace (v0.816)", () => {
  it("knows the plan's weekdays and a pick's size", () => {
    expect(planWeekdays(plan)).toEqual([1, 2, 3, 4, 5]);
    expect(passageSize(["Ruth", "Jonah 1-2"])).toEqual({ chapters: 6, verses: 85 + 27 });
  });

  it("does 2 a day, 1 on Sunday, none on Saturday", () => {
    const { dated } = pacedReadings({
      passages: ["Ruth"],
      startISO: "2026-11-28", // a Saturday
      pace: { kind: "weekly", perWeekday: { 0: 1, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 0 } },
      byVerses: false,
    });
    expect(dated.map((d) => [d.iso, d.passage])).toEqual([
      ["2026-11-29", "Ruth 1"],
      ["2026-11-30", "Ruth 2-3"],
      ["2026-12-01", "Ruth 4"],
    ]);
  });

  it("evens a finish date out by verses without splitting chapters", () => {
    const { dated } = pacedReadings({
      passages: ["Psalm 117-119"],
      startISO: "2026-11-30",
      pace: { kind: "finish", endISO: "2026-12-01", weekdays: [1, 2, 3, 4, 5] },
      byVerses: true,
    });
    // Psalm 117 (2) and 118 (29) together, Psalm 119 (176) whole on its own.
    expect(dated.map((d) => d.passage)).toEqual(["Psalms 117-118", "Psalm 119"]);
  });

  it("adds alongside on the same days", () => {
    const res = addPaced(plan, {
      passages: ["Jonah 1-2"],
      startISO: "2026-11-30",
      pace: { kind: "weekly", perWeekday: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } },
      byVerses: false,
      mode: "add",
    });
    const mon = res.days.find((d) => d.iso === "2026-11-30");
    expect(mon?.passage).toBe("Mark 1");
    expect(mon?.extra).toBe("Jonah 1");
    expect(res.endISO).toBe("2026-12-18");
  });

  it("inserts and the plan waits, on its own weekdays", () => {
    const res = addPaced(plan, {
      passages: ["Ruth"],
      startISO: "2026-11-30",
      pace: { kind: "weekly", perWeekday: { 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 } },
      byVerses: false,
      mode: "push",
    });
    const order = res.days.filter((d) => d.iso >= "2026-11-30").slice(0, 3).map((d) => [d.iso, d.passage]);
    expect(order).toEqual([
      ["2026-11-30", "Ruth 1-2"],
      ["2026-12-01", "Ruth 3-4"],
      ["2026-12-02", "Mark 1"],
    ]);
    // Fifteen Mark days, still weekdays only, now ending two reading days later.
    expect(res.endISO).toBe("2026-12-22");
  });
});
