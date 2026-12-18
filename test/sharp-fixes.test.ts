import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/places/usage", () => ({ bump: vi.fn(), canCall: vi.fn() }));

import { sharpFixes } from "@/lib/places/roads";

const pt = (acc: number | null, i: number) => ({ at: new Date(i * 5000), lat: 10 + i / 10000, lng: 20, accuracyM: acc, speed: null });

describe("sharpFixes (0.879.5)", () => {
  it("leaves fuzzy middle fixes out of the road question, keeping the ends", () => {
    const pts = [pt(40, 0), pt(8, 1), pt(46, 2), pt(30, 3), pt(5, 4), pt(50, 5)];
    expect(sharpFixes(pts).map((p) => p.accuracyM)).toEqual([40, 8, 5, 50]);
  });
  it("keeps everything when nothing in the middle is sharp", () => {
    const pts = [pt(40, 0), pt(46, 1), pt(50, 2)];
    expect(sharpFixes(pts)).toHaveLength(3);
  });
});
