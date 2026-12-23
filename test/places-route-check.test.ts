import { describe, expect, it } from "vitest";
import { decodePolyline, distanceToPath, drivePieces, routeLooksRight } from "@/lib/places/route-check";

// A straight road heading north from an arbitrary origin; ~111 m per 0.001°.
const road = (n: number, step = 0.001) => Array.from({ length: n }, (_, i) => ({ lat: 40 + i * step, lng: -100 }));
const asPath = (pts: { lat: number; lng: number }[]) => pts.map((p) => [p.lat, p.lng] as [number, number]);

describe("route-check", () => {
  it("decodes Google's example polyline", () => {
    expect(decodePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq`@")).toEqual([
      [38.5, -120.2],
      [40.7, -120.95],
      [43.252, -126.453],
    ]);
  });

  it("snaps a drive of close reports in one piece (≤100 points a call)", () => {
    expect(drivePieces(road(20)).map((p) => [p.kind, p.pts.length])).toEqual([["snap", 20]]);
    const long = drivePieces(road(250));
    expect(long.map((p) => p.kind)).toEqual(["snap", "snap", "snap"]);
    for (const p of long) expect(p.pts.length).toBeLessThanOrEqual(100);
    // Neighbouring pieces share their end point, so the path joins up.
    for (let i = 1; i < long.length; i++) expect(long[i].pts[0]).toBe(long[i - 1].pts.at(-1));
  });

  it("routes only the gap in a drive with one long quiet stretch (0.884.0)", () => {
    // 20 close reports, a 2 km gap, 20 more: snap, route the gap, snap.
    const a = road(20);
    const b = road(20).map((p) => ({ lat: p.lat + 0.02 + 19 * 0.001, lng: p.lng }));
    const pieces = drivePieces([...a, ...b]);
    expect(pieces.map((p) => [p.kind, p.pts.length])).toEqual([
      ["snap", 20],
      ["route", 2],
      ["snap", 20],
    ]);
  });

  it("routes a sparse drive through its reports, ≤12 a call", () => {
    const pieces = drivePieces(road(30, 0.005)); // reports ~555 m apart
    expect(pieces.every((p) => p.kind === "route")).toBe(true);
    for (const p of pieces) expect(p.pts.length).toBeLessThanOrEqual(12);
    expect(pieces[0].pts[0]).toEqual(road(30, 0.005)[0]);
  });

  it("lets a few close reports between gaps ride along with the route", () => {
    const pts = [...road(3, 0.005), ...road(3, 0.001).map((p) => ({ lat: p.lat + 0.0101, lng: p.lng })), ...road(3, 0.005).map((p) => ({ lat: p.lat + 0.0171, lng: p.lng }))];
    expect(drivePieces(pts).map((p) => p.kind)).toEqual(["route"]);
  });

  it("measures distance to a path segment", () => {
    const path = asPath(road(2, 0.01));
    expect(distanceToPath({ lat: 40.005, lng: -100 }, path)).toBeLessThan(1);
    expect(distanceToPath({ lat: 40.005, lng: -99.998 }, path)).toBeGreaterThan(150);
  });

  it("accepts a route through the reports", () => {
    const pts = road(6, 0.01); // ~5.5 km
    expect(routeLooksRight(pts, asPath(road(60, 0.001)), 300)).toBe(true);
  });

  it("rejects a route that misses a report (off-road)", () => {
    const pts = road(6, 0.01);
    pts[3] = { lat: pts[3].lat, lng: -99.995 }; // ~430 m off the road
    expect(routeLooksRight(pts, asPath(road(60, 0.001)), 300)).toBe(false);
  });

  it("rejects a route too long for the time taken", () => {
    const pts = road(6, 0.01);
    expect(routeLooksRight(pts, asPath(road(60, 0.001)), 60)).toBe(false);
  });
});
