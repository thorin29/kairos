import "server-only";
import { prisma } from "@/lib/prisma";
import { getSetting, setSetting } from "@/lib/settings";
import { HOCKEY_URL } from "@/lib/hockey";
import { alertChanges, evaluateServices, type Alert, type CollectorCheckin, type IceTimeCheck, type ServiceProblem } from "@/lib/services-eval";

/**
 * Connected services (0.880.0): the containers Kairos depends on, checked
 * every 5 minutes by the background timer, with a notification to the admins
 * when one needs fixing and again when it's working. Built after the Xbox
 * integration in Home Assistant froze for nine hours on 20 Dec 2026 and
 * nobody knew until game time looked wrong.
 *
 *  - Game collector: reports in with every push (every 5 min), with the state
 *    of Home Assistant, its Xbox integration and Steam as it sees them.
 *  - ice-time: asked for /healthz each check.
 *
 * What's kept: one setting per service with the last report, and one with
 * the open problems and when each was last notified. Kairos itself being down
 * can't be reported from here.
 */

const COLLECTOR = "services.collector";
const ICE_TIME = "services.icetime";
const ALERTS = "services.alerts";

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await getSetting(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : null);

/** A part of the collector's report, kept only in the shape we expect. */
function part(v: unknown): { state: string; since: string | null; error: string | null } | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const state = str(o.state, 20);
  return state ? { state, since: str(o.since, 40), error: str(o.error) } : null;
}

/** Called by the game-time ingest with each push; `health` is absent from collectors before 5.7.0. */
export async function recordCollectorCheckin(health: unknown): Promise<void> {
  const h = health && typeof health === "object" ? (health as Record<string, unknown>) : null;
  const checkin: CollectorCheckin = {
    at: new Date().toISOString(),
    version: h ? str(h.version, 20) : null,
    ha: h ? part(h.ha) : null,
    xbox: h ? part(h.xbox) : null,
    steam: h ? part(h.steam) : null,
  };
  await setSetting(COLLECTOR, JSON.stringify(checkin));
}

/** Ask ice-time how it's doing; remembers since when it hasn't answered. */
async function checkIceTime(now: Date): Promise<IceTimeCheck | null> {
  const url = await getSetting(HOCKEY_URL);
  if (!url) return null;
  const prev = await readJson<IceTimeCheck>(ICE_TIME);
  let next: IceTimeCheck;
  try {
    const res = await fetch(`${url}/healthz`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`answered ${res.status}`);
    const h = (await res.json()) as Record<string, unknown>;
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    next = {
      okAt: now.toISOString(),
      downSince: null,
      version: str(h.version, 20),
      sources: num(h.sources),
      failing: num(h.failing),
      failingSince: str(h.failingSince, 40),
      newestReadAt: str(h.newestReadAt, 40),
      pollMinutes: num(h.pollMinutes),
      failingSeen: (num(h.failing) ?? 0) > 0 ? (prev?.failingSeen ?? now.toISOString()) : null,
    };
  } catch {
    const empty: IceTimeCheck = { okAt: null, downSince: null, version: null, sources: null, failing: null, failingSince: null, newestReadAt: null, pollMinutes: null, failingSeen: null };
    next = { ...(prev ?? empty), downSince: prev?.downSince ?? now.toISOString() };
  }
  await setSetting(ICE_TIME, JSON.stringify(next));
  return next;
}

async function admins(): Promise<string[]> {
  const rows = (await prisma.user.findMany({ where: { isActive: true, role: "ADMIN" }, select: { id: true } })) as { id: string }[];
  return rows.map((r) => r.id);
}

/** What the admin page shows. */
export async function servicesNow(now = new Date()): Promise<{
  collector: CollectorCheckin | null;
  collectorExpected: boolean;
  iceTime: IceTimeCheck | null;
  iceTimeExpected: boolean;
  problems: ServiceProblem[];
}> {
  const [collector, iceTime, iceUrl] = await Promise.all([
    readJson<CollectorCheckin>(COLLECTOR),
    readJson<IceTimeCheck>(ICE_TIME),
    getSetting(HOCKEY_URL),
  ]);
  const collectorExpected = Boolean(process.env.GAMETIME_INGEST_TOKEN) || collector != null;
  const iceTimeExpected = Boolean(iceUrl);
  return {
    collector,
    collectorExpected,
    iceTime: iceTimeExpected ? iceTime : null,
    iceTimeExpected,
    problems: evaluateServices({ collector, collectorExpected, iceTime: iceTimeExpected ? iceTime : null }, now),
  };
}

/** The timer's check: probe, compare with what's open, notify the changes. */
export async function checkServices(now = new Date()): Promise<void> {
  await checkIceTime(now);
  const { problems } = await servicesNow(now);
  const open = (await readJson<Record<string, Alert>>(ALERTS)) ?? {};
  const { next, tell } = alertChanges(open, problems, now);
  if (JSON.stringify(open) !== JSON.stringify(next)) await setSetting(ALERTS, JSON.stringify(next));
  // The history on Admin → Health (0.881.0): when each problem began and cleared.
  for (const p of problems) {
    if (open[p.key] || !next[p.key]) continue;
    await prisma.healthEvent.create({ data: { kind: "service", key: p.key, at: new Date(p.since), text: p.title, data: { body: p.body } } });
  }
  for (const key of Object.keys(open)) {
    if (next[key]) continue;
    await prisma.healthEvent.updateMany({ where: { kind: "service", key, endedAt: null }, data: { endedAt: now } });
  }
  if (tell.length === 0) return;
  const to = await admins();
  const { notify } = await import("@/lib/push");
  for (const t of tell) {
    console.log(`[services] ${t.title} — ${t.body}`);
    await notify(to, { kind: "service", title: t.title, body: t.body, link: "/admin/health" }, { quiet: true });
  }
}
