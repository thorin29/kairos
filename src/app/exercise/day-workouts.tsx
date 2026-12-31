"use client";

import { useState, useTransition } from "react";
import { PRIMARY_BTN, SECONDARY_BTN } from "./buttons";
import { SportEditModal } from "./sport-edit";
import { ChevronRightIcon } from "@/components/icons";
import { confirmSportWorkout, declineSportWorkout, setSportPlaying } from "@/lib/actions/sport";
import type { DaySport } from "@/lib/sport/day";
import type { TrackedItem } from "@/lib/workouts/tracked-count";
import type { LateWorkoutCard } from "@/lib/workouts/late-cards";

/**
 * A day's workouts as blocks (v0.744): the planned workout and each sport
 * event from the calendar are separate workouts, listed in time order. The
 * list shows while two or more are on the day; each opens its own page.
 */

/** Workout type colours, as on Weekly training. */
export const BLOCK_COLOR = { plan: "#4f46e5", sport: "#65a30d", cardio: "#0ea5e9" } as const;

export type DayBlock =
  | {
      kind: "plan";
      /** "plan", or "prog:<id>" for one program's workout when two run (v0.749). */
      key: string;
      time: number | null;
      program?: { id: string; name: string; parts: string[]; doneCount: number; total: number; done: boolean; skipped: boolean };
    }
  | { kind: "sport"; key: string; time: number; sport: DaySport }
  /** A walk, run, ruck or hike tracked in the app (v0.813): done, nothing to open. */
  | { kind: "tracked"; key: string; time: number | null; item: TrackedItem };

export function timeText(m: number): string {
  const h = Math.floor(m / 60) % 24;
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Timed blocks by time; a block without a time after them, in the order given. */
export function orderBlocks(blocks: DayBlock[]): DayBlock[] {
  return blocks
    .map((b, i) => ({ b, i }))
    .sort((x, y) => {
      const a = x.b.time;
      const c = y.b.time;
      if (a == null && c == null) return x.i - y.i;
      if (a == null) return 1;
      if (c == null) return -1;
      return a - c || x.i - y.i;
    })
    .map((x) => x.b);
}

function Chip({ children, positive = true }: { children: React.ReactNode; positive?: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        positive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-ground text-muted"
      }`}
    >
      {children}
    </span>
  );
}

/** Today's workouts: one card per workout, in time order. */
export function DayWorkoutsList({
  userId,
  dateISO,
  blocks,
  plan,
  future = false,
  onOpen,
  onChanged,
}: {
  userId: string;
  dateISO: string;
  blocks: DayBlock[];
  plan: { title: string; parts: string[]; done: number; total: number };
  /** A day still to come: a preview, no progress (v0.751). */
  future?: boolean;
  onOpen: (key: string) => void;
  onChanged: () => void;
}) {
  const [, start] = useTransition();
  return (
    <div className="space-y-3">
      {blocks.map((b) =>
        b.kind === "tracked" ? (
          <div
            key={b.key}
            className="rounded-xl border border-hairline bg-surface px-4 py-3"
            style={{ borderLeft: `5px solid ${BLOCK_COLOR.cardio}` }}
          >
            {b.time != null && <p className="tabular text-xs font-semibold text-muted">{timeText(b.time)} · tracked</p>}
            <p className="mt-0.5 font-display text-lg font-semibold">{b.item.label}</p>
            <p className="tabular text-sm text-muted">
              {[b.item.distance, b.item.minutes != null ? `${b.item.minutes} min` : null].filter(Boolean).join(" · ") || "Logged"}
            </p>
            <div className="mt-2">
              <Chip>Complete</Chip>
            </div>
          </div>
        ) : b.kind === "plan" ? (
          <div
            key={b.key}
            className="rounded-xl border border-hairline bg-surface px-4 py-3"
            style={{ borderLeft: `5px solid ${BLOCK_COLOR.plan}` }}
          >
            {b.time != null && <p className="tabular text-xs font-semibold text-muted">{timeText(b.time)}</p>}
            <button type="button" onClick={() => onOpen(b.key)} className="mt-0.5 flex w-full items-center gap-3 text-left">
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-semibold">{b.program?.name ?? plan.title}</span>
                <span className="block text-xs text-muted">{(b.program?.parts ?? plan.parts).join(" · ")}</span>
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
            </button>
            {future ? null : b.program?.skipped ? (
              <div className="mt-2">
                <Chip positive={false}>Skipped</Chip>
              </div>
            ) : (b.program ? b.program.done : plan.done >= plan.total && plan.total > 0) ? (
              <div className="mt-2">
                <Chip>Complete</Chip>
              </div>
            ) : b.program ? (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-hairline" aria-hidden>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${b.program.total ? (b.program.doneCount / b.program.total) * 100 : 0}%` }} />
                </div>
                <span className="tabular text-xs text-muted">
                  {b.program.doneCount} of {b.program.total} done
                </span>
              </div>
            ) : plan.total === 0 ? null : (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-hairline" aria-hidden>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(plan.done / plan.total) * 100}%` }} />
                </div>
                <span className="tabular text-xs text-muted">
                  {plan.done} of {plan.total} done
                </span>
              </div>
            )}
          </div>
        ) : (
          <div
            key={b.key}
            className="rounded-xl border border-hairline bg-surface px-4 py-3"
            style={{ borderLeft: `5px solid ${BLOCK_COLOR.sport}` }}
          >
            <p className="tabular text-xs font-semibold text-muted">
              {b.sport.startLabel} – {b.sport.endLabel} · from calendar
            </p>
            <button type="button" onClick={() => onOpen(b.key)} className="mt-0.5 flex w-full items-center gap-3 text-left">
              <span className="min-w-0 flex-1 font-display text-lg font-semibold">{b.sport.title}</span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
            </button>
            {b.sport.state === "went" ? (
              <div className="mt-1.5">
                <Chip>Logged · {b.sport.minutes} min</Chip>
              </div>
            ) : b.sport.state === "skipped" ? (
              <div className="mt-1.5">
                <Chip positive={false}>{b.sport.ended ? <>Didn&rsquo;t play</> : "Not playing"}</Chip>
              </div>
            ) : !b.sport.ended ? (
              // Not playing, said before the game (0.922.0).
              <div className="mt-2 flex items-center gap-2">
                <span className="flex-1 text-sm text-muted">Playing</span>
                <button
                  type="button"
                  className={`${SECONDARY_BTN} h-9`}
                  onClick={() =>
                    start(async () => {
                      await setSportPlaying(b.sport.eventId, userId, dateISO, false);
                      onChanged();
                    })
                  }
                >
                  Not playing
                </button>
              </div>
            ) : (
              <div className="mt-2 flex items-center gap-2">
                <span className="flex-1 text-sm">Did you play?</span>
                <button
                  type="button"
                  className={`${SECONDARY_BTN} h-9`}
                  onClick={() =>
                    start(async () => {
                      await declineSportWorkout(b.sport.eventId, userId, dateISO);
                      onChanged();
                    })
                  }
                >
                  No
                </button>
                <button
                  type="button"
                  className={`${PRIMARY_BTN} h-9`}
                  onClick={() =>
                    start(async () => {
                      await confirmSportWorkout(b.sport.eventId, userId, dateISO);
                      onChanged();
                    })
                  }
                >
                  Yes
                </button>
              </div>
            )}
          </div>
        ),
      )}
    </div>
  );
}

/** A sport's own page (v0.744): playing or did you play, its time, how it felt, and its
 *  own warm-up (passed in, so the day page keeps its warm-up row). */
export function SportPanel({
  userId,
  dateISO,
  sport,
  warmup,
  onChanged,
}: {
  userId: string;
  dateISO: string;
  sport: DaySport;
  warmup: React.ReactNode;
  onChanged: () => void;
}) {
  const [, start] = useTransition();
  const [editing, setEditing] = useState(false);
  // Answered No (v0.875): settled, not still asking. Change opens the question
  // again; the warm-up goes with the game.
  const [changing, setChanging] = useState(false);
  const declined = sport.state === "skipped" && !changing;
  const setPlaying = (playing: boolean) =>
    start(async () => {
      await setSportPlaying(sport.eventId, userId, dateISO, playing);
      setChanging(false);
      onChanged();
    });
  return (
    <div className="space-y-4">
      <div>
        <p className="tabular text-xs font-semibold uppercase tracking-widest text-muted">
          {sport.startLabel} – {sport.endLabel} · from calendar
        </p>
        <h3 className="mt-1 font-display text-xl font-semibold">{sport.title}</h3>
      </div>
      {declined && (
        <div className="flex items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-2.5">
          <span className="flex-1 text-sm text-muted">{sport.ended ? <>You didn&rsquo;t play</> : "Not playing"}</span>
          {sport.ended ? (
            <button type="button" onClick={() => setChanging(true)} className="text-sm font-semibold text-accent hover:underline">
              Change
            </button>
          ) : (
            <button type="button" onClick={() => setPlaying(true)} className="text-sm font-semibold text-accent hover:underline">
              Playing
            </button>
          )}
        </div>
      )}
      {/* Before the game (0.922.0): Not playing, which a "No" afterwards also is. */}
      {!declined && !sport.ended && sport.state === "open" && (
        <div className="flex items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-2.5">
          <span className="flex-1 text-sm">Playing</span>
          <button type="button" className={`${SECONDARY_BTN} h-9`} onClick={() => setPlaying(false)}>
            Not playing
          </button>
        </div>
      )}
      {!declined && (sport.ended || sport.state !== "open") && (
      <section className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-widest text-muted">Did you play?</h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={sport.state === "went"}
            className={sport.state === "went" ? PRIMARY_BTN : SECONDARY_BTN}
            onClick={() =>
              sport.state !== "went" &&
              start(async () => {
                await confirmSportWorkout(sport.eventId, userId, dateISO);
                onChanged();
              })
            }
          >
            Yes, I played
          </button>
          <button
            type="button"
            aria-pressed={sport.state === "skipped"}
            disabled={sport.state === "went"}
            className={`${sport.state === "skipped" ? PRIMARY_BTN : SECONDARY_BTN} disabled:opacity-50`}
            onClick={() =>
              start(async () => {
                await declineSportWorkout(sport.eventId, userId, dateISO);
                setChanging(false);
                onChanged();
              })
            }
          >
            No
          </button>
        </div>
      </section>
      )}
      {sport.state === "went" && sport.sessionId && (
        <section className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted">Time and how it felt</h4>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left hover:border-accent"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{sport.minutes} min</span>
              <span className="block text-xs text-muted">{sport.effort ? sport.effort.toLowerCase().replace("_", " ") : "How did it feel?"}</span>
            </span>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
          </button>
        </section>
      )}
      {!declined && (
        <section className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted">Warm-up</h4>
          {warmup}
        </section>
      )}
      {editing && sport.sessionId && (
        <SportEditModal
          userId={userId}
          title={sport.title}
          sport={{ sessionId: sport.sessionId, minutes: sport.minutes, flexTime: sport.flexTime, effort: sport.effort, hurt: sport.hurt }}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onChanged();
          }}
        />
      )}
    </div>
  );
}


/** "Mon Dec 21", as the app writes it. */
const lateDayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  return `${part({ weekday: "short" })} ${part({ month: "short" })} ${part({ day: "numeric" })}`;
};

/**
 * Missed workouts (0.882.0): each its own entry above today's, tinted red,
 * opening that day to log it late. Skip clears it for good.
 */
export function LateWorkoutCards({
  cards,
  onOpen,
  onSkip,
}: {
  cards: readonly LateWorkoutCard[];
  onOpen: (dateISO: string) => void;
  onSkip: (dateISO: string) => void;
}) {
  if (cards.length === 0) return null;
  return (
    <div className="space-y-3">
      {cards.map((c) => (
        <div
          key={c.date}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/40"
          style={{ borderLeft: "5px solid rgb(185 28 28)" }}
        >
          <p className="text-xs font-semibold text-red-700 dark:text-red-400">
            {lateDayLabel(c.date)} · {c.finished ? "logged late" : "logging late"}
          </p>
          <button type="button" onClick={() => onOpen(c.date)} className="mt-0.5 flex w-full items-center gap-3 text-left">
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg font-semibold">{c.title}</span>
              {c.parts.length > 0 && <span className="block text-xs text-muted">{c.parts.join(" · ")}</span>}
            </span>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
          </button>
          {/* Done late (0.924.0): kept on the day it was done, red with Logged. */}
          {c.finished ? (
            <div className="mt-1.5">
              <Chip>Logged</Chip>
            </div>
          ) : (
          <div className="mt-2 flex items-center gap-3">
            {c.total > 0 && (
              <>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-red-100 dark:bg-red-900/40" aria-hidden>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(c.done / c.total) * 100}%` }} />
                </div>
                <span className="tabular text-xs text-muted">
                  {c.done} of {c.total} done
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => onSkip(c.date)}
              className="ml-auto inline-flex h-8 items-center rounded-full px-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/40"
            >
              Skip
            </button>
          </div>
          )}
        </div>
      ))}
    </div>
  );
}
