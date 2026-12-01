import { describe, expect, it } from "vitest";
import { dayStart, dayEnd } from "@/lib/places/day-bounds";

describe("day bounds", () => {
  it("finds local midnight", () => {
    expect(dayStart("2026-11-22", "America/Chicago").toISOString()).toBe("2026-11-22T06:00:00.000Z");
    expect(dayStart("2026-07-04", "America/Chicago").toISOString()).toBe("2026-07-04T05:00:00.000Z");
    expect(dayStart("2026-11-22", "UTC").toISOString()).toBe("2026-11-22T00:00:00.000Z");
  });
  it("handles DST days (23 and 25 hours)", () => {
    const spring = dayEnd("2026-03-08", "America/Chicago").getTime() - dayStart("2026-03-08", "America/Chicago").getTime();
    const fall = dayEnd("2026-11-01", "America/Chicago").getTime() - dayStart("2026-11-01", "America/Chicago").getTime();
    expect(spring / 3_600_000).toBe(23);
    expect(fall / 3_600_000).toBe(25);
  });
});
