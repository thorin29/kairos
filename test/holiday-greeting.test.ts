import { describe, expect, it } from "vitest";
import { HOLIDAY_GREETINGS, greetingText } from "@/lib/holiday-greeting";

describe("holiday greetings (v0.897)", () => {
  it("fills the name, or keeps the usual greeting", () => {
    const g = { key: "christmas", label: "Christmas Day", text: HOLIDAY_GREETINGS.christmas.text, icon: null, image: null };
    expect(greetingText(g, "Alex", "Morning")).toBe("Merry Christmas, Alex!");
    expect(greetingText({ ...g, text: null }, "Alex", "Morning")).toBe("Morning, Alex");
    expect(greetingText(null, "Alex", "Evening")).toBe("Evening, Alex");
  });
  it("Veterans Day has no thank-you line; Good Friday keeps the usual greeting", () => {
    expect(HOLIDAY_GREETINGS.veterans.text).toBe("Happy Veterans Day, {name}");
    expect(HOLIDAY_GREETINGS.good_friday).toBeUndefined();
  });
  it("no drawn icons (v0.897.1)", () => {
    for (const g of Object.values(HOLIDAY_GREETINGS)) expect(Object.keys(g)).toEqual(["text"]);
  });
});
