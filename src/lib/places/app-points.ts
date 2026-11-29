/**
 * Points from the Kairos app's everyday location sharing (v0.819), sent in
 * batches. Pure, for the tests.
 */
export const ACTIVITIES = ["still", "walking", "running", "riding", "driving"] as const;
export type Activity = (typeof ACTIVITIES)[number];

export type AppPoint = {
  at: Date;
  lat: number;
  lng: number;
  accuracyM: number | null;
  speed: number | null;
  courseDeg: number | null;
  altitudeM: number | null;
  battery: number | null;
  steps: number | null;
  activity: Activity | null;
  /** The Wi-Fi the phone was on, only used to place it in a zone (not kept). */
  wifi: string | null;
};

export const MAX_APP_POINTS = 1000;
/** Points that waited on the phone (no signal) are still taken this long back. */
const MAX_AGE_MS = 7 * 86_400_000;

const n = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Body: { points: [{ t (ms), lat, lng, acc?, speed? (m/s), course?, alt?, bat?, steps?, act?, wifi? }] }. Oldest first out. */
export function parseAppPoints(body: unknown, now: number): AppPoint[] {
  const raw = body && typeof body === "object" ? (body as { points?: unknown }).points : null;
  if (!Array.isArray(raw)) return [];
  const out: AppPoint[] = [];
  for (const r of raw.slice(0, MAX_APP_POINTS)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const [t, lat, lng] = [n(o.t), n(o.lat), n(o.lng)];
    if (t == null || lat == null || lng == null) continue;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) continue;
    if (t > now + 5 * 60_000 || t < now - MAX_AGE_MS) continue;
    const acc = n(o.acc);
    const speed = n(o.speed);
    const course = n(o.course);
    const bat = n(o.bat);
    const steps = n(o.steps);
    const act = typeof o.act === "string" && (ACTIVITIES as readonly string[]).includes(o.act) ? (o.act as Activity) : null;
    const wifi = typeof o.wifi === "string" && o.wifi.trim() && o.wifi.length <= 64 ? o.wifi.trim() : null;
    out.push({
      at: new Date(Math.round(t)),
      lat,
      lng,
      accuracyM: acc != null && acc >= 0 ? acc : null,
      speed: speed != null && speed >= 0 ? speed : null,
      courseDeg: course != null && course >= 0 && course < 360 ? course : null,
      altitudeM: n(o.alt),
      battery: bat != null && bat >= 0 && bat <= 100 ? Math.round(bat) : null,
      steps: steps != null && steps >= 0 && steps < 100_000 ? Math.round(steps) : null,
      activity: act,
      wifi,
    });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}
