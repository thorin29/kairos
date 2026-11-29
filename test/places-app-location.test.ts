import { describe, expect, it } from "vitest";
import { zoneFor, type FenceZone } from "@/lib/places/zone-fence";
import { parseAppPoints } from "@/lib/places/app-points";
import { activityOf, planDay, preferPhone, type DayPoint } from "@/lib/places/day";

// Invented coordinates. ~0.0009° latitude ≈ 100 m.
const north = (m: number) => 10 + m / 111_195;
const home: FenceZone = { name: "Home", lat: 10, lng: 20, radiusM: 50, wifi: "Example-WiFi" };
const park: FenceZone = { name: "Park", lat: north(400), lng: 20, radiusM: 200, wifi: null };
const zones = [home, park];

describe("zoneFor", () => {
  it("puts a sharp fix inside a circle in that zone", () => {
    expect(zoneFor({ lat: north(30), lng: 20, accuracyM: 8 }, zones, null)).toBe("Home");
    expect(zoneFor({ lat: north(120), lng: 20, accuracyM: 8 }, zones, null)).toBeNull();
  });
  it("holds a zone through edge wobble, then leaves", () => {
    expect(zoneFor({ lat: north(80), lng: 20, accuracyM: 8 }, zones, "Home")).toBe("Home");
    expect(zoneFor({ lat: north(80), lng: 20, accuracyM: 8 }, zones, null)).toBeNull();
    expect(zoneFor({ lat: north(150), lng: 20, accuracyM: 8 }, zones, "Home")).toBeNull();
  });
  it("counts the zone's Wi-Fi as being there", () => {
    expect(zoneFor({ lat: north(300), lng: 20, accuracyM: 60 }, zones, null, "Example-WiFi")).toBe("Home");
    expect(zoneFor({ lat: north(300), lng: 20, accuracyM: 8 }, zones, null, "Other")).toBe("Park");
  });
  it("won't enter on a fuzzy fix", () => {
    expect(zoneFor({ lat: north(10), lng: 20, accuracyM: 400 }, zones, null)).toBeNull();
  });
  it("picks the smallest circle when two overlap", () => {
    const yard: FenceZone = { name: "Yard", lat: north(400), lng: 20, radiusM: 40, wifi: null };
    expect(zoneFor({ lat: north(410), lng: 20, accuracyM: 5 }, [park, yard], null)).toBe("Yard");
  });
});

describe("parseAppPoints", () => {
  const now = Date.UTC(2026, 10, 29, 18, 0);
  it("keeps good points oldest first and drops bad ones", () => {
    const out = parseAppPoints(
      {
        points: [
          { t: now - 1000, lat: 10, lng: 20, acc: 5, speed: 1.4, steps: 22, act: "walking", wifi: " Example-WiFi ", bat: 80 },
          { t: now - 5000, lat: 10, lng: 20, act: "flying" },
          { t: now, lat: 0, lng: 0 },
          { t: now + 60 * 60_000, lat: 10, lng: 20 },
          { lat: 10, lng: 20 },
        ],
      },
      now,
    );
    expect(out).toHaveLength(2);
    expect(out[0].at.getTime()).toBe(now - 5000);
    expect(out[0].activity).toBeNull();
    expect(out[1]).toMatchObject({ steps: 22, activity: "walking", wifi: "Example-WiFi", battery: 80 });
  });
  it("returns nothing for a bad body", () => {
    expect(parseAppPoints(null, now)).toEqual([]);
    expect(parseAppPoints({ points: "x" }, now)).toEqual([]);
  });
});

const BASE = Date.UTC(2026, 10, 23, 6, 0);
const at = (min: number) => new Date(BASE + min * 60_000);
const pt = (m: number, min: number, activity: string | null, speed: number | null = null, acc = 8, source = "app"): DayPoint => ({
  at: at(min),
  lat: north(m),
  lng: 20,
  accuracyM: acc,
  speed,
  source,
  activity,
});

describe("activity from the app", () => {
  it("reads a trip as on foot or in a vehicle by its labels", () => {
    expect(activityOf([pt(0, 0, "walking"), pt(10, 1, "walking"), pt(20, 2, "running"), pt(30, 3, "still")])).toBe("foot");
    expect(activityOf([pt(0, 0, "driving"), pt(10, 1, "driving"), pt(20, 2, "riding")])).toBe("vehicle");
    expect(activityOf([pt(0, 0, "riding"), pt(10, 1, "riding"), pt(20, 2, "riding")])).toBeNull();
    expect(activityOf([pt(0, 0, "driving"), pt(10, 1, null)])).toBeNull();
  });

  it("calls a quick jog a walk, not a drive", () => {
    // 3.8 m/s average would be a drive by speed alone.
    const pts = [pt(0, 0, "still"), pt(0, 6, "still")];
    for (let k = 1; k <= 10; k++) pts.push(pt(k * 230, 6 + k, "running", 3.8));
    pts.push(pt(2300, 17, "still"), pt(2300, 25, "still"));
    const legs = planDay(pts, at(0)).items.filter((i) => i.kind !== "stop");
    expect(legs).toHaveLength(1);
    expect(legs[0].kind).toBe("move");
  });

  it("calls slow traffic with no steps a drive", () => {
    const pts = [pt(0, 0, "still"), pt(0, 6, "still")];
    for (let k = 1; k <= 10; k++) pts.push(pt(k * 120, 6 + k, "driving", 2));
    pts.push(pt(1200, 17, "still"), pt(1200, 25, "still"));
    const legs = planDay(pts, at(0)).items.filter((i) => i.kind !== "stop");
    expect(legs[0].kind).toBe("drive");
  });

  it("prefers the app's points over Home Assistant's", () => {
    const out = preferPhone([pt(0, 0, null, null, 8, ""), pt(0, 1, "still"), pt(0, 30, null, null, 8, "")]);
    expect(out.map((p) => p.source)).toEqual(["app", ""]);
  });
});
