import { describe, expect, it, vi } from "vitest";

/**
 * A plan made in the evening counts for that day (0.915.1). The day's end was
 * midnight UTC, 6 pm the day before in Central time, so a program changed at
 * 7:54 pm read as made tomorrow: today's plan and Workout task disappeared.
 */
describe("dayEndsAt (0.915.1)", () => {
  it("is the household's next midnight, not UTC's", async () => {
    vi.resetModules();
    vi.stubEnv("HOUSEHOLD_TZ", "America/Chicago");
    const { dayEndsAt, todayISO } = await import("@/lib/dates");
    expect(dayEndsAt("2026-12-28").toISOString()).toBe("2026-12-29T06:00:00.000Z");
    // 7:54 pm Central on the 28th is the 29th in UTC, and still the 28th here.
    const madeAt = new Date("2026-12-29T01:54:00Z");
    expect(madeAt < dayEndsAt("2026-12-28")).toBe(true);
    expect(todayISO(madeAt)).toBe("2026-12-28");
    // Summer time too.
    expect(dayEndsAt("2026-07-04").toISOString()).toBe("2026-07-05T05:00:00.000Z");
    vi.unstubAllEnvs();
  });
});
