import { describe, expect, it } from "vitest";
import { isoWeekday, addDays, daysBetween } from "@/lib/dates";
import { epley } from "@/lib/workouts/strength";
import { holdsOf } from "@/lib/workouts/plan-holds";

describe("shared helpers (0.885.0)", () => {
  it("isoWeekday is Monday 1 to Sunday 7", () => {
    expect(isoWeekday("2026-12-21")).toBe(1);
    expect(isoWeekday("2026-12-27")).toBe(7);
  });
  it("addDays and daysBetween agree across months", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
  });
  it("epley caps reps when asked", () => {
    expect(epley(100, 30)).toBe(200);
    expect(epley(100, 30, 12)).toBe(140);
  });
  it("holdsOf names the other entries on a day", () => {
    const rows = [
      { dayOfWeek: 2, name: "Upper · A", isRest: false, k: "lift" },
      { dayOfWeek: 2, name: "Stretch", isRest: false, k: "stretch" },
    ];
    expect(holdsOf(rows, 2, (r) => r.k !== "stretch")).toBe("Upper");
    expect(holdsOf(rows, 3, () => true)).toBe("Nothing planned");
  });
});
