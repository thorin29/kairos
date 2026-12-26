"use client";

import { useEffect, useRef, useState, useTransition, type ReactElement } from "react";
import { loadGameWeekAction } from "@/lib/actions/games";
import type { GameWeek, GameWeekDay, GameWeekSession } from "@/lib/queries/game-week";
import { Card } from "@/components/ui";
import { Avatar } from "@/components/avatar";
import type { GameMonitorRow } from "@/lib/queries/game-monitor";

const XBOX_GREEN = "#107C10";

function hhmm(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function GBadge() {
  return (
    <span
      className="flex h-4 w-4 items-center justify-center rounded-full text-[0.6rem] font-bold text-white"
      style={{ backgroundColor: XBOX_GREEN }}
    >
      G
    </span>
  );
}

function WalletIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      style={{ color: XBOX_GREEN }}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Wallet"
    >
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}

function XboxLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" style={{ color: "#107C10" }} fill="currentColor" aria-label="Xbox">
      <path d="M4.102 21.033A11.947 11.947 0 0 0 12 24a11.96 11.96 0 0 0 7.902-2.967c1.877-1.912-4.316-8.709-7.902-11.417-3.582 2.708-9.779 9.505-7.898 11.417zm11.16-14.406c2.5 2.961 7.484 10.313 6.076 12.912A11.943 11.943 0 0 0 24 12.004a11.95 11.95 0 0 0-3.57-8.536s-.027-.02-.082-.038c-.063-.021-.152-.033-.264-.03-.786.024-2.36.968-4.823 3.226zM3.654 3.426c-.06.026-.087.046-.087.046A11.946 11.946 0 0 0 0 12.004c0 2.854.998 5.473 2.661 7.533-1.401-2.605 3.579-9.951 6.08-12.91C6.29 4.36 4.71 3.42 3.926 3.394c-.104-.006-.197.007-.272.032zM12 3.478c1.437-.858 2.837-1.442 3.987-1.687C14.78.664 13.435.283 12.001.283c-1.435 0-2.776.379-3.987 1.51 1.146.243 2.548.827 3.986 1.685z" />
    </svg>
  );
}

function SteamLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" style={{ color: "#1b2838" }} fill="currentColor" aria-label="Steam">
      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z" />
    </svg>
  );
}

/** The ROG Ally (the collector's "ally" source, v0.704): the Republic of Gamers
 *  mark from Simple Icons, like the Steam glyph, in its brand red. */
function RogLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" style={{ color: "#FF0029" }} fill="currentColor" aria-label="ROG Ally">
      <path d="M21.3906 5.5833c-1.3467.0115-3.4338.19541-5.9375.97657-1.6024.49851-3.916 2.74203-8.22459 6.90823-.56973.3204-2.67017-.8912-3.88085-1.461 0 0 1.9929 3.1699 2.70507 4.0957 1.06825 1.46 3.02735 2.3145 3.02735 2.3145-.17804-.1781-1.53019-1.6029-1.92188-2.4219-.24926-.3917.03418-.9624 1.95703-2.3867C10.86 12.3268 17.0569 7.09358 23.0391 5.66924c0 0-.601-.09488-1.6485-.08593V5.5833ZM24 7.7708c-2.0653.21366-4.06.81878-5.9473 1.70899C14.2783 11.2602 7.9043 15.8177 7.9043 15.8177c.28486.178.5706.3556.85546.498 3.06234 1.3531 7.58484 2.1716 8.43944 1.8867 2.3858-.7833 5.056-5.8026 5.875-8.1172 0 0-2.4933.9968-5.0215 2.1719-2.1009.9971-4.414 2.1368-4.414 2.1368l5.875-1.7813s-1.5676 3.7036-3.6328 4.1309c-2.0653.4273-5.6973-1.0332-5.6973-1.0332.2849-.2493 4.1302-3.0629 13.1035-6.73051.3917-.28487.6417-.74608.7129-1.20898V7.7708ZM0 11.2942c.35608.9615.8194 1.8525 1.35352 2.7071.64094.819 3.27477 1.4952 3.63086 1.5664C3.34638 14.4282 0 11.2942 0 11.2942Z" />
    </svg>
  );
}

/** The collector's per-friend sources, in display order. A value not listed
 *  here (a future source) draws nothing rather than breaking the row. */
const PLATFORMS: { key: string; label: string; Icon: () => ReactElement }[] = [
  { key: "xbox", label: "Xbox", Icon: XboxLogo },
  { key: "steam", label: "Steam", Icon: SteamLogo },
  { key: "ally", label: "ROG Ally", Icon: RogLogo },
];

function PlatformIcons({ platforms }: { platforms: string[] }) {
  const known = PLATFORMS.filter((p) => Array.isArray(platforms) && platforms.includes(p.key));
  if (known.length === 0) return null;
  return (
    <span className="flex shrink-0 items-center gap-1" title={known.map((p) => p.label).join(" + ")}>
      {known.map(({ key, label, Icon }) => (
        <span key={key} title={label} className="flex">
          <Icon />
        </span>
      ))}
    </span>
  );
}

function StatusChips({ r }: { r: GameMonitorRow }) {
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
      {r.gamerscore != null && (
        <span className="flex items-center gap-1.5" title="Gamerscore">
          <GBadge />
          <span className="tabular">{r.gamerscore.toLocaleString()}</span>
        </span>
      )}
      {r.hasGamePass && (
        <span className="rounded-full bg-accent/10 px-2 py-0.5 font-medium text-accent">
          Game Pass
        </span>
      )}
      {r.msBalance && (
        <span className="flex items-center gap-1.5" title="Wallet balance">
          <WalletIcon />
          <span className="tabular">{r.msBalance}</span>
        </span>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="tabular text-lg font-semibold">{value}</div>
      <div className="text-[0.65rem] uppercase tracking-widest text-muted">{label}</div>
    </div>
  );
}

function TopGames({ r }: { r: GameMonitorRow }) {
  if (r.games.length === 0) return null;
  return (
    <div className="mt-4 border-t border-hairline pt-3">
      <div className="mb-2 text-[0.65rem] font-semibold uppercase tracking-widest text-muted">
        Top games this week
      </div>
      <div className="space-y-1.5">
        {r.games.map((g) => (
          <div key={g.game} className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate">{g.game}</span>
            <span className="tabular shrink-0 text-muted">{hhmm(g.minutes)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Overlay({ row, onClose }: { row: GameMonitorRow; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-ground"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="mx-auto min-h-full w-full max-w-3xl bg-surface p-5 sm:my-6 sm:min-h-0 sm:rounded-2xl sm:border sm:border-hairline sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <Avatar
            name={row.name}
            color={row.color}
            avatarPath={row.avatarPath}
            avatarPosition={row.avatarPosition}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-semibold">{row.name}</span>
              <PlatformIcons platforms={row.platforms} />
            </div>
            <StatusChips r={row} />
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-full p-1 text-muted hover:bg-hairline/60"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <Stat label="Today" value={hhmm(row.today)} />
          <Stat label="This week" value={hhmm(row.week)} />
          <Stat label="This month" value={hhmm(row.month)} />
        </div>

        <WeekBrowser row={row} />
      </div>
    </div>
  );
}

export function GameCards({ rows }: { rows: GameMonitorRow[] }) {
  const [selected, setSelected] = useState<GameMonitorRow | null>(null);

  return (
    <>
      <div className="space-y-4">
        {rows.map((r) => (
          <button
            key={r.userId}
            type="button"
            onClick={() => setSelected(r)}
            className="block w-full text-left transition hover:opacity-90"
          >
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <Avatar
                  name={r.name}
                  color={r.color}
                  avatarPath={r.avatarPath}
                  avatarPosition={r.avatarPosition}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">{r.name}</span>
                    <PlatformIcons platforms={r.platforms} />
                  </div>
                  <StatusChips r={r} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Stat label="Today" value={hhmm(r.today)} />
                <Stat label="This week" value={hhmm(r.week)} />
                <Stat label="This month" value={hhmm(r.month)} />
              </div>

              <TopGames r={r} />
            </Card>
          </button>
        ))}
      </div>

      {selected && <Overlay row={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

/* ------------------------------------------------------------------------
 * Past weeks and sessions (v0.904): the person's view steps back a week at a
 * time (arrows, a swipe on the chart, or ← →); tapping a day shows its
 * sessions with start and end times (collector 5.9.0+), else its games.
 */

/** A colour per game, the same for the whole week (no teal). */
const GAME_COLORS = ["#534AB7", "#D85A30", "#BA7517", "#D4537E", "#378ADD", "#639922", "#993556", "#5E5E5E"];

/** "9:00 – 10:30 am", "11:30 am – 1:05 pm", in this device's time zone. A
 *  session cut at screen time (0.904.4) shows the window the game was open
 *  (to `openEnd`); one sent before that, only when it opened. */
function sessionTimes(x: GameWeekSession): string {
  if (x.capped && x.openEnd) return spanLabel(x.start, x.openEnd, false);
  if (x.capped) return `from ${spanLabel(x.start, x.start, true).replace(/ – now$/, "")}`;
  return spanLabel(x.start, x.end, x.live);
}

function spanLabel(startIso: string, endIso: string, live: boolean): string {
  const f = (iso: string) => {
    const d = new Date(iso);
    const h = d.getHours();
    return { t: `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`, ap: h < 12 ? "am" : "pm" };
  };
  const a = f(startIso);
  if (live) return `${a.t} ${a.ap} – now`;
  const b = f(endIso);
  return a.ap === b.ap ? `${a.t} – ${b.t} ${b.ap}` : `${a.t} ${a.ap} – ${b.t} ${b.ap}`;
}

const SOURCE_LABEL: Record<string, string> = { xbox: "Xbox", steam: "Steam", ally: "Ally" };

/** Minutes after local midnight of `dateIso`, clamped to the day. */
function dayMinute(iso: string, dateIso: string): number {
  const d = new Date(iso);
  const [y, m, day] = dateIso.split("-").map(Number);
  const midnight = new Date(y, m - 1, day).getTime();
  return Math.max(0, Math.min(1440, (d.getTime() - midnight) / 60000));
}

function DayDetail({ day, colorOf }: { day: GameWeekDay; colorOf: (g: string) => string }) {
  const long = new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  return (
    <div className="mt-4 border-t border-hairline pt-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">{long}</span>
        <span className="tabular text-muted">{hhmm(day.minutes)}</span>
      </div>
      {day.sessions.length > 0 ? (
        <>
          <div className="relative mt-3 h-5 overflow-hidden rounded bg-hairline/50" aria-hidden="true">
            {day.sessions.map((x: GameWeekSession, i) => {
              const a = dayMinute(x.start, day.date);
              // A cut session: the whole window it was open, striped, as which
              // minutes were play isn't known (0.904.4).
              const open = x.capped && x.openEnd;
              const b = dayMinute(open ? x.openEnd! : x.end, day.date);
              const c = colorOf(x.game);
              return (
                <div
                  key={i}
                  className="absolute inset-y-0 rounded-sm"
                  style={{
                    left: `${(a / 1440) * 100}%`,
                    width: `max(3px, ${((b - a) / 1440) * 100}%)`,
                    ...(open
                      ? { backgroundImage: `repeating-linear-gradient(135deg, ${c} 0 3px, transparent 3px 7px)`, boxShadow: `inset 0 0 0 1px ${c}` }
                      : { backgroundColor: c }),
                  }}
                />
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[0.6rem] text-muted" aria-hidden="true">
            <span>12a</span>
            <span>6a</span>
            <span>12p</span>
            <span>6p</span>
            <span>12a</span>
          </div>
          <ul className="mt-2 divide-y divide-hairline">
            {day.sessions.map((x, i) => (
              <li key={i} className="flex items-start gap-3 py-2 text-sm">
                <span className="tabular w-32 shrink-0 text-muted sm:w-40">{sessionTimes(x)}</span>
                <span className="flex min-w-0 flex-1 items-start gap-2">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: colorOf(x.game) }} />
                  <span className="min-w-0">
                    <span className="block truncate">{x.game}</span>
                    {/* The device, and for a cut session what was counted (0.904.4), under the name. */}
                    <span className="block text-xs text-muted">
                      {[
                        x.source ? (SOURCE_LABEL[x.source] ?? x.source) : null,
                        x.capped ? (x.openEnd ? `open, ${hhmm(x.minutes)} counted` : "cut at screen time") : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </span>
                <span className="tabular shrink-0 text-muted">{hhmm(x.minutes)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : day.games.length > 0 ? (
        <>
          <ul className="mt-2 space-y-1.5">
            {day.games.map((g) => (
              <li key={g.game} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{g.game}</span>
                <span className="tabular shrink-0 text-muted">{hhmm(g.minutes)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">No start and end times for this day.</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">No games.</p>
      )}
    </div>
  );
}

function WeekBrowser({ row }: { row: GameMonitorRow }) {
  const [offset, setOffset] = useState(0);
  const [week, setWeek] = useState<GameWeek | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const swipeFrom = useRef<number | null>(null);

  useEffect(() => {
    let live = true;
    start(async () => {
      const w = await loadGameWeekAction(row.userId, offset).catch(() => null);
      if (!live || !w) return;
      setWeek(w);
      // The day shown: the latest with game time, else the week's last day so far.
      const withTime = [...w.days].reverse().find((d) => d.minutes > 0);
      setPicked(withTime?.date ?? null);
    });
    return () => {
      live = false;
    };
  }, [row.userId, offset]);

  const move = (dir: -1 | 1) => {
    if (!week) return;
    if (dir === -1 && week.older) setOffset((o) => o + 1);
    if (dir === 1 && week.newer) setOffset((o) => Math.max(0, o - 1));
  };

  if (!week) return <div className="mt-6 h-64 animate-pulse rounded-xl bg-hairline/40" />;
  const order = [...new Set([...week.games.map((g) => g.game), ...week.days.flatMap((d) => d.sessions.map((x) => x.game))])];
  const colorOf = (g: string) => GAME_COLORS[Math.max(0, order.indexOf(g)) % GAME_COLORS.length];
  const max = Math.max(1, ...week.days.map((d) => d.minutes));
  const day = week.days.find((d) => d.date === picked) ?? null;
  const diff = week.total - week.previous;

  return (
    <div className={`mt-6 border-t border-hairline pt-4 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[0.65rem] font-semibold uppercase tracking-widest text-muted">{week.label}</div>
          {week.label !== week.range && <div className="text-xs text-muted">{week.range}</div>}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous week"
            disabled={!week.older}
            onClick={() => move(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-hairline/60 disabled:opacity-30"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next week"
            disabled={!week.newer}
            onClick={() => move(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-hairline/60 disabled:opacity-30"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <Stat label="Week" value={hhmm(week.total)} />
        <Stat label="Daily average" value={hhmm(week.average)} />
        <Stat label="Vs week before" value={diff === 0 ? "Same" : `${diff > 0 ? "+" : "−"}${hhmm(Math.abs(diff))}`} />
      </div>

      <div
        role="group"
        aria-label={`Game time by day, ${week.range}. Swipe or use the arrow keys for other weeks.`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            move(-1);
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            move(1);
          }
        }}
        onPointerDown={(e) => {
          swipeFrom.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const from = swipeFrom.current;
          swipeFrom.current = null;
          if (from === null) return;
          const dx = e.clientX - from;
          // Swipe right for the week before, left for the week after.
          if (Math.abs(dx) > 40) move(dx > 0 ? -1 : 1);
        }}
        className="mt-4 touch-pan-y select-none outline-none"
      >
        <div className="flex h-40 items-end gap-2">
          {week.days.map((d) => {
            const on = d.date === picked;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setPicked(d.date)}
                aria-pressed={on}
                aria-label={`${d.label} ${hhmm(d.minutes)}`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
              >
                {d.minutes > 0 && <span className="tabular text-[0.6rem] text-muted">{hhmm(d.minutes)}</span>}
                <span
                  className={`w-full rounded-t ${on ? "ring-2 ring-offset-2 ring-offset-surface" : ""}`}
                  style={{
                    height: `${(d.minutes / max) * 100}%`,
                    minHeight: d.minutes > 0 ? 4 : 0,
                    backgroundColor: XBOX_GREEN,
                    opacity: picked && !on ? 0.55 : 1,
                    ...(on ? ({ "--tw-ring-color": XBOX_GREEN } as React.CSSProperties) : {}),
                  }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-1 flex gap-2">
          {week.days.map((d) => (
            <div key={d.date} className={`flex-1 text-center text-[0.65rem] ${d.date === picked ? "font-semibold text-ink" : "text-muted"}`}>
              {d.label}
            </div>
          ))}
        </div>
      </div>

      {day && <DayDetail day={day} colorOf={colorOf} />}

      {week.games.length > 0 && (
        <div className="mt-4 border-t border-hairline pt-3">
          <div className="mb-2 text-[0.65rem] font-semibold uppercase tracking-widest text-muted">Top games</div>
          <div className="space-y-1.5">
            {week.games.map((g) => (
              <div key={g.game} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: colorOf(g.game) }} />
                  <span className="truncate">{g.game}</span>
                </span>
                <span className="tabular shrink-0 text-muted">{hhmm(g.minutes)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
