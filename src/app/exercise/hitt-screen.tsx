"use client";

import { useEffect, useRef, useState } from "react";
import { loadHittSession, saveHittSession } from "@/lib/actions/workouts";
import type { HittSession, HittSet, HittState } from "@/lib/workouts/hitt-run";
import type { HittDayEntry } from "@/lib/workouts/hitt-run";
import type { HittShownSection } from "@/lib/workouts/hitt";
import { ArrowLeftIcon, CheckIcon } from "@/components/icons";
import { PRIMARY_BTN, SECONDARY_SM } from "./buttons";
import { CircuitTimer } from "./circuit-timer";

/** A USMC HITT day on the day's list (v0.902): the card's title and parts. */
export function HittCard({ entry, onOpen }: { entry: HittDayEntry; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left hover:border-accent"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{`HITT \u00b7 ${entry.title}`}</span>
        <span className="block text-sm text-muted">{entry.done ? "Done" : entry.started ? "In progress" : "USMC session card"}</span>
      </span>
      {entry.done ? <CheckIcon className="h-5 w-5 text-accent" /> : <span className="text-sm font-semibold text-accent">Open</span>}
    </button>
  );
}

/**
 * The session (v0.902): the card's sections top to bottom. Lists tick off,
 * primary lifts take their sets, circuits run on a timer; it saves as it
 * goes, and Finish logs it.
 */
export function HittScreen({
  userId,
  dateISO,
  plannedWorkoutId,
  onBack,
}: {
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  onBack: () => void;
}) {
  const [s, setS] = useState<HittSession | null>(null);
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState<HittState>({ ticks: [], lifts: {}, rounds: {} });
  const [timer, setTimer] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    loadHittSession(userId, dateISO, plannedWorkoutId)
      .then((x) => {
        if (!x) return setFailed(true);
        setS(x);
        setState(x.state);
      })
      .catch(() => setFailed(true));
  }, [userId, dateISO, plannedWorkoutId]);

  const change = (next: HittState) => {
    setState(next);
    if (pending.current) window.clearTimeout(pending.current);
    pending.current = window.setTimeout(() => void saveHittSession(userId, dateISO, plannedWorkoutId, next, false).catch(() => {}), 600);
  };
  const tick = (i: number, on = !state.ticks.includes(i)) =>
    change({ ...state, ticks: on ? [...new Set([...state.ticks, i])] : state.ticks.filter((x) => x !== i) });
  const setLift = (name: string, k: number, field: keyof HittSet, raw: string, count: number) => {
    const cur = state.lifts[name] ?? Array.from({ length: count }, () => ({ weight: null, reps: null }));
    const v = raw.trim() === "" ? null : Number(raw);
    const sets = cur.map((x, j) => (j === k ? { ...x, [field]: v != null && Number.isFinite(v) ? v : null } : x));
    change({ ...state, lifts: { ...state.lifts, [name]: sets } });
  };
  const finish = async () => {
    if (pending.current) window.clearTimeout(pending.current);
    setSaving(true);
    await saveHittSession(userId, dateISO, plannedWorkoutId, state, true).catch(() => null);
    onBack();
  };

  const back = (
    <button type="button" onClick={onBack} className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-sm font-semibold text-accent">
      <ArrowLeftIcon className="h-4 w-4" />
      Back
    </button>
  );
  if (failed) return <div className="space-y-4">{back}<p className="text-sm text-muted">This session couldn&rsquo;t be loaded.</p></div>;
  if (!s) return <div className="space-y-4">{back}<p className="text-sm text-muted">Loading&hellip;</p></div>;

  const missing = s.gear.filter((g) => !g.have);
  const sec = (x: HittShownSection, i: number) => {
    const done = state.ticks.includes(i);
    return (
      <section key={i} className="space-y-3 rounded-xl border border-hairline bg-surface px-4 py-4">
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 text-base font-semibold">{x.title}</p>
          {x.part === "circuit" && x.circuit && (
            <span className="text-xs text-muted">{`${x.circuit.rounds} × ${x.circuit.work} s / ${x.circuit.rest} s`}</span>
          )}
          <button
            type="button"
            aria-pressed={done}
            onClick={() => tick(i)}
            className={`inline-flex h-9 items-center gap-1 rounded-full border px-3 text-xs font-semibold ${
              done ? "border-accent bg-accent text-on-accent" : "border-hairline text-muted hover:border-accent"
            }`}
          >
            {done && <CheckIcon className="h-4 w-4" />}
            Done
          </button>
        </div>
        {x.text && <p className="text-sm">{x.text}</p>}
        {x.lines.length > 0 && x.part !== "lifts" && (
          <ul className="divide-y divide-hairline text-sm">
            {x.lines.map((l, k) => (
              <li key={k} className="flex items-baseline justify-between gap-3 py-1.5">
                <span className="min-w-0">
                  <span className={l.standIn ? "text-muted line-through" : ""}>{l.name}</span>
                  {l.standIn && <span className="block font-medium">{l.standIn}</span>}
                  {l.marker && <span className="block text-xs text-muted">{l.marker}</span>}
                </span>
                {l.shown && x.part !== "circuit" && <span className="shrink-0 tabular text-muted">{l.shown}</span>}
              </li>
            ))}
          </ul>
        )}
        {x.part === "lifts" &&
          x.lines.map((l, k) => {
            const name = l.standIn ?? l.name;
            const count = l.sets ?? 1;
            const sets = state.lifts[name] ?? [];
            const last = s.last[name] ?? [];
            return (
              <div key={k} className="space-y-2">
                <p className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium">
                    {l.standIn ? <><span className="text-muted line-through">{l.name}</span> {l.standIn}</> : l.name}
                  </span>
                  <span className="tabular text-muted">{l.shown}</span>
                </p>
                <div className="grid grid-cols-[2rem_1fr_1fr] items-center gap-2">
                  {Array.from({ length: count }, (_, j) => (
                    <div key={j} className="contents">
                      <span className="text-xs text-muted">{j + 1}</span>
                      <input
                        inputMode="decimal"
                        aria-label={`${name} set ${j + 1} weight`}
                        placeholder={last[j]?.weight != null ? `${last[j].weight} lb` : "lb"}
                        defaultValue={sets[j]?.weight ?? ""}
                        onChange={(e) => setLift(name, j, "weight", e.target.value, count)}
                        className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm"
                      />
                      <input
                        inputMode="numeric"
                        aria-label={`${name} set ${j + 1} reps`}
                        placeholder={`${l.reps ?? ""} reps`}
                        defaultValue={sets[j]?.reps ?? ""}
                        onChange={(e) => setLift(name, j, "reps", e.target.value, count)}
                        className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        {x.part === "circuit" && x.circuit && (
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setTimer(i)} className={SECONDARY_SM}>
              Start
            </button>
            {state.rounds[String(i)] != null && (
              <span className="text-sm text-muted">{`${state.rounds[String(i)]} of ${x.circuit.rounds} rounds`}</span>
            )}
          </div>
        )}
        {x.notes && <p className="text-xs text-muted">{x.notes}</p>}
      </section>
    );
  };
  const running = timer != null ? s.card.sections[timer] : null;

  return (
    <div className="space-y-4">
      {back}
      <div>
        <p className="text-sm text-muted">{`USMC HITT \u00b7 week ${s.n}`}</p>
        <h2 className="font-display text-2xl font-semibold">{s.card.title}</h2>
      </div>
      {missing.length > 0 && (
        <p className="rounded-xl border border-hairline bg-surface px-4 py-3 text-sm text-muted">
          {`Stand-ins until you add ${missing.map((g) => g.label.toLowerCase()).join(", ")} on the Equipment page.`}
        </p>
      )}
      {s.card.sections.map(sec)}
      <button type="button" disabled={saving} onClick={() => void finish()} className={`${PRIMARY_BTN} w-full`}>
        {s.done ? "Save" : "Finish"}
      </button>
      {running && running.circuit && timer != null && (
        <CircuitTimer
          title={running.title}
          names={running.lines.map((l) => l.standIn ?? l.name)}
          work={running.circuit.work}
          rest={running.circuit.rest}
          rounds={running.circuit.rounds}
          onDone={(n) => {
            const next = { ...state, rounds: { ...state.rounds, [String(timer)]: n } };
            change(n >= running.circuit!.rounds ? { ...next, ticks: [...new Set([...next.ticks, timer])] } : next);
          }}
          onClose={() => setTimer(null)}
        />
      )}
    </div>
  );
}
