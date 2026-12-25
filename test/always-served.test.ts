import { describe, expect, it } from "vitest";
import fs from "fs";
import { ALWAYS_SERVED, MIN_CLIENT_BUILD, buildTurnedAway } from "@/lib/api/device-auth";

describe("safety routes serve every app build (v0.892)", () => {
  it("never turns away location, SOS or the alarm", () => {
    for (const p of ALWAYS_SERVED) {
      expect(buildTurnedAway(MIN_CLIENT_BUILD - 100, p), p).toBe(false);
      expect(fs.existsSync(`src/app${p}/route.ts`), p).toBe(true);
    }
  });
  it("still turns old builds away elsewhere", () => {
    expect(buildTurnedAway(MIN_CLIENT_BUILD - 1, "/api/v1/workouts/sets")).toBe(true);
    expect(buildTurnedAway(MIN_CLIENT_BUILD, "/api/v1/workouts/sets")).toBe(false);
    expect(buildTurnedAway(NaN, "/api/v1/workouts/sets")).toBe(false);
  });
});

describe("the minimum app version shown (v0.896)", () => {
  it("matches the minimum build (app 0.647.0 is build 768)", async () => {
    const { MIN_CLIENT_VERSION } = await import("@/lib/api/device-auth");
    expect(MIN_CLIENT_BUILD).toBe(768);
    expect(MIN_CLIENT_VERSION).toBe("0.647.0");
  });
});
