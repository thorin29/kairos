import { describe, expect, it } from "vitest";
import { correctBaro, elevProfile, fillHeights, fitBaro } from "@/lib/places/baro-calc";
import { groupHistory } from "@/lib/workouts/history";

const H = 3_600_000;

describe("fitBaro", () => {
  it("finds the offset and the weather's slow drift", () => {
    // Terrain = barometer + 120 m, and the barometer drifts down 4 m an hour.
    const pairs = [0, 1, 2, 3, 4, 5].map((k) => ({ t: k * H, baro: 300 + k * 10 - 4 * k, dem: 420 + k * 10 }));
    const fit = fitBaro(pairs)!;
    expect(fit.a).toBeCloseTo(120, 5);
    expect(fit.b).toBeCloseTo(4, 5);
    expect(fit.rmsM).toBeLessThan(0.01);
    const fixed = correctBaro(
      pairs.map((p) => ({ t: p.t, baro: p.baro })),
      fit,
      0,
    );
    expect(fixed[5]).toBeCloseTo(470, 5);
  });

  it("uses an offset only on a short outing", () => {
    const pairs = [0, 1, 2, 3, 4].map((k) => ({ t: k * 60_000, baro: 100 + k, dem: 150 + k }));
    const fit = fitBaro(pairs)!;
    expect(fit.b).toBe(0);
    expect(fit.a).toBeCloseTo(50, 5);
  });

  it("needs a few points", () => {
    expect(fitBaro([{ t: 0, baro: 1, dem: 2 }])).toBeNull();
  });

  it("shows when the barometer disagrees with the terrain", () => {
    const pairs = [0, 1, 2, 3, 4, 5].map((k) => ({ t: k * 60_000, baro: 100, dem: k % 2 ? 160 : 100 }));
    expect(fitBaro(pairs)!.rmsM).toBeGreaterThan(25);
  });
});

describe("fillHeights", () => {
  it("joins known heights in straight lines", () => {
    expect(fillHeights(5, [0, 4], [10, 30])).toEqual([10, 15, 20, 25, 30]);
    expect(fillHeights(3, [1], [7])).toEqual([7, 7, 7]);
  });
});

describe("elevProfile", () => {
  // Invented coordinates; ~0.0009° latitude ≈ 100 m.
  const pt = (m: number, min: number, alt: number) => ({ lat: 10 + m / 111_195, lng: 20, t: min * 60_000, alt });

  it("adds up a climb and a descent, steepest stretch and climbing pace", () => {
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push(pt(i * 50, i, i <= 10 ? 300 + i * 10 : 400 - (i - 10) * 10));
    const e = elevProfile(pts)!;
    expect(e.gainM).toBe(100);
    expect(e.lossM).toBe(100);
    expect(e.highM).toBe(400);
    expect(e.lowM).toBe(300);
    expect(e.steepestPct).toBe(20);
    expect(e.climbMph).toBe(600);
    expect(e.profile.length).toBeGreaterThan(2);
  });

  it("ignores small wobble", () => {
    const pts = [0, 1, 2, 3, 4, 5].map((i) => pt(i * 50, i, 300 + (i % 2 ? 1 : -1)));
    expect(elevProfile(pts)!.gainM).toBe(0);
  });
});

describe("history entries open their elevation", () => {
  it("marks tracked outings and trip days", () => {
    const out = groupHistory(
      [
        { id: "a", date: "2026-11-20", label: "Hike", result: "4 mi", isRest: false, category: "CARDIO", own: true, elev: true },
        { id: "b", date: "2026-11-19", label: "Backpack", result: "9 mi", isRest: false, category: "CARDIO", elev: true },
        { id: "c", date: "2026-11-18", label: "Legs", result: "", isRest: false, category: "WEIGHTS" },
      ],
      [],
    );
    expect(out.find((d) => d.id === "a")?.elevId).toBe("a");
    expect(out.find((d) => d.id === "b")?.elevId).toBe("b");
    expect(out.find((d) => d.id === "c")?.elevId).toBeNull();
  });
});
