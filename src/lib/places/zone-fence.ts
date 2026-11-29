import { metres } from "@/lib/places/geo";

/**
 * Which zone a point from the Kairos app is in (v0.819). Zones are kept in
 * Kairos (Admin → Family map → Zones): a centre, a size and, optionally, a
 * Wi-Fi name that also counts as being there. Pure, for the tests.
 *
 *   - On a zone's Wi-Fi: in that zone.
 *   - Already in a zone: stays until clearly outside it (its size plus a
 *     margin), so GPS wobble at the edge doesn't flip in and out.
 *   - Otherwise in the smallest zone whose circle holds the point, when the
 *     fix is sharp enough to say so.
 */
export type FenceZone = { name: string; lat: number; lng: number; radiusM: number; wifi: string | null };

/** Extra distance before leaving a zone. */
export const LEAVE_MARGIN_M = 40;
/** Fixes fuzzier than this can't put someone into a zone. */
const ENTER_MAX_ACC_M = 150;

export function zoneFor(
  p: { lat: number; lng: number; accuracyM: number | null },
  zones: FenceZone[],
  prev: string | null,
  wifi: string | null = null,
): string | null {
  const w = wifi?.trim();
  if (w) {
    const onWifi = zones.find((z) => z.wifi && z.wifi.trim() === w);
    if (onWifi) return onWifi.name;
  }
  const was = prev ? zones.find((z) => z.name === prev) : undefined;
  if (was) {
    const slack = Math.max(LEAVE_MARGIN_M, Math.min(p.accuracyM ?? 0, 100));
    if (metres(p, was) <= was.radiusM + slack) return was.name;
  }
  if (p.accuracyM != null && p.accuracyM > ENTER_MAX_ACC_M) return null;
  let best: FenceZone | null = null;
  for (const z of zones) {
    if (metres(p, z) <= z.radiusM && (!best || z.radiusM < best.radiusM)) best = z;
  }
  return best?.name ?? null;
}
