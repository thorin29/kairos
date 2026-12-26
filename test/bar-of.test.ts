import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { barOf } from "@/lib/queries/workout-log";

describe("barOf", () => {
  it("reads the bar from equipment keys", () => {
    expect(barOf("barbell")).toBe("barbell");
    expect(barOf("barbell,boxes")).toBe("barbell");
    expect(barOf(" ez_bar ")).toBe("ez");
    expect(barOf("barbell,ez_bar")).toBe("ez");
  });
  it("is null off a bar", () => {
    expect(barOf("dumbbells")).toBeNull();
    expect(barOf("")).toBeNull();
    expect(barOf(null)).toBeNull();
    expect(barOf(undefined)).toBeNull();
  });
  it("with no equipment, goes by the library and then the name (v0.904.3)", () => {
    expect(barOf(null, "ez bar skull crusher")).toBe("ez");
    expect(barOf("", "EZ-bar curl")).toBe("ez");
    expect(barOf(null, "Bench press")).toBe("barbell");
    expect(barOf(null, "Barbell hip thrust")).toBe("barbell");
    expect(barOf(null, "Dumbbell preacher curl")).toBeNull();
    expect(barOf("dumbbells", "EZ bar curl")).toBeNull();
  });
});
