import "server-only";
import { getSetting } from "@/lib/settings";
import { PLACES_LOOKUP_KEY } from "@/lib/places/config";
import { bump, canCall } from "@/lib/places/usage";
import { encodePolyline, gainLoss, sample } from "@/lib/places/elevation-calc";
import { BARO_OK_RMS_M, correctBaro, fillHeights, fitBaro } from "@/lib/places/baro-calc";

/**
 * Elevation gain and loss along a path (v0.779), from Google's Elevation
 * service: one call of up to 512 points. Null when it can't be asked (no key,
 * today's limit, a failure); the Elevation API has to be on for the key.
 */
export async function elevationOf(path: [number, number][]): Promise<{ gainM: number; lossM: number } | null> {
  if (path.length < 2) return { gainM: 0, lossM: 0 };
  const got = await terrainAt(path);
  return got ? gainLoss(got.h) : null;
}

/**
 * The map's terrain height at up to 512 points along a path (v0.823), with
 * the index of each in `path`. One Google call. Null when it can't be asked.
 */
export async function terrainAt(path: [number, number][]): Promise<{ idx: number[]; h: number[] } | null> {
  if (path.length === 0) return { idx: [], h: [] };
  const idx = sample(
    path.map((_, i) => i),
    512,
  );
  const key = await getSetting(PLACES_LOOKUP_KEY);
  if (!key || !(await canCall("elevation"))) return null;
  await bump("elevation");
  const url = `https://maps.googleapis.com/maps/api/elevation/json?locations=enc:${encodeURIComponent(
    encodePolyline(idx.map((i) => path[i])),
  )}&key=${encodeURIComponent(key)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!res.ok) {
      console.warn(`[places] elevation failed: HTTP ${res.status}`);
      return null;
    }
    const body = (await res.json()) as { status?: string; results?: { elevation?: number }[] };
    if (body.status !== "OK" || !body.results) {
      console.warn(`[places] elevation failed: ${body.status ?? "no status"}`);
      return null;
    }
    const h = body.results.map((r) => (typeof r.elevation === "number" ? r.elevation : NaN));
    if (h.length !== idx.length || h.some((x) => !Number.isFinite(x))) return null;
    return { idx, h };
  } catch (e) {
    console.warn(`[places] elevation error: ${(e as Error).name}`);
    return null;
  }
}

/**
 * Heights for a route (v0.823): the barometer's, checked against the map's
 * terrain, when the phone had one (see baro-calc.ts); else the terrain's.
 * `alts` has one height per point (null when there's none at all).
 */
export async function routeHeights(
  pts: { lat: number; lng: number; t: number; baro: number | null }[],
): Promise<{ alts: number[] | null; gainM: number; lossM: number; source: "baro" | "map" } | null> {
  if (pts.length < 2) return null;
  const withBaro = pts.filter((p) => p.baro != null).length;
  const terrain = await terrainAt(pts.map((p) => [p.lat, p.lng] as [number, number]));
  if (withBaro >= pts.length * 0.6) {
    // Fill the odd gap from its neighbours.
    const bi = pts.flatMap((p, i) => (p.baro != null ? [i] : []));
    const bh = bi.map((i) => pts[i].baro as number);
    const baro = fillHeights(pts.length, bi, bh);
    if (terrain) {
      const pairs = terrain.idx.map((i, k) => ({ t: pts[i].t, baro: baro[i], dem: terrain.h[k] }));
      const fit = fitBaro(pairs);
      if (fit && fit.rmsM <= BARO_OK_RMS_M) {
        const alts = correctBaro(
          pts.map((p, i) => ({ t: p.t, baro: baro[i] })),
          fit,
          pairs[0].t,
        );
        return { alts, ...gainLoss(alts), source: "baro" };
      }
    } else {
      // No terrain to check against: the barometer as it came.
      return { alts: baro, ...gainLoss(baro), source: "baro" };
    }
  }
  if (!terrain) return null;
  const alts = fillHeights(pts.length, terrain.idx, terrain.h);
  return { alts, ...gainLoss(terrain.h), source: "map" };
}
