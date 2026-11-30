"use client";

import { useEffect, useState } from "react";
import type { SosView } from "@/lib/places/live-types";
import { canFind, openFinder, sosNow, useEmbed } from "./embed-context";

const RED = "#b91c1c";
const EFFECTS = [
  { key: "siren", label: "Siren" },
  { key: "strobe", label: "Flashlight" },
  { key: "flash", label: "Screen flash" },
  { key: "vibrate", label: "Vibrate" },
] as const;

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const ago = (iso: string | null) => {
  if (!iso) return null;
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`;
};

/**
 * An open SOS on Family map (v0.825): a red card above the map, only while
 * there is one. Follow them, open the app's finder (compass arrow), set off
 * the alarm on their phone (choose siren, flashlight, screen flash,
 * vibrate), keep the search going past the hour, or end it with Found.
 */
export function SosCards({ sos, onFollow }: { sos: SosView[]; onFollow: (userId: string) => void }) {
  if (sos.length === 0) return null;
  return (
    <div className="mb-3 space-y-2">
      {sos.map((s) => (
        <SosCard key={s.id} s={s} onFollow={onFollow} />
      ))}
    </div>
  );
}

function SosCard({ s, onFollow }: { s: SosView; onFollow: (userId: string) => void }) {
  const embed = useEmbed();
  const [panel, setPanel] = useState<null | "alarm" | "time" | "found">(null);
  const [fx, setFx] = useState<string[]>(EFFECTS.map((e) => e.key));
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [finder, setFinder] = useState(false);
  useEffect(() => setFinder(canFind()), []);

  const send = async (c: Parameters<typeof sosNow>[1], done: string) => {
    setBusy(true);
    const r = await sosNow(embed, c).catch(() => ({ error: "Couldn't send. Try again." }));
    setBusy(false);
    setMsg(r.error ?? done);
    if (!r.error) setPanel(null);
  };

  const facts = [
    `Started ${time(s.startedAt)}`,
    s.battery != null ? `battery ${s.battery}%` : null,
    s.floors != null && Math.abs(s.floors) >= 1
      ? `${Math.abs(Math.round(s.floors))} floor${Math.abs(Math.round(s.floors)) === 1 ? "" : "s"} ${s.floors > 0 ? "up" : "down"}`
      : s.climbFt != null && Math.abs(s.climbFt) >= 30
        ? `${Math.abs(s.climbFt)} ft ${s.climbFt > 0 ? "up" : "down"}`
        : null,
    s.until ? `searching until ${time(s.until)}` : "searching until found",
  ].filter(Boolean);
  const btn = "inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-3.5 text-sm font-medium hover:border-accent disabled:opacity-50";

  return (
    <section aria-label={`SOS from ${s.name}`} className="space-y-2.5 rounded-2xl border-2 bg-surface px-3.5 py-3" style={{ borderColor: RED }}>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white" style={{ backgroundColor: RED }}>
          SOS
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{s.silent ? `Silent SOS from ${s.name} — text, don't call` : `${s.name} needs help`}</p>
          <p className="truncate text-xs text-muted">
            {facts.join(" · ")}
            {s.lastAt ? ` · seen ${ago(s.lastAt)}` : ""}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={btn} onClick={() => onFollow(s.userId)}>
          Follow
        </button>
        {finder && (
          <button type="button" className={btn} onClick={() => openFinder(s.userId)}>
            Find
          </button>
        )}
        <button type="button" className={btn} onClick={() => setPanel(panel === "alarm" ? null : "alarm")} aria-expanded={panel === "alarm"}>
          Sound alarm
        </button>
        <button type="button" className={btn} onClick={() => setPanel(panel === "time" ? null : "time")} aria-expanded={panel === "time"}>
          More time
        </button>
        <button type="button" className={btn} onClick={() => setPanel(panel === "found" ? null : "found")} aria-expanded={panel === "found"}>
          Found
        </button>
      </div>

      {panel === "alarm" && (
        <div className="space-y-2 rounded-xl bg-ground/60 px-3 py-2.5">
          <p className="text-xs text-muted">On {s.name}&rsquo;s phone, even on silent:</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {EFFECTS.map((e) => (
              <label key={e.key} className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={fx.includes(e.key)}
                  onChange={(ev) => setFx(ev.target.checked ? [...fx, e.key] : fx.filter((k) => k !== e.key))}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                {e.label}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || fx.length === 0}
              onClick={() => send({ op: "alarm", userId: s.userId, effects: fx, stop: false }, "Alarm sent.")}
              className="inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: RED }}
            >
              Start alarm
            </button>
            <button type="button" disabled={busy} className={btn} onClick={() => send({ op: "alarm", userId: s.userId, effects: [], stop: true }, "Alarm stopped.")}>
              Stop alarm
            </button>
          </div>
        </div>
      )}
      {panel === "time" && (
        <div className="flex flex-wrap gap-2 rounded-xl bg-ground/60 px-3 py-2.5">
          <button type="button" disabled={busy} className={btn} onClick={() => send({ op: "extend", userId: s.userId, mode: "hour" }, "Another hour added.")}>
            Another hour
          </button>
          <button type="button" disabled={busy} className={btn} onClick={() => send({ op: "extend", userId: s.userId, mode: "found" }, "Searching until found.")}>
            Until found
          </button>
        </div>
      )}
      {panel === "found" && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-ground/60 px-3 py-2.5">
          <span className="text-sm">End the SOS for everyone?</span>
          <button type="button" disabled={busy} className={btn} onClick={() => send({ op: "found", userId: s.userId }, "Ended.")}>
            Yes, found
          </button>
        </div>
      )}
      {msg && <p className="text-xs text-muted">{msg}</p>}
    </section>
  );
}
