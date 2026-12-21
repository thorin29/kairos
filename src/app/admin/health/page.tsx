import { AdminBack } from "@/components/admin-back";
import Link from "next/link";
import { BUSY_PER_MIN } from "@/lib/health";
import { healthHistory, type HealthRange, type ServiceEvent } from "@/lib/health-store";
import { householdTz } from "@/lib/dates";
import { APP_VERSION } from "@/lib/version";
import { CopySummary } from "./copy-summary";
import { servicesNow } from "@/lib/services";
import { ConnectedServices, serviceRows } from "./services";

export const dynamic = "force-dynamic";

/** More refresh pushes than this in an hour looks like a loop (v0.872.1's was ~180). */
const SYNC_WARN_PER_HOUR = 30;

const time = (t: number) =>
  new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: householdTz() });
const hourLabel = (h: number) =>
  new Date(h * 3_600_000).toLocaleTimeString("en-US", { hour: "numeric", timeZone: householdTz() });
const dayLabel = (h: number) =>
  new Date(h * 3_600_000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: householdTz() });
type History = Awaited<ReturnType<typeof healthHistory>>;

/**
 * Health (v0.873): what the app has asked the server for, how long it took,
 * which phones are busiest, and every refresh push to phones with what set it
 * off. In memory since the server started; a restart starts it over. Built
 * after a refresh loop slowed the app for days unnoticed (v0.872.1).
 */
/** The page as plain text (v0.874), for Copy summary. */
function summaryOf(h: History, services: ReturnType<typeof serviceRows>, range: HealthRange): string {
  const span = range === "7d" ? "7 days" : "24 h";
  const bucket = range === "7d" ? dayLabel : hourLabel;
  const lines: string[] = [];
  lines.push(`Kairos ${APP_VERSION} · Health · last ${span} · server up since ${time(h.startedAt)} (copied ${time(Date.now())})`);
  lines.push("");
  lines.push("Connected services:");
  for (const r of services) lines.push(`  ${r.name}: ${r.state}${r.detail ? ` · ${r.detail}` : ""}`);
  if (h.services.length) {
    lines.push("Recent problems:");
    for (const e of h.services) lines.push(`  ${problemSpan(e)} · ${e.text}`);
  }
  lines.push("");
  lines.push(`Requests: ${h.hours.reduce((n, x) => n + x.requests, 0)} in ${span} · refresh pushes: ${h.hours.reduce((n, x) => n + x.syncs, 0)} · slow (1 s+): ${h.slow.length}`);
  lines.push("");
  lines.push(`By ${range === "7d" ? "day" : "hour"} (requests / pushes):`);
  for (const x of h.hours) if (x.requests || x.syncs) lines.push(`  ${bucket(x.hour)}: ${x.requests} / ${x.syncs}`);
  lines.push("");
  lines.push(`Phones (requests, ${span}):`);
  for (const d of h.devices) lines.push(`  ${d.personName}: ${d.requests}`);
  if (h.busy.length) {
    lines.push("");
    lines.push(`Over ${BUSY_PER_MIN} requests in a minute:`);
    for (const b of h.busy) lines.push(`  ${time(b.at)} · ${b.who}: mostly ${b.top}`);
  }
  lines.push("");
  lines.push("By request (count · avg · slowest · sent):");
  for (const p of h.paths.slice(0, 40)) lines.push(`  ${p.key.replace("/api/v1", "")}: ${p.count} · ${p.avgMs} ms · ${p.maxMs} ms · ${p.kb} KB`);
  if (h.slow.length) {
    lines.push("");
    lines.push("Slow requests:");
    for (const s of h.slow) lines.push(`  ${time(s.at)} · ${s.method} ${s.path.replace("/api/v1", "")} · ${s.ms} ms · ${s.status}`);
  }
  lines.push("");
  lines.push("Refresh pushes:");
  if (!h.syncs.length) lines.push("  none");
  for (const s of h.syncs.slice(0, 30)) lines.push(`  ${time(s.at)} · ${s.triggers || "unknown"}`);
  return lines.join("\n");
}

/** "Dec 20, 1:06 PM – 9:54 PM", or "… – now". */
function problemSpan(e: ServiceEvent): string {
  if (e.endedAt == null) return `${time(e.at)} – now`;
  const sameDay = new Date(e.at).toLocaleDateString("en-CA", { timeZone: householdTz() }) ===
    new Date(e.endedAt).toLocaleDateString("en-CA", { timeZone: householdTz() });
  const end = sameDay
    ? new Date(e.endedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: householdTz() })
    : time(e.endedAt);
  return `${time(e.at)} – ${end}`;
}

export default async function HealthPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const range: HealthRange = (await searchParams).range === "7d" ? "7d" : "24h";
  const h = await healthHistory(range, householdTz());
  const services = serviceRows(await servicesNow(), new Date());
  const span = range === "7d" ? "7 days" : "24 hours";
  const bucket = range === "7d" ? dayLabel : hourLabel;
  const lastHour = h.hours[h.hours.length - 1];
  const maxReq = Math.max(1, ...h.hours.map((x) => x.requests));
  // 0.881.0: a day's pushes against a day's worth of the hourly line.
  const loopy = h.hours.some((x) => x.syncs > SYNC_WARN_PER_HOUR * (range === "7d" ? 24 : 1));
  const totalReq = h.hours.reduce((n, x) => n + x.requests, 0);
  const totalSync = h.hours.reduce((n, x) => n + x.syncs, 0);
  const card = "rounded-2xl border border-hairline bg-surface p-5";
  const th = "py-1.5 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-muted";
  const td = "tabular py-1.5 pr-3 text-sm";

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-6 py-8">
      <AdminBack />
      <header className="mb-1 mt-5 border-b border-hairline pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight">Health</h1>
          <CopySummary text={summaryOf(h, services, range)} />
        </div>
        <p className="mt-2 text-muted">
          What the app asks the server for, and how fast. Kept 7 days, through restarts; service problems 90 days.
        </p>
        <div className="mt-3 inline-flex rounded-full border border-hairline bg-surface p-0.5 text-sm">
          {(["24h", "7d"] as const).map((r) => (
            <Link
              key={r}
              href={r === "24h" ? "/admin/health" : "/admin/health?range=7d"}
              className={`rounded-full px-3 py-1 ${range === r ? "bg-accent font-semibold text-on-accent" : "text-muted"}`}
            >
              {r === "24h" ? "Last 24 hours" : "Last 7 days"}
            </Link>
          ))}
        </div>
      </header>

      <ConnectedServices rows={services} card={card} history={h.services.map((e) => ({ span: problemSpan(e), text: e.text, open: e.endedAt == null }))} />

      <section className={card}>
        <h2 className="text-lg font-semibold">At a glance</h2>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className={h.busy.length > 0 ? "font-semibold text-red-700" : ""}>
            {h.busy.length > 0
              ? `${h.busy.length} time${h.busy.length === 1 ? "" : "s"} a phone made over ${BUSY_PER_MIN} requests in a minute (see below).`
              : `No phone has made over ${BUSY_PER_MIN} requests in a minute.`}
          </li>
          <li className={loopy ? "font-semibold text-red-700" : ""}>
            {loopy
              ? `Over ${SYNC_WARN_PER_HOUR} refresh pushes an hour: possibly a loop (see Refresh pushes).`
              : `Refresh pushes to phones: ${totalSync} in ${span}, ${lastHour?.syncs ?? 0} ${range === "7d" ? "today" : "this hour"}.`}
          </li>
          <li>
            Requests: {totalReq} in {span}, {lastHour?.requests ?? 0} {range === "7d" ? "today" : "this hour"}. Slow ones (over 1 s): {h.slow.length}
            {h.slow.length === 50 ? "+" : ""}.
          </li>
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-lg font-semibold">Requests by {range === "7d" ? "day" : "hour"}</h2>
        <div className="mt-3 space-y-1">
          {h.hours.map((x) => (
            <div key={x.hour} className="flex items-center gap-3 text-xs">
              <span className={`tabular shrink-0 text-right text-muted ${range === "7d" ? "w-24" : "w-12"}`}>{bucket(x.hour)}</span>
              <span className="relative h-2.5 flex-1 rounded-full bg-hairline">
                <span className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${(x.requests / maxReq) * 100}%` }} />
              </span>
              <span className="tabular w-14 shrink-0 text-right">{x.requests}</span>
              <span className={`tabular w-20 shrink-0 text-right ${x.syncs > SYNC_WARN_PER_HOUR * (range === "7d" ? 24 : 1) ? "font-semibold text-red-700" : "text-muted"}`}>
                {x.syncs} push{x.syncs === 1 ? "" : "es"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-semibold">Phones</h2>
        <p className="mt-1 text-sm text-muted">Requests in the last {span}, busiest first.</p>
        {h.devices.length === 0 ? (
          <p className="mt-3 text-sm text-muted">None yet.</p>
        ) : (
          <table className="mt-3 w-full">
            <thead>
              <tr>
                <th className={th}>Person</th>
                <th className={th}>Requests</th>
              </tr>
            </thead>
            <tbody>
              {h.devices.map((d) => (
                <tr key={d.id} className="border-t border-hairline">
                  <td className={td}>{d.personName}</td>
                  <td className={td}>{d.requests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {h.busy.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-semibold text-red-700">Over {BUSY_PER_MIN} requests in a minute</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {h.busy.map((b, i) => (
                <li key={i}>
                  <span className="tabular text-muted">{time(b.at)}</span> · {b.who}: mostly {b.top}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={card}>
        <h2 className="text-lg font-semibold">By request</h2>
        <p className="mt-1 text-sm text-muted">Last {span}, most asked first.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={th}>Request</th>
                <th className={th}>Count</th>
                <th className={th}>Avg</th>
                <th className={th}>Slowest</th>
                <th className={th}>Sent</th>
              </tr>
            </thead>
            <tbody>
              {h.paths.slice(0, 40).map((p) => (
                <tr key={p.key} className="border-t border-hairline">
                  <td className="py-1.5 pr-3 font-mono text-xs">{p.key.replace("/api/v1", "")}</td>
                  <td className={td}>{p.count}</td>
                  <td className={`${td} ${p.avgMs >= 1000 ? "font-semibold text-red-700" : ""}`}>{p.avgMs} ms</td>
                  <td className={td}>{p.maxMs} ms</td>
                  <td className={td}>{p.kb >= 1024 ? `${(p.kb / 1024).toFixed(1)} MB` : `${p.kb} KB`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-semibold">Slow requests</h2>
        <p className="mt-1 text-sm text-muted">Over 1 second, newest first (last 50).</p>
        {h.slow.length === 0 ? (
          <p className="mt-3 text-sm text-muted">None.</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm">
            {h.slow.map((s, i) => (
              <li key={i} className="tabular">
                <span className="text-muted">{time(s.at)}</span> · {s.method} <span className="font-mono text-xs">{s.path.replace("/api/v1", "")}</span> · {s.ms} ms
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h2 className="text-lg font-semibold">Refresh pushes</h2>
        <p className="mt-1 text-sm text-muted">
          Each time every phone was told to refresh, and the changes that set it off. A steady stream of these is a loop.
        </p>
        {h.syncs.length === 0 ? (
          <p className="mt-3 text-sm text-muted">None.</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm">
            {h.syncs.slice(0, 30).map((s, i) => (
              <li key={i}>
                <span className="tabular text-muted">{time(s.at)}</span> · {s.triggers || "unknown"}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
