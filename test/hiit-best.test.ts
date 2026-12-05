import { describe, expect, it } from "vitest";
import { personalBest } from "@/lib/workouts/hiit-best";

type S = { userId: string; version: string | null; v: number | null };
const val = (s: S) => s.v;

describe("personalBest", () => {
  const s: S[] = [
    { userId: "a", version: "RX", v: 300 },
    { userId: "a", version: "RX", v: 280 },
    { userId: "a", version: "SCALED", v: 200 },
    { userId: "b", version: "RX", v: 250 },
  ];
  it("takes the person's own best Rx time, lower is better", () => expect(personalBest(s, "a", val, true)?.v).toBe(280));
  it("takes the most rounds when more is better", () => expect(personalBest(s, "a", val, false)?.v).toBe(300));
  it("falls back to Scaled when never done Rx", () =>
    expect(personalBest([{ userId: "c", version: "SCALED", v: 9 }, { userId: "c", version: "SCALED", v: 0 }], "c", val, false)?.v).toBe(9));
  it("is nothing for someone who hasn't done it", () => expect(personalBest(s, "z", val, true)).toBeUndefined());
});
