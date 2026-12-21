/** Adding one hour's counts to another (0.881.0): pure, for src/lib/health-store.ts. */

export type PathCounts = { count: number; totalMs: number; maxMs: number; bytes: number };
export type HourPaths = Record<string, PathCounts>;
export type HourDevices = Record<string, { personName: string; count: number }>;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export function mergeHourPaths(a: HourPaths, b: HourPaths): HourPaths {
  const out: HourPaths = { ...a };
  for (const [k, p] of Object.entries(b)) {
    const was = out[k];
    out[k] = {
      count: num(was?.count) + num(p.count),
      totalMs: num(was?.totalMs) + num(p.totalMs),
      maxMs: Math.max(num(was?.maxMs), num(p.maxMs)),
      bytes: num(was?.bytes) + num(p.bytes),
    };
  }
  return out;
}

export function mergeHourDevices(a: HourDevices, b: HourDevices): HourDevices {
  const out: HourDevices = { ...a };
  for (const [id, d] of Object.entries(b)) {
    out[id] = { personName: d.personName || out[id]?.personName || "", count: num(out[id]?.count) + num(d.count) };
  }
  return out;
}
