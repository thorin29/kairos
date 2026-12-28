"use client";

import { Select } from "@/components/select";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { DateField } from "@/components/date-field";
import {
  addPoolChore,
  setChorePaused,
  reopenPoolChore,
  markPoolChoreDone,
  setPoolEligibility,
  setPoolReminderOptOut,
  type ChoreActionState,
} from "@/lib/actions/chores";
import { Card } from "@/components/ui";
import { PlusIcon } from "@/components/icons";
import { EffortControl } from "./effort-control";
import { ChoreIconControl } from "./chore-icon-control";
import { DeleteChoreButton } from "./row-actions";

const initial: ChoreActionState = { error: null };

export type PoolChore = {
  id: string;
  title: string;
  icon: string | null;
  intervalDays: number;
  isPaused: boolean;
  nextDueISO: string | null;
  outstanding: boolean;
  claimedByName?: string | null;
  alwaysOpen?: boolean;
  cooldownMinutes?: number;
  effort: number;
  effortLocked: boolean;
  eligibleUserIds?: string[];
  reminderOptOutIds?: string[];
};

export function PoolChores({
  chores,
  available,
  people,
}: {
  chores: PoolChore[];
  available: { id: string; title: string }[];
  people: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(addPoolChore, initial);
  const [busy, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state.error) {
      formRef.current?.reset();
    }
  }, [state, pending]);

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <form ref={formRef} action={formAction}>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[14rem] flex-1">
              <label htmlFor="pool-chore" className="mb-1.5 block text-sm font-medium">
                Up for grabs chore
              </label>
              <Select
                id="pool-chore"
                name="choreId"
                required
                className="h-11 w-full rounded-full border border-hairline bg-surface px-4 outline-none focus:border-accent"
              >
                <option value="">Choose a chore</option>
                {available.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="intervalDays" className="mb-1.5 block text-sm font-medium">
                Comes back after
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="intervalDays"
                  name="intervalDays"
                  type="number"
                  min={1}
                  max={365}
                  defaultValue={7}
                  className="tabular h-11 w-24 rounded-full border border-hairline bg-surface px-5 outline-none focus:border-accent"
                />
                <span className="text-sm text-muted">days</span>
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm text-muted">
                <input type="checkbox" name="alwaysOpen" className="accent-[var(--color-accent)]" />
                Always open (no schedule) &mdash; tap to complete, done as often as it happens
              </label>
              <div className="mt-2 flex items-center gap-2 text-sm text-muted">
                <span>When always open, hide it for</span>
                <input
                  name="cooldownMinutes"
                  type="number"
                  min={0}
                  max={1440}
                  defaultValue={0}
                  className="tabular h-9 w-20 rounded-full border border-hairline bg-surface px-4 outline-none focus:border-accent"
                />
                <span>min after done (0 = stays up)</span>
              </div>
            </div>


            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-sm transition-all hover:shadow-md hover:brightness-110 disabled:opacity-50"
            >
              <PlusIcon className="h-4 w-4" />
              {pending ? "Adding\u2026" : "Add"}
            </button>
          </div>

          <p className="mt-3 text-xs text-muted">
            Nobody is assigned. It shows up for grabs on the dashboard, and the
            next round is counted from the day it&rsquo;s finished &mdash; not
            from a fixed weekday.
          </p>

          {state.error && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-700">
              {state.error}
            </p>
          )}
        </form>
      </Card>

      {chores.length > 0 && (
        <Card className={`divide-y divide-hairline ${busy ? "opacity-60" : ""}`}>
          {chores.map((c) => {
            return <PoolRow key={c.id} c={c} people={people} busy={busy} onPause={() => startTransition(() => void setChorePaused(c.id, !c.isPaused))} />;
          })}
        </Card>
      )}
    </div>
  );
}

function PoolRow({
  c,
  people,
  busy,
  onPause,
}: {
  c: PoolChore;
  people: { id: string; name: string }[];
  busy: boolean;
  onPause: () => void;
}) {
  const [pending, start] = useTransition();
  const [who, setWho] = useState(people[0]?.id ?? "");
  const today = new Date().toISOString().slice(0, 10);
  const [when, setWhen] = useState(today);
  const disabled = busy || pending;

  // Which people this chore is up for grabs for. Stored empty means everyone, so
  // an unconfigured chore starts with all selected; at least one stays on.
  const [eligible, setEligible] = useState<Set<string>>(() => {
    const configured = c.eligibleUserIds ?? [];
    return new Set(configured.length ? configured : people.map((p) => p.id));
  });
  const [savingElig, startElig] = useTransition();

  // Who gets the "your turn" reminder (scheduled chores only). Off = still in the
  // pool and can do it any time, but never flagged. Stored as the opted-out set.
  const [optedOut, setOptedOut] = useState<Set<string>>(
    () => new Set(c.reminderOptOutIds ?? []),
  );
  function toggleReminder(id: string) {
    const next = new Set(optedOut);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOptedOut(next);
    const ids = [...next];
    startElig(async () => {
      const r = await setPoolReminderOptOut(c.id, ids);
      if (r.error) alert(r.error);
    });
  }
  const eligiblePeople = people.filter((p) => eligible.has(p.id));

  function toggleEligible(id: string) {
    const next = new Set(eligible);
    if (next.has(id)) {
      if (next.size <= 1) return; // keep at least one; empty would mean everyone
      next.delete(id);
    } else {
      next.add(id);
    }
    setEligible(next);
    const ids = [...next];
    startElig(async () => {
      const r = await setPoolEligibility(c.id, ids);
      if (r.error) alert(r.error);
    });
  }

  const status = c.isPaused
    ? "paused"
    : c.outstanding
      ? "up for grabs now"
      : c.claimedByName
        ? `${c.claimedByName} is on it`
        : c.nextDueISO
          ? `next ${c.nextDueISO}`
          : "";

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <EffortControl id={c.id} value={c.effort} locked={c.effortLocked} />
        <ChoreIconControl id={c.id} value={c.icon} />
        <div className="min-w-[11rem] flex-1">
          <p className="text-sm font-medium">{c.title}</p>
          <p className="tabular mt-0.5 text-xs text-muted">
            {c.alwaysOpen
              ? c.cooldownMinutes && c.cooldownMinutes > 0
                ? `always open \u00b7 back ${c.cooldownMinutes} min after done`
                : "always open \u00b7 tap to complete"
              : `every ${c.intervalDays} days after it\u2019s done`}
            {!c.alwaysOpen && status ? ` \u00b7 ${status}` : ""}
          </p>
        </div>
        {!c.alwaysOpen && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => start(async () => void (await reopenPoolChore(c.id)))}
            className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-4 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
          >
            Open now
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={onPause}
          className={`inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium transition-colors disabled:opacity-50 ${
            c.isPaused
              ? "border-accent bg-accent/10 text-accent"
              : "border-hairline bg-surface text-muted hover:border-accent hover:text-accent"
          }`}
        >
          {c.isPaused ? "Resume" : "Pause"}
        </button>
        <DeleteChoreButton id={c.id} title={c.title} />
      </div>

      {/* Who this chore is up for grabs for. Off-list people never see it —
          always-open chores included. */}
      <div className="mt-3 border-t border-hairline pt-3">
          <p className="mb-2 text-xs font-medium text-muted">Available for</p>
          <div className="flex flex-wrap gap-2">
            {people.map((p) => {
              const on = eligible.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled || savingElig}
                  onClick={() => toggleEligible(p.id)}
                  aria-pressed={on}
                  className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50 ${
                    on
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-hairline bg-surface text-muted hover:border-accent hover:text-accent"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {eligible.size >= people.length
              ? "Everyone can do this chore."
              : "Only the highlighted people are in the up-for-grabs list."}
          </p>
        </div>

      {/* Who is reminded when it's their turn (did it longest ago). */}
      {!c.alwaysOpen && (
        <div className="mt-3 border-t border-hairline pt-3">
          <p className="mb-2 text-xs font-medium text-muted">Turn reminder</p>
          <div className="flex flex-wrap gap-2">
            {eligiblePeople.map((p) => {
              const on = !optedOut.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled || savingElig}
                  onClick={() => toggleReminder(p.id)}
                  aria-pressed={on}
                  className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50 ${
                    on
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-hairline bg-surface text-muted hover:border-accent hover:text-accent"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-muted">
            Highlighted people are told it&rsquo;s their turn when they did it
            longest ago. Others can still do it.
          </p>
        </div>
      )}

      {/* Record a completion — set who did it and when, to fix the countdown. */}
      {!c.alwaysOpen && (
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hairline pt-3 text-xs text-muted">
          <span>Mark done:</span>
          <Select
            value={who}
            onChange={(e) => setWho(e.target.value)}
            className="h-8 rounded-lg border border-hairline bg-surface px-2 text-xs"
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <DateField
            value={when}
            max={today}
            onChange={setWhen}
            ariaLabel="Date"
            className="tabular h-8 rounded-lg border border-hairline bg-surface px-2 text-xs"
          />
          <button
            type="button"
            disabled={disabled || !who}
            onClick={() =>
              start(async () => {
                const r = await markPoolChoreDone({ choreId: c.id, userId: who, dateISO: when });
                if (r.error) alert(r.error);
              })
            }
            className="inline-flex h-8 items-center rounded-full bg-accent px-3 font-medium text-on-accent disabled:opacity-50"
          >
            {pending ? "\u2026" : "Save"}
          </button>
        </div>
      )}
    </div>
  );
}
