import { clockText, type ServicePart, type ServiceProblem } from "@/lib/services-eval";
import type { servicesNow } from "@/lib/services";

type Now = Awaited<ReturnType<typeof servicesNow>>;
type Row = { name: string; status: "ok" | "problem" | "watch" | "off"; state: string; detail: string };

/** One line per service, for the page and for Copy summary (0.880.0). */
export function serviceRows(s: Now, now: Date): Row[] {
  const at = (iso: string | null) => (iso ? clockText(iso, now) : "earlier");
  const open = (key: string) => s.problems.some((p: ServiceProblem) => p.key === key);
  const rows: Row[] = [];
  const c = s.collector;

  if (!s.collectorExpected) {
    rows.push({ name: "Game collector", status: "off", state: "Not set up", detail: "" });
  } else if (!c) {
    rows.push({ name: "Game collector", status: "watch", state: "Never reported", detail: "Nothing has arrived since this was added." });
  } else {
    const silent = open("collector.silent");
    rows.push({
      name: "Game collector",
      status: silent ? "problem" : "ok",
      state: silent ? "Not reporting" : "Reporting",
      detail: `${c.version ? `v${c.version} · ` : ""}last report ${at(c.at)}`,
    });
    const part = (name: string, p: ServicePart | null, key: string | null, words: Record<string, string>) => {
      if (silent) return rows.push({ name, status: "watch", state: "Unknown", detail: "Waiting for the collector" });
      if (!p) return rows.push({ name, status: "watch", state: "Unknown", detail: "Collector 5.7.0 or later reports this" });
      if (p.state === "off") return rows.push({ name, status: "off", state: "Not set up", detail: "" });
      if (p.state === "ok") return rows.push({ name, status: "ok", state: "OK", detail: "" });
      rows.push({
        name,
        status: key && open(key) ? "problem" : "watch",
        state: words[p.state] ?? p.state,
        detail: `since ${at(p.since)}${p.error ? ` · ${p.error}` : ""}`,
      });
    };
    part("Home Assistant", c.ha, "collector.ha", { down: "Can't reach it" });
    part("Xbox integration", c.xbox, c.xbox?.state === "frozen" ? "xbox.frozen" : "xbox.down", {
      frozen: "Stopped updating",
      down: "Unavailable",
    });
    part("Steam", c.steam, "steam.failing", { failing: "Not answering" });
  }

  const i = s.iceTime;
  if (!s.iceTimeExpected) {
    rows.push({ name: "ice-time", status: "off", state: "Not set up", detail: "" });
  } else if (!i) {
    rows.push({ name: "ice-time", status: "watch", state: "Not checked yet", detail: "Checked every 5 minutes" });
  } else if (i.downSince) {
    rows.push({ name: "ice-time", status: open("ice.down") ? "problem" : "watch", state: "Not answering", detail: `since ${at(i.downSince)}` });
  } else {
    const bad = open("ice.stuck") || open("ice.failing");
    const failing = i.failing ?? 0;
    rows.push({
      name: "ice-time",
      status: bad ? "problem" : failing > 0 ? "watch" : "ok",
      state: open("ice.stuck") ? "Stopped reading" : failing > 0 ? `${failing} of ${i.sources ?? failing} schedules failing` : "OK",
      detail: [
        i.version ? `v${i.version}` : null,
        i.sources != null ? `${i.sources} schedule${i.sources === 1 ? "" : "s"}` : "update ice-time to 0.1.4 for schedule checks",
        i.newestReadAt ? `last read ${at(i.newestReadAt)}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    });
  }
  return rows;
}

const tone: Record<Row["status"], string> = {
  ok: "text-green-700",
  problem: "font-semibold text-red-700",
  watch: "text-amber-700",
  off: "text-muted",
};

export function ConnectedServices({
  rows,
  card,
  history,
}: {
  rows: Row[];
  card: string;
  /** 0.881.0: problems over the last 90 days, newest first. */
  history: { span: string; text: string; open: boolean }[];
}) {
  return (
    <section className={card}>
      <h2 className="text-lg font-semibold">Connected services</h2>
      <p className="mt-1 text-sm text-muted">
        Checked every 5 minutes. Admins get a notification when one needs fixing, and again when it&apos;s working.
      </p>
      <ul className="mt-3 divide-y divide-hairline">
        {rows.map((r) => (
          <li key={r.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2 text-sm">
            <span className="font-medium">{r.name}</span>
            <span className="text-right">
              <span className={tone[r.status]}>{r.state}</span>
              {r.detail && <span className="ml-2 text-muted">{r.detail}</span>}
            </span>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 text-sm font-semibold">Recent problems</h3>
      {history.length === 0 ? (
        <p className="mt-1 text-sm text-muted">None in the last 90 days.</p>
      ) : (
        <ul className="mt-2 space-y-1 text-sm">
          {history.map((e, i) => (
            <li key={i}>
              <span className={`tabular ${e.open ? "font-semibold text-red-700" : "text-muted"}`}>{e.span}</span> · {e.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
