import { describe, expect, it } from "vitest";
import { trustedSpeed, topTrustedSpeed, type SpeedPoint } from "@/lib/places/speed-check";

const t0 = Date.parse("2026-12-03T01:40:00Z");
// 1 degree of latitude ~ 111 km; 0.0001 deg ~ 11 m.
const pt = (sec: number, latOff: number, speed: number | null, acc = 10): SpeedPoint => ({
  at: new Date(t0 + sec * 1000),
  lat: 33 + latOff,
  lng: -97,
  accuracyM: acc,
  speed,
});

describe("trustedSpeed (v0.835)", () => {
  it("drops a 100 mph reading from a parked phone", () => {
    const pts = [pt(0, 0, 0), pt(30, 0.00001, 0), pt(60, 0, 44.7), pt(90, 0.00001, 0), pt(120, 0, 0)];
    expect(trustedSpeed(pts, 2)).toBeNull();
    expect(topTrustedSpeed(pts)).toBeNull();
  });
  it("drops a bad fix that jumped away, even with neighbours", () => {
    const pts = [pt(0, 0, 0), pt(30, 0.012, 44, 30), pt(60, 0, 0)];
    expect(trustedSpeed(pts, 1)).toBeNull();
  });
  it("keeps a real 70 mph drive", () => {
    // 31.3 m/s: 0.00845 deg per 30 s.
    const pts = [0, 30, 60, 90].map((s, i) => pt(s, i * 0.00845, 31.3));
    expect(Math.round(topTrustedSpeed(pts)! * 2.23694)).toBe(70);
  });
  it("passes slow readings and skips fuzzy fast ones", () => {
    expect(trustedSpeed([pt(0, 0, 5)], 0)).toBe(5);
    expect(trustedSpeed([pt(0, 0, 30, 80)], 0)).toBeNull();
  });
});

import { withoutSpikes } from "@/lib/places/speed-check";
import { planDay, totalsOf, type DayPoint } from "@/lib/places/day";

describe("the Dec 2 blip (v0.835)", () => {
  // A parked phone: a fuzzy fix 130 m off, then back 3 s later reading "100 mph".
  const rows: [string, number, number, number, number | null, string][] = [
    ["2026-12-03T01:30:52Z", 32.95862, -97.15307, 12.9, 0, "still"],
    ["2026-12-03T01:36:20Z", 32.95862, -97.15307, 11.3, null, "still"],
    ["2026-12-03T01:42:48Z", 32.95746, -97.15276, 46.9, 8.5, "driving"],
    ["2026-12-03T01:42:51Z", 32.95862, -97.15307, 8.8, 44.7, "driving"],
    ["2026-12-03T01:46:51Z", 32.95861, -97.15307, 11.5, 0, "still"],
    ["2026-12-03T01:51:53Z", 32.95862, -97.15307, 12.0, null, "still"],
  ];
  const pts = rows.map(([at, lat, lng, acc, sp, act]) => ({ at: new Date(at), lat, lng, accuracyM: acc, speed: sp, activity: act }));
  it("drops the jump, and the 100 mph isn't believed", () => {
    expect(withoutSpikes(pts)).toHaveLength(5);
    expect(trustedSpeed(pts, 3)).toBeNull();
    expect(topTrustedSpeed(pts) ?? 0).toBeLessThan(13.4);
  });
  it("makes no drive and no top speed", () => {
    const plan = planDay(pts as unknown as DayPoint[], new Date("2026-12-03T00:00:00Z"));
    expect(plan.items.some((x) => x.kind === "drive")).toBe(false);
    expect(totalsOf(plan).topMps).toBeNull();
  });
});
