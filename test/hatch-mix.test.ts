import { describe, expect, it } from "vitest";
import { COMPANIONS, pickHatch } from "@/lib/companions";

/** v0.860: hatches stay a mix instead of using up the commons first. */
describe("hatch mix", () => {
  it("after 20 hatches, commons are under half on average", () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let commons = 0;
    const runs = 300;
    for (let r = 0; r < runs; r++) {
      const owned: string[] = [];
      let inRow = 0;
      for (let i = 0; i < 20; i++) {
        const id = pickHatch(owned, 0.3, inRow, rand)!;
        owned.push(id);
        inRow = COMPANIONS[id].rarity === "common" ? inRow + 1 : 0;
      }
      commons += owned.filter((id) => COMPANIONS[id].rarity === "common").length;
    }
    expect(commons / runs).toBeLessThan(10);
  });
  it("never repeats and ends when everything is hatched", () => {
    const owned: string[] = [];
    for (;;) {
      const id = pickHatch(owned, 0.5);
      if (!id) break;
      expect(owned).not.toContain(id);
      owned.push(id);
    }
    expect(owned.length).toBe(Object.keys(COMPANIONS).length);
  });
});
