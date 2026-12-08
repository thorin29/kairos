import { describe, expect, it } from "vitest";
import { groupsOf, namesPhrase, posAt, rodeTogether, type TogetherPt } from "@/lib/places/together";

const T0 = Date.parse("2026-01-01T12:00:00Z");
/** Heading north at ~20 m/s from a start latitude, a report every `every` s. */
function drive(every: number, n: number, offsetS = 0, latShift = 0): TogetherPt[] {
  return Array.from({ length: n }, (_, i) => {
    const s = offsetS + i * every;
    return { at: new Date(T0 + s * 1000), lat: 40 + latShift + (s * 20) / 111_000, lng: -90, speed: 20, accuracyM: 10 };
  });
}

describe("riding together", () => {
  it("matches two phones in one car reporting at different times", () => {
    expect(rodeTogether(drive(10, 30), drive(45, 7, 7))).toBe(true);
  });
  it("a sparse phone still matches a busy one", () => {
    expect(rodeTogether(drive(90, 4, 5), drive(5, 70))).toBe(true);
  });
  it("two cars a mile apart are not together", () => {
    expect(rodeTogether(drive(10, 30), drive(10, 30, 0, 0.015))).toBe(false);
  });
  it("parked side by side is not riding together", () => {
    const parked = (n: number) => drive(10, n).map((p) => ({ ...p, lat: 40, speed: 0 }));
    expect(rodeTogether(parked(20), parked(20))).toBe(false);
  });
  it("posAt interpolates and refuses long gaps", () => {
    const b = drive(60, 3);
    expect(posAt(b, T0 + 30_000)?.lat).toBeCloseTo(40 + 600 / 111_000, 6);
    expect(posAt(drive(600, 2), T0 + 300_000)).toBeNull();
  });
  it("groups and names", () => {
    expect(groupsOf(["a", "b", "c", "d"], (x, y) => (x === "a" && y === "c") || (x === "c" && y === "d"))).toEqual([["a", "c", "d"]]);
    expect(namesPhrase(["Alex", "Sam", "Riley"])).toBe("Alex, Sam and Riley");
  });
});
