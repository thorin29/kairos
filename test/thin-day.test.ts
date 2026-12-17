import { describe, expect, it } from "vitest";
import { KEEP_RECENT_MS, thinDay } from "@/lib/places/thin-day";

const pts = (n: number, everyMs: number, from = 0) =>
  Array.from({ length: n }, (_, i) => ({ at: new Date(from + i * everyMs), i }));

describe("thinDay", () => {
  it("leaves a day under the limit alone", () => {
    const p = pts(100, 5_000);
    expect(thinDay(p, 6_000)).toBe(p);
  });

  it("keeps the end of a long day and fits the limit", () => {
    const p = pts(17_000, 5_000); // ~23.6 h of 5 s fixes
    const out = thinDay(p, 6_000);
    expect(out.length).toBeLessThanOrEqual(6_000);
    expect(out[0]).toBe(p[0]);
    expect(out.at(-1)).toBe(p.at(-1));
    // The last two hours are whole.
    const cut = p.at(-1)!.at.getTime() - KEEP_RECENT_MS;
    const recentIn = p.filter((x) => x.at.getTime() >= cut);
    expect(out.slice(-recentIn.length)).toEqual(recentIn);
    // Oldest first still.
    for (let i = 1; i < out.length; i++) expect(out[i].at.getTime()).toBeGreaterThan(out[i - 1].at.getTime());
  });
});
