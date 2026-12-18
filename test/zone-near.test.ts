import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { zoneNear } from "@/lib/places/zones";

const at = (dLatM: number) => ({ lat: 10 + dLatM / 111_000, lng: 20 });

describe("zoneNear (0.879.3)", () => {
  it("uses a placed zone's own size", () => {
    const centers = new Map([["Home", { ...at(0), radiusM: 90 }]]);
    expect(zoneNear(centers, at(80))).toBe("Home");
    expect(zoneNear(centers, at(100))).toBeNull();
  });
  it("keeps 50 m for a zone learned from points", () => {
    const centers = new Map([["Work", at(0)]]);
    expect(zoneNear(centers, at(45))).toBe("Work");
    expect(zoneNear(centers, at(60))).toBeNull();
  });
});
