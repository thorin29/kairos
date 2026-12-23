import { describe, expect, it } from "vitest";
import { BOOKS, parsePassage } from "@/lib/bible/books";
import { ALL_DAYS, layoutPlan, libraryPlan, libraryPlans } from "@/lib/bible/plan-library";
import { dayOfWeek } from "@/lib/dates";

const total = BOOKS.reduce((n, b) => n + b.chapters, 0);
const chapters = (days: { passage: string }[]) => days.flatMap((d) => parsePassage(d.passage).map((r) => `${r.book}|${r.chapter}`));

describe("plan library (0.887.0)", () => {
  it("every whole-Bible plan reads each chapter exactly once, laid out any way", () => {
    for (const t of libraryPlans().filter((p) => p.kind === "bible")) {
      for (const [days, fit] of [
        [ALL_DAYS, "extend"],
        [[1, 2, 3, 4, 5, 6], "extend"],
        [[1, 2, 3, 4, 5, 6], "stay"],
      ] as const) {
        const got = chapters(layoutPlan(t, "2027-01-01", [...days], fit).days);
        expect(new Set(got).size, `${t.key} ${fit}`).toBe(total);
        expect(got.length, `${t.key} ${fit}`).toBe(total);
      }
    }
  });

  it("extend keeps the daily reading and ends later; stay ends on the same date", () => {
    const t = libraryPlan("straight-through")!;
    const every = layoutPlan(t, "2027-01-01", ALL_DAYS, "extend");
    const ext = layoutPlan(t, "2027-01-01", [1, 2, 3, 4, 5, 6], "extend");
    const stay = layoutPlan(t, "2027-01-01", [1, 2, 3, 4, 5, 6], "stay");
    expect(ext.days.length).toBe(every.days.length);
    expect(ext.endISO > every.endISO).toBe(true);
    expect(stay.endISO <= every.endISO).toBe(true);
    expect(stay.days.every((d) => dayOfWeek(d.iso) !== 0)).toBe(true);
    expect(stay.perDay).toBeGreaterThan(every.perDay);
  });

  it("Daily Genre keeps each weekday's kind of book, whatever the start day", () => {
    const t = libraryPlan("daily-genre")!;
    const sundays = t.byWeekday![0].filter(Boolean);
    for (const start of ["2027-01-03", "2027-01-06"]) {
      const laid = layoutPlan(t, start, ALL_DAYS, "extend");
      expect(laid.days.filter((d) => dayOfWeek(d.iso) === 0).map((d) => d.passage)).toEqual(sundays);
    }
    // Sundays off: Sunday's reading goes to Monday.
    const off = layoutPlan(t, "2027-01-03", [1, 2, 3, 4, 5, 6], "stay");
    expect(off.days[0]).toMatchObject({ iso: "2027-01-04" });
    expect(off.days[0].passage.startsWith(t.byWeekday![0][0])).toBe(true);
  });

  it("Monthly New Testament reads each month's passage every day of that month", () => {
    const t = libraryPlan("monthly-nt")!;
    const laid = layoutPlan(t, "2027-01-15", ALL_DAYS, "stay");
    expect(laid.days.filter((d) => d.passage === "1 John").map((d) => d.iso)).toHaveLength(31);
    expect(laid.days.find((d) => d.iso === "2027-02-15")!.passage).toBe("John 1-7");
    expect(laid.endISO).toBe("2029-11-14");
  });
});
