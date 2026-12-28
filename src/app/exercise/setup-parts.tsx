"use client";

import { Select } from "@/components/select";

import { PRIMARY_BTN, SECONDARY_BTN } from "./buttons";
import type { WarmupRoutine } from "@/lib/workouts/warmup-library";
import { MUSCLE_GROUP_LABEL, type MuscleGroup } from "@/lib/workouts/catalog";
import {
  ENDURANCE_CARDIO,
  OTHER_ADDS,
  OTHER_LABEL,
  STRENGTH_GROUPS,
  enduranceIds,
  enduranceName,
  enduranceOf,
  hasItemKind,
  joinItems,
  joinOther,
  MAX_DAY_ADDS,
  otherItems,
  splitOther,
} from "@/lib/workouts/other-days";
import { useEffect, useState } from "react";
import { Modal } from "./plan-file-panel";
import { CoreRotationPicker } from "./core-days";
import { listExercisePool, loadWarmupRoutines } from "@/lib/actions/workouts";
import type { PoolEntry } from "@/lib/queries/workouts";
import { clockText } from "@/lib/workouts/timer";

/**
 * The pieces every program setup shares (v0.747), so the classic programs and
 * Odd squad look and step the same (v0.748): the step header, weekday chips,
 * Other days, Warm-up, Cardio and Finishers (each can be left out), the
 * week to review, and the Back / Next bar.
 */

export const SETUP_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SELECT = "h-10 min-w-0 rounded-lg border border-hairline bg-surface px-2 text-sm outline-none focus:border-accent";

/** Bars, then "2 of 5 · Lifts". */
export function StepHeader({ steps, step }: { steps: readonly string[]; step: number }) {
  return (
    <div>
      <ol className="flex gap-1" aria-label="Steps">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-hairline"}`}
          />
        ))}
      </ol>
      <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted">
        {step + 1} of {steps.length} · {steps[step]}
      </p>
    </div>
  );
}

export function DayChips({ value, onToggle, label }: { value: number[]; onToggle: (d: number) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {SETUP_WEEKDAYS.map((w, d) => (
        <button
          key={w}
          type="button"
          aria-pressed={value.includes(d)}
          onClick={() => onToggle(d)}
          className={`h-10 w-12 rounded-full border text-sm font-semibold ${
            value.includes(d) ? "border-accent bg-accent text-on-accent" : "border-hairline bg-surface hover:border-accent"
          }`}
        >
          {w}
        </button>
      ))}
    </div>
  );
}

export const toggleDay = (list: number[], d: number) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort());

/** Back (from the second step) and Next, or the last step's button. */
export function StepBar({
  step,
  steps,
  onStep,
  canNext = true,
  last,
}: {
  step: number;
  steps: readonly string[];
  onStep: (n: number) => void;
  canNext?: boolean;
  last: { label: string; busy: boolean; onClick: () => void };
}) {
  return (
    <div className="sticky -bottom-4 -mx-4 flex gap-2 bg-ground px-4 py-3">
      {step > 0 && (
        <button type="button" onClick={() => onStep(step - 1)} className={`${SECONDARY_BTN} flex-1 justify-center`}>
          Back
        </button>
      )}
      {step < steps.length - 1 ? (
        <button type="button" disabled={!canNext} onClick={() => onStep(step + 1)} className={`${PRIMARY_BTN} flex-1 justify-center`}>
          Next
        </button>
      ) : (
        <button type="button" disabled={last.busy} onClick={last.onClick} className={`${PRIMARY_BTN} flex-1 justify-center`}>
          {last.label}
        </button>
      )}
    </div>
  );
}

/** Sunday first, for the weekday lists (0.910.0: the week starts on Sunday everywhere). */
export const WEEK_ORDER = [0, 1, 2, 3, 4, 5, 6];

const CHIP_ON = "border-accent bg-accent text-on-accent";
const CHIP_OFF = "border-hairline bg-surface hover:border-accent";
function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-8 items-center rounded-full border px-3 text-sm font-semibold ${on ? CHIP_ON : CHIP_OFF}`}
    >
      {label}
    </button>
  );
}

/** A kind's words: "Core", "Strength · Legs", "As it is". */
export function otherWords(raw: string): string {
  // Several adds (0.905): "Core + Isometric".
  if (otherItems(raw).length > 1) return otherItems(raw).map((x) => otherWords(x)).join(" + ");
  const kind = splitOther(raw).kind;
  if (kind.startsWith("strength:")) return `Strength · ${MUSCLE_GROUP_LABEL[kind.slice(9) as MuscleGroup] ?? ""}`;
  return OTHER_LABEL[kind] ?? kind;
}

/**
 * Other days (v0.748): each weekday the program doesn't use is Rest, Skip or
 * something added. "As it is" shows for a day built by hand, kept while
 * picked.
 */
export function OtherDaysStep({
  programDays,
  other,
  onChange,
  had,
  userId,
}: {
  programDays: number[];
  other: Record<number, string>;
  onChange: (day: number, kind: string) => void;
  /** What each weekday holds now (Sunday first), for "As it is". */
  had?: string[];
  /** With it, picking an add opens that kind's window (v0.753). */
  userId?: string;
}) {
  // The window open: the day, which of its adds (its place), and the add.
  const [win, setWin] = useState<{ day: number; at: number; raw: string } | null>(null);
  // Days showing the kinds to add another.
  const [adding, setAdding] = useState<Set<number>>(new Set());
  const open = WEEK_ORDER.filter((d) => !programDays.includes(d));
  if (open.length === 0) return <p className="text-sm text-muted">Every day has the program.</p>;
  const setAdd = (d: number, on: boolean) =>
    setAdding((s) => {
      const n = new Set(s);
      if (on) n.add(d);
      else n.delete(d);
      return n;
    });
  /** Add a kind to a day (0.905: alongside what's there), opening its window. */
  const addKind = (d: number, items: string[], a: string) => {
    const item = a === "strength" ? "strength:CHEST" : a;
    const next = [...items, item];
    onChange(d, joinItems(next));
    setAdd(d, false);
    if (userId && hasWindow(splitOther(item).kind)) setWin({ day: d, at: next.length - 1, raw: item });
  };
  return (
    <div className="divide-y divide-hairline">
      {open.map((d) => {
        const raw = other[d] ?? "skip";
        const k = splitOther(raw).kind;
        const custom = had?.[d] === "custom";
        const items = k === "rest" || k === "skip" || k === "custom" ? [] : otherItems(raw);
        const added = k !== "rest" && k !== "skip";
        const kinds = items.map((x) => splitOther(x).kind);
        const showKinds = added && k !== "custom" && (items.length === 0 || adding.has(d));
        return (
          <div key={d} className="space-y-2 py-2.5 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-10 text-sm font-semibold">{SETUP_WEEKDAYS[d]}</span>
              <Chip on={k === "rest"} label="Rest" onClick={() => onChange(d, "rest")} />
              <Chip on={k === "skip"} label="Skip" onClick={() => onChange(d, "skip")} />
              <Chip
                on={added}
                label="Add"
                onClick={() => {
                  if (added) return;
                  if (custom) onChange(d, "custom");
                  else addKind(d, [], "core");
                }}
              />
            </div>
            {added && (
              <div className="space-y-1.5 pl-12">
                {custom && <Chip on={k === "custom"} label={OTHER_LABEL.custom} onClick={() => onChange(d, "custom")} />}
                {/* What the day holds (0.905: one or more), each opening its window. */}
                {items.map((item, at) => (
                  <div key={`${at}:${splitOther(item).kind}`} className="flex items-center gap-2 rounded-lg bg-hairline/40 px-3 py-1.5">
                    <button
                      type="button"
                      disabled={!userId || !hasWindow(splitOther(item).kind)}
                      onClick={() => setWin({ day: d, at, raw: item })}
                      className="min-w-0 flex-1 text-left text-sm"
                    >
                      <span className="font-semibold">{otherWords(item)}</span>
                      {userId && hasWindow(splitOther(item).kind) && <span className="text-muted"> · {pickedShort(item)}</span>}
                    </button>
                    {!userId && splitOther(item).kind.startsWith("strength:") && (
                      <Select
                        aria-label={`${SETUP_WEEKDAYS[d]} muscle group`}
                        value={splitOther(item).kind.slice(9)}
                        onChange={(e) => onChange(d, joinItems(items.map((x, i) => (i === at ? `strength:${e.target.value}` : x))))}
                        className={SELECT}
                      >
                        {STRENGTH_GROUPS.map((g) => (
                          <option key={g} value={g}>
                            {MUSCLE_GROUP_LABEL[g as MuscleGroup]}
                          </option>
                        ))}
                      </Select>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${otherWords(item)}`}
                      onClick={() => onChange(d, joinItems(items.filter((_, i) => i !== at)))}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-hairline"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {showKinds ? (
                  <div className="flex flex-wrap gap-1.5">
                    {OTHER_ADDS.filter((a) => !kinds.some((x) => (a === "strength" ? x.startsWith("strength:") : x === a))).map((a) => (
                      <Chip key={a} on={false} label={OTHER_LABEL[a]} onClick={() => addKind(d, items, a)} />
                    ))}
                  </div>
                ) : (
                  items.length > 0 &&
                  items.length < MAX_DAY_ADDS && (
                    <button type="button" onClick={() => setAdd(d, true)} className="h-8 text-sm font-semibold text-accent">
                      + Add another
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        );
      })}
      {win && userId && (
        <OtherDayWindow
          userId={userId}
          day={win.day}
          raw={win.raw}
          onClose={() => setWin(null)}
          onDone={(v) => {
            // Put the window's pick in the add's place on the day (0.905).
            const items = otherItems(other[win.day] ?? "skip").filter((x) => !["rest", "skip", "custom"].includes(splitOther(x).kind));
            items[win.at] = v;
            onChange(win.day, joinItems(items));
            setWin(null);
          }}
        />
      )}
    </div>
  );
}

const hasWindow = (k: string) => ["core", "arms", "iso", "mobility", "stretching", "endurance", "carry"].includes(k) || k.startsWith("strength:");

/** An add's pick beside its name (0.905): "4 rotating", "2 picked",
 *  "Row 40 min", or "Choose". */
function pickedShort(raw: string): string {
  const { kind, ids } = splitOther(raw);
  if (kind === "endurance" && ids.length) {
    const p = enduranceOf(ids);
    return p.mode === "circuit" ? `circuits · ${ids.length} rotating` : enduranceName(p).replace(/^(Long steady|Intervals) · /, "");
  }
  if (!ids.length) return "Choose";
  const rotating = ["core", "arms", "iso", "carry", "mobility"].includes(kind);
  return rotating && ids.length > 1 ? `${ids.length} rotating` : `${ids.length} picked`;
}

/** What a day's window picked, in a few words: "Long steady · Row 40 min",
 *  "Core · 2 picked", or "Choose". */
export function pickedWords(raw: string): string {
  const { kind, ids } = splitOther(raw);
  if (kind === "endurance" && ids.length) {
    const p = enduranceOf(ids);
    return p.mode === "circuit" ? `Circuits · ${ids.length} picked` : enduranceName(p);
  }
  return ids.length ? `${FINISH_LABEL[kind] ?? otherWords(kind)} · ${ids.length} picked` : "Choose";
}

/**
 * An added other day's own window (v0.753): the Core, Arms or Isometric
 * workouts to rotate (with the monthly test), a Mobility or Stretching
 * routine, or a muscle group and its movements. Done sends them with the
 * day; Back keeps the day as it was.
 */
function OtherDayWindow({
  userId,
  day,
  raw,
  title,
  onClose,
  onDone,
}: {
  userId: string;
  day: number;
  raw: string;
  /** "Mon · Holds" for a finisher (v0.754). */
  title?: string;
  onClose: () => void;
  onDone: (raw: string) => void;
}) {
  const start = splitOther(raw);
  const kind = start.kind;
  const rot = kind === "core" || kind === "arms" || kind === "iso" || kind === "carry";
  const end = kind === "endurance";
  // Endurance (v0.754): Long steady, Intervals, or circuits to rotate.
  const first = enduranceOf(end ? start.ids : []);
  const [mode, setMode] = useState<"steady" | "int" | "circuit">(first.mode);
  const [cardio, setCardio] = useState(first.mode === "circuit" ? "ROW" : first.cardio);
  const [minutes, setMinutes] = useState(first.mode === "steady" ? first.minutes : 30);
  const [rounds, setRounds] = useState(first.mode === "int" ? first.rounds : 8);
  const [work, setWork] = useState(first.mode === "int" ? first.work : 60);
  const [rest, setRest] = useState(first.mode === "int" ? first.rest : 60);
  const [ids, setIds] = useState<string[]>(end ? (first.mode === "circuit" ? first.ids : []) : start.ids);
  const [test, setTest] = useState(start.test ?? (kind === "core" || kind === "iso"));
  const [group, setGroup] = useState(kind.startsWith("strength:") ? kind.slice(9) : "CHEST");
  const [pool, setPool] = useState<PoolEntry[] | null>(null);
  const [routines, setRoutines] = useState<{ id: string; name: string }[] | null>(null);
  useEffect(() => {
    if (kind === "mobility" || kind === "stretching") {
      loadWarmupRoutines(userId, kind)
        .then((r) => setRoutines(r.map((x) => ({ id: x.id, name: x.name }))))
        .catch(() => setRoutines([]));
    } else {
      listExercisePool()
        .then(setPool)
        .catch(() => setPool([]));
    }
  }, [userId, kind]);
  const toggle = (id: string) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const done = () => {
    if (end) {
      const pick =
        mode === "steady"
          ? ({ mode, cardio, minutes } as const)
          : mode === "int"
            ? ({ mode, cardio, rounds, work, rest } as const)
            : ({ mode: "circuit", ids } as const);
      onDone(pick.mode === "circuit" && ids.length === 0 ? "endurance" : joinOther("endurance", enduranceIds(pick)));
    } else if (rot) onDone(joinOther(kind, ids, kind === "core" || kind === "iso" ? test : null));
    else if (kind.startsWith("strength:")) onDone(joinOther(`strength:${group}`, ids));
    // Mobility rotates (0.905): every routine picked, in order.
    else onDone(joinOther(kind, kind === "mobility" ? ids : ids.slice(0, 1)));
  };
  const moves = (pool ?? []).filter((p) => p.isActive && p.category === "WEIGHTS" && p.muscleGroup === group);
  return (
    <Modal title={title ?? `${SETUP_WEEKDAYS[day]} · ${otherWords(kind)}`} onClose={onClose}>
      <div className="space-y-3">
        {end && (
          <div className="flex flex-wrap gap-1.5">
            {(["steady", "int", "circuit"] as const).map((m) => (
              <Chip key={m} on={mode === m} label={m === "steady" ? "Long steady" : m === "int" ? "Intervals" : "Circuit"} onClick={() => setMode(m)} />
            ))}
          </div>
        )}
        {end && mode !== "circuit" ? (
          <div className="divide-y divide-hairline">
            <PickRow label="Cardio" value={cardio} onChange={setCardio} options={ENDURANCE_CARDIO.map((c) => [c.key, c.label] as const)} />
            {mode === "steady" ? (
              <PickRow label="Minutes" value={String(minutes)} onChange={(v) => setMinutes(Number(v))} options={MINUTE_CHOICES} />
            ) : (
              <>
                <PickRow label="Rounds" value={String(rounds)} onChange={(v) => setRounds(Number(v))} options={ROUND_CHOICES} />
                <PickRow label="Work" value={String(work)} onChange={(v) => setWork(Number(v))} options={WORK_CHOICES} />
                <PickRow label="Rest" value={String(rest)} onChange={(v) => setRest(Number(v))} options={REST_CHOICES} />
              </>
            )}
          </div>
        ) : end ? (
          pool ? (
            <CoreRotationPicker userId={userId} pool={pool} rotation={ids} onRotation={setIds} test={false} onTest={() => {}} kind="endurance" />
          ) : (
            <p className="text-sm text-muted">Loading…</p>
          )
        ) : rot ? (
          pool ? (
            <CoreRotationPicker userId={userId} pool={pool} rotation={ids} onRotation={setIds} test={test} onTest={setTest} kind={kind} />
          ) : (
            <p className="text-sm text-muted">Loading…</p>
          )
        ) : kind.startsWith("strength:") ? (
          <>
            <Select aria-label="Muscle group" value={group} onChange={(e) => { setGroup(e.target.value); setIds([]); }} className={SELECT}>
              {STRENGTH_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {MUSCLE_GROUP_LABEL[g as MuscleGroup]}
                </option>
              ))}
            </Select>
            {!pool ? (
              <p className="text-sm text-muted">Loading…</p>
            ) : (
              <ul className="divide-y divide-hairline">
                {moves.map((m) => {
                  const n = ids.indexOf(m.id);
                  return (
                    <li key={m.id}>
                      <button type="button" onClick={() => toggle(m.id)} aria-pressed={n >= 0} className="flex w-full items-center gap-3 py-2 text-left">
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${n >= 0 ? "border-accent bg-accent text-on-accent" : "border-accent text-accent"}`}>
                          {n >= 0 ? n + 1 : ""}
                        </span>
                        <span className="text-sm font-semibold">{m.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        ) : !routines ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : (
          <>
            {kind === "mobility" && <p className="text-xs text-muted">Pick the routines to rotate, one a week, in order.</p>}
            <ul className="divide-y divide-hairline">
              {routines.map((r) => {
                // Mobility (0.905): numbered like the other rotations; Stretching, one.
                const n = ids.indexOf(r.id);
                return (
                  <li key={r.id}>
                    {kind === "mobility" ? (
                      <button type="button" onClick={() => toggle(r.id)} aria-pressed={n >= 0} className="flex w-full items-center gap-3 py-2 text-left">
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${n >= 0 ? "border-accent bg-accent text-on-accent" : "border-accent text-accent"}`}>
                          {n >= 0 ? n + 1 : ""}
                        </span>
                        <span className="text-sm font-semibold">{r.name}</span>
                      </button>
                    ) : (
                      <button type="button" onClick={() => setIds([r.id])} aria-pressed={ids[0] === r.id} className="flex w-full items-center gap-3 py-2 text-left">
                        <span className={`h-4 w-4 shrink-0 rounded-full border-2 ${ids[0] === r.id ? "border-accent bg-accent" : "border-hairline"}`} />
                        <span className="text-sm font-semibold">{r.name}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={`${SECONDARY_BTN} flex-1 justify-center`}>
            Back
          </button>
          <button type="button" onClick={done} className={`${PRIMARY_BTN} flex-1 justify-center`}>
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Warm-up: None, a plain check, or a routine, on every workout day; with a
 *  routine, the days picked below match their workout instead (0.909.0). */
export function WarmupStep({
  warmups,
  warmup,
  onWarmup,
  days,
  matchDays,
  onMatchDays,
}: {
  warmups: WarmupRoutine[];
  warmup: string;
  onWarmup: (v: string) => void;
  days?: { day: number; label: string }[];
  matchDays?: number[];
  onMatchDays?: (d: number[]) => void;
}) {
  const perDay = !!days?.length && !!onMatchDays && warmup !== "none" && warmup !== "match";
  return (
    <div className="space-y-4">
    <label className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold">Warm-up</span>
      <Select aria-label="Warm-up" value={warmup} onChange={(e) => onWarmup(e.target.value)} className={`${SELECT} max-w-[60%]`}>
        <option value="none">None</option>
        <option value="">Just a check</option>
        <option value="match">Match the day</option>
        {warmups.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </Select>
    </label>
      {perDay && (
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">Match the day instead</p>
          <div role="group" aria-label="Match the day instead" className="flex flex-wrap gap-1.5">
            {days!.map(({ day, label }) => {
              const on = (matchDays ?? []).includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onMatchDays!(on ? (matchDays ?? []).filter((x) => x !== day) : [...(matchDays ?? []), day].sort())}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                    on ? "border-accent bg-accent text-on-accent" : "border-hairline bg-surface hover:border-accent"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/** Days with cardio; none leaves it out. */
export function CardioStep({ days, onDays }: { days: number[]; onDays: (d: number[]) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold">Cardio days</p>
      <DayChips label="Cardio" value={days} onToggle={(d) => onDays(toggleDay(days, d))} />
    </div>
  );
}

/** Finishers (v0.754 adds the lift days): a Core, Holds or Carries rotation
 *  after the lifts on each lift day, each picked in its window; and
 *  conditioning days (picked on the day). None leaves either out. */
export function FinishersStep({
  days,
  onDays,
  liftDays = [],
  finishers = {},
  onFinisher,
  userId,
}: {
  days: number[];
  onDays: (d: number[]) => void;
  liftDays?: { day: number; name: string }[];
  finishers?: Record<number, string>;
  onFinisher?: (day: number, raw: string) => void;
  userId?: string;
}) {
  const [win, setWin] = useState<{ day: number; raw: string } | null>(null);
  return (
    <div className="space-y-4">
      {liftDays.length > 0 && onFinisher && (
        <div>
          <p className="text-sm font-semibold">After the lifts</p>
          <div className="divide-y divide-hairline">
            {liftDays.map(({ day, name }) => {
              const raw = finishers[day] ?? "none";
              const k = splitOther(raw).kind;
              return (
                <div key={day} className="space-y-1.5 py-2.5">
                  <p className="text-sm">{`${SETUP_WEEKDAYS[day]} · ${name}`}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FINISH_KINDS.map((f) => (
                      <Chip
                        key={f}
                        on={k === f}
                        label={FINISH_LABEL[f]}
                        onClick={() => {
                          if (f === "none") return onFinisher(day, "none");
                          if (k === f && userId) return setWin({ day, raw });
                          onFinisher(day, f);
                          if (userId) setWin({ day, raw: f });
                        }}
                      />
                    ))}
                  </div>
                  {k !== "none" && userId && (
                    <button type="button" onClick={() => setWin({ day, raw })} className="text-sm font-semibold text-accent">
                      {pickedWords(raw)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="space-y-1.5">
        <p className="text-sm font-semibold">Conditioning days</p>
        <DayChips label="Conditioning" value={days} onToggle={(d) => onDays(toggleDay(days, d))} />
      </div>
      {win && userId && onFinisher && (
        <OtherDayWindow
          userId={userId}
          day={win.day}
          raw={win.raw}
          title={`${SETUP_WEEKDAYS[win.day]} · ${FINISH_LABEL[splitOther(win.raw).kind] ?? ""}`}
          onClose={() => setWin(null)}
          onDone={(v) => {
            onFinisher(win.day, v);
            setWin(null);
          }}
        />
      )}
    </div>
  );
}

/** Finisher kinds (v0.754): Holds are Isometric workouts. */
const FINISH_KINDS = ["none", "core", "iso", "carry"] as const;
export const FINISH_LABEL: Record<string, string> = { none: "None", core: "Core", iso: "Holds", carry: "Carries" };

/** One line of a window: its label and a choice. */
function PickRow({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm">{label}</span>
      <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={SELECT}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </Select>
    </label>
  );
}

const MINUTE_CHOICES = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90, 120].map((m) => [String(m), `${m} min`] as const);
const ROUND_CHOICES = Array.from({ length: 20 }, (_, i) => [String(i + 1), String(i + 1)] as const);
const WORK_CHOICES = [20, 30, 40, 45, 60, 90, 120, 180, 240, 300].map((x) => [String(x), clockText(x)] as const);
const REST_CHOICES = [10, 15, 20, 30, 45, 60, 90, 120, 180].map((x) => [String(x), clockText(x)] as const);

/** The week before Start: each weekday and what's on it. */
export function ReviewWeek({ days }: { days: { day: number; parts: string[] }[] }) {
  return (
    <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface px-3.5">
      {WEEK_ORDER.map((d) => {
        const parts = days.find((x) => x.day === d)?.parts ?? [];
        return (
          <div key={d} className="flex gap-3 py-2 text-sm">
            <span className="w-10 font-semibold">{SETUP_WEEKDAYS[d]}</span>
            <span className={parts.length ? "" : "text-muted"}>{parts.length ? parts.join(" · ") : "Nothing"}</span>
          </div>
        );
      })}
    </div>
  );
}

/** The other days to start from: the same program keeps what each day holds;
 *  a new one keeps the rest days only. */
export function startOther(had: string[] | undefined, same: boolean): Record<number, string> {
  const out: Record<number, string> = {};
  (had ?? []).forEach((k, d) => {
    out[d] = same ? k : k === "rest" ? "rest" : "skip";
  });
  return out;
}

/** What the setup sends: the other days only, cardio and conditioning days
 *  picked there added to those steps' days. */
export function otherPayload(
  programDays: number[],
  other: Record<number, string>,
  cardio: number[],
  conditioning: number[],
): { other: Record<string, string>; cardioDays: number[]; conditioningDays: number[] } {
  const out: Record<string, string> = {};
  for (let d = 0; d < 7; d++) if (!programDays.includes(d)) out[String(d)] = other[d] ?? "skip";
  // A day with several adds (0.905) counts for each.
  const pick = (k: string) => Object.entries(out).filter(([, v]) => hasItemKind(v, k)).map(([d]) => Number(d));
  return {
    other: out,
    cardioDays: [...new Set([...cardio, ...pick("cardio")])].sort(),
    conditioningDays: [...new Set([...conditioning, ...pick("conditioning")])].sort(),
  };
}
