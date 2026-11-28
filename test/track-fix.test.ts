import { describe, expect, it } from "vitest";
import { trackFix, type FixPoint, type FixStop } from "@/lib/places/track-fix";

const T0 = Date.UTC(2026, 10, 28, 17, 0); // 11:00 Central
const at = (min: number) => new Date(T0 + min * 60_000);
const iso = (min: number) => at(min).toISOString();
// Metres north of home, as latitude.
const north = (m: number) => 33 + m / 111_195;

describe("trackFix (v0.818)", () => {
  // Left home at 11:21, pressed Start at 11:24 about 250 m up the road.
  const home: FixStop = { start: iso(-600), end: iso(21), lat: 33, lng: -97 };
  const ha: FixPoint[] = [22, 23].map((m, i) => ({ at: at(m), lat: north(90 * (i + 1)), lng: -97 }));
  const path: [number, number, number][] = [24, 40, 60].map((m, i) => [north(250 + i * 500), -97, at(m).getTime()]);

  it("offers the minutes before Start", () => {
    const f = trackFix({ startAt: at(24), endAt: at(60), path }, [home], ha);
    expect(f.start?.fromISO).toBe(iso(21));
    expect(f.start?.addMin).toBe(3);
    expect(f.start?.addM).toBeGreaterThan(200);
    expect(f.start?.path).toHaveLength(3);
    expect(f.end).toBeNull();
  });

  it("doesn't when Start was pressed at the door", () => {
    const f = trackFix({ startAt: at(21.5), endAt: at(60), path }, [home], ha);
    expect(f.start).toBeNull();
  });

  it("offers to end where the walk got home", () => {
    // Back home at 12:20, Stop pressed at 12:26.
    const back: FixStop = { start: iso(80), end: iso(200), lat: 33, lng: -97 };
    const walk: [number, number, number][] = [
      [north(800), -97, at(30).getTime()],
      [north(400), -97, at(60).getTime()],
      [north(20), -97, at(80).getTime()],
      [north(30), -97, at(84).getTime()],
      [north(10), -97, at(86).getTime()],
    ];
    const f = trackFix({ startAt: at(30), endAt: at(86), path: walk }, [back], []);
    expect(f.end?.toISO).toBe(iso(80));
    expect(f.end?.cutMin).toBe(6);
  });

  it("ignores stops someone added", () => {
    const f = trackFix({ startAt: at(24), endAt: at(60), path }, [{ ...home, editId: "e1" }], ha);
    expect(f.start).toBeNull();
  });
});
