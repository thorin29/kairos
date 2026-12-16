import { describe, expect, it } from "vitest";
import { loadableAtOrUnder, maxLoad, ownedPlates, platesFromOwned } from "@/lib/workouts/plates";

const stock = [
  { kind: "bumper" as const, weight: 45, pairs: 2 },
  { kind: "bumper" as const, weight: 25, pairs: 1 },
  { kind: "change" as const, weight: 10, pairs: 1 },
  { kind: "change" as const, weight: 5, pairs: 2 },
  { kind: "change" as const, weight: 2.5, pairs: 1 },
  { kind: "fractional" as const, weight: 1, pairs: 1 },
];

describe("plates on hand (v0.867)", () => {
  it("leaves fractional plates out unless asked", () => {
    expect(ownedPlates(stock)!.map((o) => o.id)).not.toContain("f1");
    expect(ownedPlates(stock, true)!.map((o) => o.id)).toContain("f1");
  });
  it("loads only what's owned, in pairs", () => {
    const owned = ownedPlates(stock)!;
    expect(platesFromOwned(225, 45, owned)).toEqual(["b45", "b45"]);
    // 70 a side with one pair of 25s and one of 10s: 45 + 25.
    expect(platesFromOwned(185, 45, owned)).toEqual(["b45", "b25"]);
    // 155: 45 + 10 a side (no second 25s needed).
    expect(platesFromOwned(155, 45, owned)).toEqual(["b45", "s10"]);
  });
  it("the heaviest load, and the nearest under a target", () => {
    const owned = ownedPlates(stock)!;
    expect(maxLoad(45, owned)).toBe(45 + 2 * (90 + 25 + 10 + 10 + 2.5));
    expect(loadableAtOrUnder(400, 45, owned)).toBe(320);
    expect(loadableAtOrUnder(137, 45, owned)).toBe(135);
  });
  it("nothing entered: anything goes", () => {
    expect(ownedPlates([])).toBeNull();
    expect(loadableAtOrUnder(137, 45, null)).toBe(137);
  });

  it("loads the heaviest plates first, so a 45 put on stays on (v0.876.6)", () => {
    const own = [
      { id: "b45", pairs: 1 },
      { id: "b35", pairs: 1 },
      { id: "b25", pairs: 1 },
      { id: "s10", pairs: 1 },
      { id: "s5", pairs: 1 },
      { id: "s2_5", pairs: 1 },
    ];
    expect(platesFromOwned(130, 45, own)).toEqual(["b35", "s5", "s2_5"]);
    expect(platesFromOwned(150, 45, own)).toEqual(["b45", "s5", "s2_5"]);
    // Not 35 + 25, though that's fewer plates.
    expect(platesFromOwned(165, 45, own)).toEqual(["b45", "s10", "s5"]);
  });
});
