import { householdTz } from "@/lib/dates";

/**
 * Connected services (0.880.0): what counts as broken, and what to say.
 * Pure, so it's tested without a database; src/lib/services.ts gathers the
 * inputs and sends the notifications.
 */

export type ServicePart = { state: string; since: string | null; error: string | null };

/** The game collector's last push, with its view of what it depends on (5.7.0+). */
export type CollectorCheckin = {
  at: string;
  version: string | null;
  ha: ServicePart | null;
  xbox: ServicePart | null;
  steam: ServicePart | null;
};

/** ice-time's last /healthz answer (0.1.4+), and since when it hasn't answered. */
export type IceTimeCheck = {
  okAt: string | null;
  downSince: string | null;
  version: string | null;
  sources: number | null;
  failing: number | null;
  failingSince: string | null;
  newestReadAt: string | null;
  pollMinutes: number | null;
  /** When Kairos first saw a schedule failing (ice-time can't say for one that never read). */
  failingSeen: string | null;
};

export type ServiceProblem = { key: string; since: string; title: string; body: string };

const MIN = 60_000;
/** How long each problem must last before anyone is told. Long enough that a
 *  container update or an HA restart passes quietly. */
export const GRACE = {
  collectorSilent: 20 * MIN, // it pushes every 5 min
  haDown: 10 * MIN,
  xboxDown: 15 * MIN,
  xboxFrozen: 0, // the collector's own check already waits for proof
  steam: 60 * MIN,
  iceDown: 10 * MIN, // two missed checks
  iceFailing: 60 * MIN,
} as const;

/** "1:06 PM" today, "Dec 20, 1:06 PM" otherwise, in the household's time. */
export function clockText(iso: string, now: Date): string {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return "earlier";
  const tz = householdTz();
  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: tz });
  const time = t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });
  if (day(t) === day(now)) return time;
  return `${t.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: tz })}, ${time}`;
}

/**
 * Problems that hide others: while the collector is silent nothing it reports
 * is current, and while Home Assistant is unreachable the Xbox state can't be
 * known. Those hidden problems stay open, untold either way, instead of
 * reading as fixed.
 */
export function hiddenBy(problemKeys: string[]): (key: string) => boolean {
  const has = (k: string) => problemKeys.includes(k);
  return (key) =>
    (has("collector.silent") && /^(collector\.ha|xbox\.|steam\.)/.test(key)) ||
    (has("collector.ha") && key.startsWith("xbox.")) ||
    (has("ice.down") && key.startsWith("ice.") && key !== "ice.down");
}

/** "xbox.frozen" → "xbox": a problem that becomes another in the same area isn't "fixed". */
export const areaOf = (key: string) => key.split(".")[0];

const ago = (iso: string | null, now: Date) => (iso ? now.getTime() - new Date(iso).getTime() : 0);

export function evaluateServices(
  input: { collector: CollectorCheckin | null; collectorExpected: boolean; iceTime: IceTimeCheck | null },
  now: Date,
): ServiceProblem[] {
  const out: ServiceProblem[] = [];
  const at = (iso: string) => clockText(iso, now);
  const c = input.collector;

  if (input.collectorExpected) {
    if (!c) {
      // Expected but never heard from: nothing to time it from, so no alert;
      // the admin page shows "never reported".
    } else if (ago(c.at, now) >= GRACE.collectorSilent) {
      out.push({
        key: "collector.silent",
        since: c.at,
        title: "Game time isn't updating",
        body: `The game collector hasn't reported since ${at(c.at)}. Check that its container is running.`,
      });
    } else {
      // Its view of what it depends on; Home Assistant down hides the Xbox
      // state, which can't be known then.
      const ha = c.ha;
      if (ha?.state === "down" && ha.since && ago(ha.since, now) >= GRACE.haDown) {
        out.push({
          key: "collector.ha",
          since: ha.since,
          title: "Game time can't reach Home Assistant",
          body: `Since ${at(ha.since)}. Xbox time isn't being recorded until it can.`,
        });
      } else if (ha?.state !== "down") {
        const x = c.xbox;
        if (x?.state === "frozen" && x.since && ago(x.since, now) >= GRACE.xboxFrozen) {
          out.push({
            key: "xbox.frozen",
            since: x.since,
            title: "Xbox time isn't being recorded",
            body: `Home Assistant's Xbox integration stopped updating at ${at(x.since)}. The collector is reloading it; if this doesn't clear, reload it in Home Assistant (Settings → Devices & services → Xbox).`,
          });
        } else if (x?.state === "down" && x.since && ago(x.since, now) >= GRACE.xboxDown) {
          out.push({
            key: "xbox.down",
            since: x.since,
            title: "Xbox time isn't being recorded",
            body: `Home Assistant's Xbox integration has been unavailable since ${at(x.since)}. It usually needs you to sign in again: Settings → Devices & services → Xbox.`,
          });
        }
      }
      const s = c.steam;
      if (s?.state === "failing" && s.since && ago(s.since, now) >= GRACE.steam) {
        out.push({
          key: "steam.failing",
          since: s.since,
          title: "Steam time isn't being recorded",
          body: `Steam hasn't answered the game collector since ${at(s.since)}.`,
        });
      }
    }
  }

  const i = input.iceTime;
  if (i) {
    if (i.downSince && ago(i.downSince, now) >= GRACE.iceDown) {
      out.push({
        key: "ice.down",
        since: i.downSince,
        title: "Hockey times aren't updating",
        body: `ice-time hasn't answered since ${at(i.downSince)}. Check that its container is running.`,
      });
    } else if (!i.downSince) {
      const poll = (i.pollMinutes ?? 30) * MIN;
      if (i.sources && i.newestReadAt && ago(i.newestReadAt, now) >= 3 * poll + 10 * MIN) {
        out.push({
          key: "ice.stuck",
          since: i.newestReadAt,
          title: "Hockey times aren't updating",
          body: `ice-time hasn't read a schedule since ${at(i.newestReadAt)}. Restarting its container should start it again.`,
        });
      } else if (i.failing && i.failing > 0) {
        const since = i.failingSince ?? i.failingSeen;
        if (since && ago(since, now) >= Math.max(GRACE.iceFailing, 2 * poll)) {
          out.push({
            key: "ice.failing",
            since,
            title: "Hockey times may be out of date",
            body: `ice-time can't read ${i.failing} of ${i.sources ?? i.failing} schedules; the last good read was ${at(since)}. Its settings page shows which.`,
          });
        }
      }
    }
  }
  return out;
}

export type Alert = { since: string; notifiedAt: string; title: string };
const REMIND_MS = 24 * 3_600_000;

function fixedTitle(key: string): string {
  if (key.startsWith("xbox")) return "Xbox time is being recorded again";
  if (key.startsWith("steam")) return "Steam time is being recorded again";
  if (key.startsWith("ice")) return "Hockey times are updating again";
  return "Game time is updating again";
}

/**
 * What to tell, given the problems open before and now: a new one once, a
 * reminder each day it lasts, and "working again" when it clears, unless it
 * only turned into another problem in the same area (just told) or can't be
 * seen right now (hiddenBy).
 */
export function alertChanges(
  open: Record<string, Alert>,
  problems: ServiceProblem[],
  now: Date,
): { next: Record<string, Alert>; tell: { title: string; body: string }[] } {
  const next: Record<string, Alert> = {};
  const tell: { title: string; body: string }[] = [];
  for (const p of problems) {
    const had = open[p.key];
    if (!had) {
      tell.push({ title: p.title, body: p.body });
      next[p.key] = { since: p.since, notifiedAt: now.toISOString(), title: p.title };
    } else if (now.getTime() - new Date(had.notifiedAt).getTime() >= REMIND_MS) {
      tell.push({ title: `Still: ${p.title.charAt(0).toLowerCase()}${p.title.slice(1)}`, body: p.body });
      next[p.key] = { ...had, notifiedAt: now.toISOString() };
    } else {
      next[p.key] = had;
    }
  }
  const hidden = hiddenBy(problems.map((p) => p.key));
  for (const [key, had] of Object.entries(open)) {
    if (next[key]) continue;
    if (hidden(key)) {
      next[key] = had;
      continue;
    }
    if (problems.some((p) => areaOf(p.key) === areaOf(key))) continue;
    tell.push({
      title: fixedTitle(key),
      body: `Fixed at ${clockText(now.toISOString(), now)}. It had been out since ${clockText(had.since, now)}.`,
    });
  }
  return { next, tell };
}
