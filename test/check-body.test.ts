import { describe, expect, it } from "vitest";
import { checkBody } from "@/lib/tasks/check-body";

describe("checkBody (0.919.1)", () => {
  it("reads a missing replace as 12, as the app leaves its default out", () => {
    expect(checkBody({ checks: [6, 9], lastReplaced: "2026-10-14" })).toEqual({ checks: [6, 9], replace: 12, lastReplaced: "2026-10-14" });
  });
  it("isn't a check without the object", () => {
    expect(checkBody(undefined)).toBeNull();
    expect(checkBody(null)).toBeNull();
  });
});
