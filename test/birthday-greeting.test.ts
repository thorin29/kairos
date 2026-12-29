import { describe, expect, it } from "vitest";
import { birthdayGreeting, greetingText, isBirthdayOn } from "@/lib/holiday-greeting";

describe("birthday greeting (0.916.0)", () => {
  it("is on the birthday's month and day, Feb 29 on Feb 28 in other years", () => {
    expect(isBirthdayOn("2014-12-29", "2026-12-29")).toBe(true);
    expect(isBirthdayOn("2014-12-29", "2026-12-28")).toBe(false);
    expect(isBirthdayOn(null, "2026-12-29")).toBe(false);
    expect(isBirthdayOn("2012-02-29", "2027-02-28")).toBe(true);
    expect(isBirthdayOn("2012-02-29", "2028-02-28")).toBe(false);
    expect(isBirthdayOn("2012-02-29", "2028-02-29")).toBe(true);
  });
  it("says the birthday, then any holiday without the name", () => {
    expect(greetingText(birthdayGreeting(null), "Alex", "Morning")).toBe("Happy birthday, Alex!");
    const xmas = { key: "christmas", label: "Christmas", text: "Merry Christmas, {name}!", icon: null, image: null };
    expect(greetingText(birthdayGreeting(xmas), "Alex", "Morning")).toBe("Happy birthday, Alex! Merry Christmas!");
    const flag = { key: "flag_day", label: "Flag Day", text: "Happy Flag Day, {name}", icon: null, image: null };
    expect(greetingText(birthdayGreeting(flag), "Sam", "Evening")).toBe("Happy birthday, Sam! Happy Flag Day.");
  });
});
