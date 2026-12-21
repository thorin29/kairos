/**
 * Health (v0.873): what the app and the server have been doing, kept in
 * memory since the server last started (a restart clears it). Fed by every
 * /api/v1 response (timing.ts) and every "sync" push to phones (push.ts).
 * Read by Admin → Health. Two log lines watch for runaway behavior:
 *   [busy] a phone making more than BUSY_PER_MIN requests in a minute
 *   [sync] each refresh push to phones, with the writes that set it off
 * No household data is kept beyond a phone's person and device ids.
 *
 * 0.881.0: what's here is added to the database every 5 minutes
 * (takeUnsaved → src/lib/health-store.ts), so the page survives a restart.
 * Only what hasn't been saved yet is handed over each time.
 */

const HOUR = 3_600_000;
const KEEP_HOURS = 24;
export const BUSY_PER_MIN = 60;

type PathHour = { count: number; totalMs: number; maxMs: number; bytes: number };
type DeviceStat = { personId: string; personName: string; perHour: Map<number, number>; minute: number; minuteCount: number; warnedMinute: number; paths: Map<string, number> };

type State = {
  startedAt: number;
  paths: Map<number, Map<string, PathHour>>;
  slow: { seq: number; at: number; method: string; path: string; ms: number; status: number; bytes: number | null }[];
  devices: Map<string, DeviceStat>;
  syncs: { seq: number; at: number; triggers: string }[];
  busy: { seq: number; at: number; who: string; count: number; top: string }[];
  /** 0.881.0: what's already in the database. */
  seq: number;
  savedSeq: number;
  savedPaths: Map<number, Map<string, PathHour>>;
  savedDevices: Map<number, Map<string, number>>;
};
const g = globalThis as unknown as { __kairosHealth?: State };
const fresh: State = {
  startedAt: Date.now(), paths: new Map(), slow: [], devices: new Map(), syncs: [], busy: [],
  seq: 0, savedSeq: 0, savedPaths: new Map(), savedDevices: new Map(),
};
const state: State = (g.__kairosHealth ??= fresh);

const hourOf = (t: number) => Math.floor(t / HOUR);

/** "/api/v1/tasks/:id/complete" from "/api/v1/tasks/cmabc…/complete": ids grouped. */
export function pathKey(path: string): string {
  return path
    .split("/")
    .map((seg) => (/^[0-9]+$/.test(seg) || /^[a-z0-9_-]{20,}$/i.test(seg) || /^\d{4}-\d{2}-\d{2}$/.test(seg) ? ":id" : seg))
    .join("/");
}

function prune(now: number): void {
  const oldest = hourOf(now) - KEEP_HOURS;
  for (const h of state.paths.keys()) if (h < oldest) state.paths.delete(h);
  for (const h of state.savedPaths.keys()) if (h < oldest) state.savedPaths.delete(h);
  for (const h of state.savedDevices.keys()) if (h < oldest) state.savedDevices.delete(h);
  for (const d of state.devices.values()) for (const h of d.perHour.keys()) if (h < oldest) d.perHour.delete(h);
  const cut = now - KEEP_HOURS * HOUR;
  state.syncs = state.syncs.filter((s) => s.at >= cut);
  state.busy = state.busy.filter((b) => b.at >= cut);
}

export function recordRequest(r: {
  method: string;
  path: string;
  ms: number;
  status: number;
  bytes: number | null;
  device: { id: string; personId: string; personName: string } | null;
  slowMs: number;
}): void {
  try {
    const now = Date.now();
    const key = `${r.method} ${pathKey(r.path)}`;
    const h = hourOf(now);
    let byPath = state.paths.get(h);
    if (!byPath) {
      byPath = new Map();
      state.paths.set(h, byPath);
      prune(now);
    }
    const p = byPath.get(key) ?? { count: 0, totalMs: 0, maxMs: 0, bytes: 0 };
    p.count++;
    p.totalMs += r.ms;
    p.maxMs = Math.max(p.maxMs, r.ms);
    p.bytes += r.bytes ?? 0;
    byPath.set(key, p);
    if (r.ms >= r.slowMs) {
      state.slow.unshift({ seq: ++state.seq, at: now, method: r.method, path: r.path, ms: r.ms, status: r.status, bytes: r.bytes });
      state.slow.length = Math.min(state.slow.length, 50);
    }
    if (r.device) {
      const d: DeviceStat =
        state.devices.get(r.device.id) ??
        { personId: r.device.personId, personName: r.device.personName, perHour: new Map(), minute: 0, minuteCount: 0, warnedMinute: -1, paths: new Map() };
      d.personName = r.device.personName;
      d.perHour.set(h, (d.perHour.get(h) ?? 0) + 1);
      const m = Math.floor(now / 60_000);
      if (m !== d.minute) {
        d.minute = m;
        d.minuteCount = 0;
        d.paths = new Map();
      }
      d.minuteCount++;
      d.paths.set(key, (d.paths.get(key) ?? 0) + 1);
      // A runaway phone: logged once a minute while it lasts.
      if (d.minuteCount > BUSY_PER_MIN && d.warnedMinute !== m) {
        d.warnedMinute = m;
        const top = [...d.paths.entries()].sort((a, b) => b[1] - a[1])[0];
        const topText = top ? `${top[0]} ×${top[1]}` : "";
        console.warn(`[busy] ${d.personName}'s phone: over ${BUSY_PER_MIN} requests this minute, mostly ${topText}`);
        state.busy.unshift({ seq: ++state.seq, at: now, who: d.personName, count: d.minuteCount, top: topText });
        state.busy.length = Math.min(state.busy.length, 50);
      }
      state.devices.set(r.device.id, d);
    }
  } catch {
    // Health is best-effort.
  }
}

/** A "sync" push went to every phone, set off by these writes ("Task.update ×2"). */
export function recordSync(triggers: string): void {
  console.log(`[sync] refresh push to phones, from: ${triggers || "unknown"}`);
  state.syncs.unshift({ seq: ++state.seq, at: Date.now(), triggers });
  state.syncs.length = Math.min(state.syncs.length, 500);
}

export type HealthSnapshot = {
  startedAt: number;
  hours: { hour: number; requests: number; syncs: number }[];
  paths: { key: string; count: number; avgMs: number; maxMs: number; kb: number }[];
  devices: { id: string; personName: string; requests: number }[];
  slow: typeof state.slow;
  syncs: typeof state.syncs;
  busy: typeof state.busy;
};

export function healthSnapshot(): HealthSnapshot {
  const now = Date.now();
  prune(now);
  const nowH = hourOf(now);
  const hours: HealthSnapshot["hours"] = [];
  for (let h = nowH - KEEP_HOURS + 1; h <= nowH; h++) {
    const byPath = state.paths.get(h);
    const requests = byPath ? [...byPath.values()].reduce((n, p) => n + p.count, 0) : 0;
    const syncs = state.syncs.filter((s) => hourOf(s.at) === h).length;
    hours.push({ hour: h, requests, syncs });
  }
  const merged = new Map<string, PathHour>();
  for (const byPath of state.paths.values()) {
    for (const [k, p] of byPath) {
      const m = merged.get(k) ?? { count: 0, totalMs: 0, maxMs: 0, bytes: 0 };
      m.count += p.count;
      m.totalMs += p.totalMs;
      m.maxMs = Math.max(m.maxMs, p.maxMs);
      m.bytes += p.bytes;
      merged.set(k, m);
    }
  }
  const paths = [...merged.entries()]
    .map(([key, p]) => ({ key, count: p.count, avgMs: Math.round(p.totalMs / p.count), maxMs: p.maxMs, kb: Math.round(p.bytes / 1024) }))
    .sort((a, b) => b.count - a.count);
  const devices = [...state.devices.entries()]
    .map(([id, d]) => ({ id, personName: d.personName, requests: [...d.perHour.values()].reduce((n, c) => n + c, 0) }))
    .filter((d) => d.requests > 0)
    .sort((a, b) => b.requests - a.requests);
  return { startedAt: state.startedAt, hours, paths, devices, slow: state.slow, syncs: state.syncs, busy: state.busy };
}

export type UnsavedHour = {
  hour: number;
  paths: Record<string, PathHour>;
  devices: Record<string, { personName: string; count: number }>;
};
export type UnsavedEvent =
  | { kind: "slow"; at: number; text: string; data: { method: string; path: string; ms: number; status: number; bytes: number | null } }
  | { kind: "sync"; at: number; text: string; data: null }
  | { kind: "busy"; at: number; text: string; data: { who: string; count: number; top: string } };

/**
 * What's been counted since the last save (0.881.0): each hour's additions
 * and the new events. `commit()` once they're written; until then the same
 * amounts are handed over again next time.
 */
export function takeUnsaved(): { hours: UnsavedHour[]; events: UnsavedEvent[]; commit: () => void } {
  const now = Date.now();
  prune(now);
  const hours: UnsavedHour[] = [];
  const nextPaths = new Map<number, Map<string, PathHour>>();
  const nextDevices = new Map<number, Map<string, number>>();
  for (const [h, byPath] of state.paths) {
    const saved = state.savedPaths.get(h);
    const paths: Record<string, PathHour> = {};
    const copy = new Map<string, PathHour>();
    for (const [k, p] of byPath) {
      copy.set(k, { ...p });
      const s = saved?.get(k) ?? { count: 0, totalMs: 0, maxMs: 0, bytes: 0 };
      if (p.count > s.count) paths[k] = { count: p.count - s.count, totalMs: p.totalMs - s.totalMs, maxMs: p.maxMs, bytes: p.bytes - s.bytes };
    }
    nextPaths.set(h, copy);
    const devices: UnsavedHour["devices"] = {};
    const devCopy = new Map<string, number>();
    for (const [id, d] of state.devices) {
      const n = d.perHour.get(h) ?? 0;
      if (!n) continue;
      devCopy.set(id, n);
      const was = state.savedDevices.get(h)?.get(id) ?? 0;
      if (n > was) devices[id] = { personName: d.personName, count: n - was };
    }
    nextDevices.set(h, devCopy);
    if (Object.keys(paths).length || Object.keys(devices).length) hours.push({ hour: h, paths, devices });
  }
  const after = state.savedSeq;
  const events: UnsavedEvent[] = [
    ...state.slow.filter((e) => e.seq > after).map((e) => ({
      kind: "slow" as const, at: e.at, text: `${e.method} ${e.path}`,
      data: { method: e.method, path: e.path, ms: e.ms, status: e.status, bytes: e.bytes },
    })),
    ...state.syncs.filter((e) => e.seq > after).map((e) => ({ kind: "sync" as const, at: e.at, text: e.triggers || "unknown", data: null })),
    ...state.busy.filter((e) => e.seq > after).map((e) => ({
      kind: "busy" as const, at: e.at, text: e.who, data: { who: e.who, count: e.count, top: e.top },
    })),
  ];
  const upTo = state.seq;
  return {
    hours,
    events,
    commit: () => {
      for (const [h, m] of nextPaths) state.savedPaths.set(h, m);
      for (const [h, m] of nextDevices) state.savedDevices.set(h, m);
      state.savedSeq = Math.max(state.savedSeq, upTo);
    },
  };
}
