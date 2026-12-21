import "server-only";
import { prisma } from "@/lib/prisma";
import { healthSnapshot, takeUnsaved, type HealthSnapshot } from "@/lib/health";
import { mergeHourPaths, mergeHourDevices, type HourDevices, type HourPaths } from "@/lib/health-merge";

/**
 * Health history (0.881.0): the in-memory counts (src/lib/health.ts) added to
 * the database every 5 minutes and before the page reads, so Admin → Health
 * keeps its history across restarts. Requests, slow requests, refresh pushes
 * and busy phones for 7 days; service problems (written by
 * src/lib/services.ts) for 90.
 */

const DAY = 86_400_000;
const HOUR = 3_600_000;
const KEEP_DAYS = 7;
const KEEP_SERVICE_DAYS = 90;
let lastPrune = 0;

export async function saveHealth(): Promise<void> {
  const { hours, events, commit } = takeUnsaved();
  for (const h of hours) {
    const hour = new Date(h.hour * HOUR);
    const row = (await prisma.healthHour.findUnique({ where: { hour } })) as { paths: unknown; devices: unknown } | null;
    const paths = mergeHourPaths((row?.paths ?? {}) as HourPaths, h.paths);
    const devices = mergeHourDevices((row?.devices ?? {}) as HourDevices, h.devices);
    await prisma.healthHour.upsert({
      where: { hour },
      create: { hour, paths, devices },
      update: { paths, devices },
    });
  }
  if (events.length > 0) {
    await prisma.healthEvent.createMany({
      data: events.map((e) => ({ kind: e.kind, at: new Date(e.at), text: e.text.slice(0, 500), data: e.data ?? undefined })),
    });
  }
  commit();

  const now = Date.now();
  if (now - lastPrune > HOUR) {
    lastPrune = now;
    await prisma.healthHour.deleteMany({ where: { hour: { lt: new Date(now - KEEP_DAYS * DAY) } } });
    await prisma.healthEvent.deleteMany({ where: { kind: { not: "service" }, at: { lt: new Date(now - KEEP_DAYS * DAY) } } });
    await prisma.healthEvent.deleteMany({ where: { kind: "service", at: { lt: new Date(now - KEEP_SERVICE_DAYS * DAY) } } });
  }
}

export type HealthRange = "24h" | "7d";

export type ServiceEvent = { key: string; text: string; at: number; endedAt: number | null };

/** The page's numbers from the database, for the last 24 hours (by hour) or 7 days (by day). */
export async function healthHistory(range: HealthRange, tz: string): Promise<HealthSnapshot & { services: ServiceEvent[] }> {
  await saveHealth().catch((e) => console.warn(`[health] save failed: ${(e as Error).message}`));
  const now = Date.now();
  const nowH = Math.floor(now / HOUR);
  const from = range === "24h" ? (nowH - 23) * HOUR : now - KEEP_DAYS * DAY;

  const [rows, events, services] = await Promise.all([
    prisma.healthHour.findMany({ where: { hour: { gte: new Date(from) } }, orderBy: { hour: "asc" } }) as Promise<
      { hour: Date; paths: unknown; devices: unknown }[]
    >,
    prisma.healthEvent.findMany({
      where: { kind: { in: ["slow", "sync", "busy"] }, at: { gte: new Date(from) } },
      orderBy: { at: "desc" },
      take: 2000,
    }) as Promise<{ kind: string; at: Date; text: string; data: unknown }[]>,
    prisma.healthEvent.findMany({
      where: { kind: "service", at: { gte: new Date(now - KEEP_SERVICE_DAYS * DAY) } },
      orderBy: { at: "desc" },
      take: 30,
    }) as Promise<{ key: string | null; text: string; at: Date; endedAt: Date | null }[]>,
  ]);

  // Buckets: 24 hours, or 7 local days (each starting at the first hour of that day).
  const dayKey = (t: number) => new Date(t).toLocaleDateString("en-CA", { timeZone: tz });
  const buckets: { hour: number; key: string; requests: number; syncs: number }[] = [];
  if (range === "24h") {
    for (let h = nowH - 23; h <= nowH; h++) buckets.push({ hour: h, key: String(h), requests: 0, syncs: 0 });
  } else {
    for (let d = 6; d >= 0; d--) {
      const t = now - d * DAY;
      buckets.push({ hour: Math.floor(t / HOUR), key: dayKey(t), requests: 0, syncs: 0 });
    }
  }
  const bucketOf = (t: number) =>
    range === "24h" ? buckets.find((b) => b.key === String(Math.floor(t / HOUR))) : buckets.find((b) => b.key === dayKey(t));

  let paths: HourPaths = {};
  let devices: HourDevices = {};
  for (const r of rows) {
    const p = (r.paths ?? {}) as HourPaths;
    const b = bucketOf(r.hour.getTime());
    if (b) b.requests += Object.values(p).reduce((n, x) => n + x.count, 0);
    paths = mergeHourPaths(paths, p);
    devices = mergeHourDevices(devices, (r.devices ?? {}) as HourDevices);
  }
  for (const e of events) if (e.kind === "sync") {
    const b = bucketOf(e.at.getTime());
    if (b) b.syncs++;
  }

  const of = (kind: string) => events.filter((e) => e.kind === kind);
  return {
    startedAt: healthSnapshot().startedAt,
    hours: buckets.map((b) => ({ hour: b.hour, requests: b.requests, syncs: b.syncs })),
    paths: Object.entries(paths)
      .map(([key, p]) => ({ key, count: p.count, avgMs: Math.round(p.totalMs / Math.max(1, p.count)), maxMs: p.maxMs, kb: Math.round(p.bytes / 1024) }))
      .sort((a, b) => b.count - a.count),
    devices: Object.entries(devices)
      .map(([id, d]) => ({ id, personName: d.personName, requests: d.count }))
      .sort((a, b) => b.requests - a.requests),
    slow: of("slow")
      .slice(0, 50)
      .map((e, i) => {
        const d = (e.data ?? {}) as { method?: string; path?: string; ms?: number; status?: number; bytes?: number | null };
        return { seq: i, at: e.at.getTime(), method: d.method ?? "", path: d.path ?? e.text, ms: d.ms ?? 0, status: d.status ?? 0, bytes: d.bytes ?? null };
      }),
    syncs: of("sync").slice(0, 500).map((e, i) => ({ seq: i, at: e.at.getTime(), triggers: e.text })),
    busy: of("busy")
      .slice(0, 50)
      .map((e, i) => {
        const d = (e.data ?? {}) as { who?: string; count?: number; top?: string };
        return { seq: i, at: e.at.getTime(), who: d.who ?? e.text, count: d.count ?? 0, top: d.top ?? "" };
      }),
    services: services.map((s) => ({ key: s.key ?? "", text: s.text, at: s.at.getTime(), endedAt: s.endedAt ? s.endedAt.getTime() : null })),
  };
}
