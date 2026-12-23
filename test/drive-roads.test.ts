import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: { snappedPath: { findUnique: vi.fn(async () => null), upsert: vi.fn(async () => ({})), deleteMany: vi.fn(async () => ({})) } },
}));
vi.mock("@/lib/places/usage", () => ({ bump: vi.fn(async () => undefined), canCall: vi.fn(async () => true) }));

import { snappedDrive } from "@/lib/places/roads";

// Close reports heading north (~111 m apart), then a 2 km gap, then more.
const pt = (lat: number, s: number) => ({ at: new Date(s * 1000), lat, lng: -100, accuracyM: 5, speed: 15, courseDeg: 0, activity: null, zone: null });
const a = Array.from({ length: 10 }, (_, i) => pt(40 + i * 0.001, i * 8));
const b = Array.from({ length: 10 }, (_, i) => pt(40.03 + i * 0.001, 300 + i * 8));
const drive = [...a, ...b];

afterEach(() => vi.unstubAllGlobals());

describe("snappedDrive (0.884.0)", () => {
  it("keeps the roads of the pieces that fit when one piece doesn't", async () => {
    let snaps = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("snapToRoads")) {
          snaps++;
          const pts = snaps === 1 ? a : b;
          // First stretch snaps onto the reports; the second is dragged 200 m off (a car park).
          const off = snaps === 1 ? 0 : 0.0025;
          return new Response(
            JSON.stringify({ snappedPoints: pts.map((p, i) => ({ location: { latitude: p.lat, longitude: p.lng + off }, originalIndex: i })) }),
          );
        }
        // The gap: a straight road between its ends.
        return new Response(JSON.stringify({ routes: [{ polyline: { encodedPolyline: "" } }] }));
      }),
    );
    const got = await snappedDrive("k", "u1", drive);
    expect(snaps).toBe(2);
    expect(got.snapped).toBe(true);
    // The second stretch is drawn as recorded, not dragged off.
    expect(got.path.at(-1)).toEqual([b.at(-1)!.lat, b.at(-1)!.lng]);
    expect(got.path[0]).toEqual([a[0].lat, a[0].lng]);
  });

  it("draws the reports and doesn't cache when Google can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 503 })));
    const { prisma } = await import("@/lib/prisma");
    (prisma.snappedPath.upsert as ReturnType<typeof vi.fn>).mockClear();
    const got = await snappedDrive("k", "u1", drive);
    expect(got.snapped).toBe(false);
    expect(got.path).toHaveLength(drive.length);
    expect(prisma.snappedPath.upsert).not.toHaveBeenCalled();
  });
});
