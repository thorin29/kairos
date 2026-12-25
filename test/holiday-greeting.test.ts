import { describe, expect, it } from "vitest";
import { HOLIDAY_GREETINGS, HOLIDAY_ICONS, greetingText } from "@/lib/holiday-greeting";

describe("holiday greetings (v0.897)", () => {
  it("every greeting's icon is drawn", () => {
    for (const [k, g] of Object.entries(HOLIDAY_GREETINGS)) if (g.icon) expect(HOLIDAY_ICONS[g.icon], k).toBeTruthy();
  });
  it("fills the name, or keeps the usual greeting", () => {
    const g = { key: "christmas", label: "Christmas Day", text: HOLIDAY_GREETINGS.christmas.text!, icon: null, image: null };
    expect(greetingText(g, "Alex", "Morning")).toBe("Merry Christmas, Alex!");
    expect(greetingText({ ...g, text: null }, "Alex", "Morning")).toBe("Morning, Alex");
    expect(greetingText(null, "Alex", "Evening")).toBe("Evening, Alex");
  });
  it("Veterans Day has no thank-you line; Good Friday keeps the usual greeting", () => {
    expect(HOLIDAY_GREETINGS.veterans.text).toBe("Happy Veterans Day, {name}");
    expect(HOLIDAY_GREETINGS.good_friday).toEqual({ icon: "cross" });
    expect(HOLIDAY_GREETINGS.day_after_thanksgiving.icon).toBeUndefined();
    expect(HOLIDAY_GREETINGS.thanksgiving.icon).toBe("turkey");
  });
});
