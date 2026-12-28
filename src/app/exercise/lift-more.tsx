"use client";

import { Select } from "@/components/select";

/**
 * Lift more (v0.903): the card after the day's last lift that adds a few
 * more lifts for that muscle group to the day only, and Your plan's Extra
 * lifts, where each group's list is kept.
 */
import { useEffect, useState, useTransition } from "react";
import { CheckIcon, PlusIcon, XIcon } from "@/components/icons";
import { Modal } from "@/components/modal";
import { addLiftMoreAction, dismissLiftMoreAction, loadExtraLists, saveExtraListAction } from "@/lib/actions/workouts";
import type { ExtraList, LiftMore } from "@/lib/workouts/extra-lifts-run";
import { MAX_EXTRA_LIFTS } from "@/lib/workouts/extra-lifts";
import { CHIP, PRIMARY_BTN, SECONDARY_SM, SECTION_CARD, SECTION_LABEL } from "./buttons";

/** "3 × 12–15" from "range:3x12-15". */
const setsLabel = (scheme: string) => {
  const m = /^range:(\d+)x(\d+)-(\d+)$/.exec(scheme);
  return m ? `${m[1]} × ${m[2]}–${m[3]}` : "";
};

export function LiftMoreCard({
  userId,
  dateISO,
  liftMore,
  onChanged,
}: {
  userId: string;
  dateISO: string;
  liftMore: LiftMore;
  onChanged: () => void;
}) {
  const [group, setGroup] = useState(liftMore.group);
  const current = liftMore.groups.find((g) => g.group === group) ?? liftMore.groups[0];
  const [off, setOff] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const picked = current.lifts.filter((l) => !off.has(l.id));
  const minutes = picked.length * 5;
  const others = liftMore.groups.filter((g) => g.group !== current.group);

  const add = () =>
    start(async () => {
      const r = await addLiftMoreAction(userId, dateISO, current.group, picked.map((l) => l.id));
      if (!r.ok) setError(r.error);
      else onChanged();
    });

  return (
    <section className="rounded-xl border-[1.5px] border-accent bg-surface px-4 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">Lift more {current.label.toLowerCase()}?</h3>
        {minutes > 0 && <span className="text-xs text-muted">about {minutes} min</span>}
      </div>
      <ul className="mt-2">
        {current.lifts.map((l) => {
          const on = !off.has(l.id);
          return (
            <li key={l.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() =>
                  setOff((s) => {
                    const n = new Set(s);
                    if (on) n.add(l.id);
                    else n.delete(l.id);
                    return n;
                  })
                }
                className="flex min-h-[44px] w-full items-center gap-3 text-left"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-accent bg-accent text-on-accent" : "border-hairline"}`}
                >
                  {on && <CheckIcon className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{l.name}</span>
                <span className="tabular shrink-0 text-xs text-muted">{setsLabel(l.scheme)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={pending || picked.length === 0} onClick={add} className={PRIMARY_BTN}>
          {picked.length === 1 ? "Add 1 lift" : `Add ${picked.length} lifts`}
        </button>
        {others.map((g) => (
          <button
            key={g.group}
            type="button"
            onClick={() => {
              setGroup(g.group);
              setOff(new Set());
              setError("");
            }}
            className={SECONDARY_SM}
          >
            {g.label}
          </button>
        ))}
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await dismissLiftMoreAction(userId, dateISO);
              onChanged();
            })
          }
          className="ml-auto text-xs font-semibold text-muted hover:text-ink"
        >
          Not today
        </button>
      </div>
    </section>
  );
}

/** Your plan's Extra lifts: each group's list; Edit opens its page (0.909.0).
 *  [groups] keeps to those muscle groups (program setup's Lift more step),
 *  [titled] false drops the heading there. */
export function ExtraLiftsCard({ userId, groups, titled = true }: { userId: string; groups?: readonly string[]; titled?: boolean }) {
  const [data, setData] = useState<{ lists: ExtraList[]; choices: Record<string, { id: string; name: string }[]> } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [pending, start] = useTransition();

  useEffect(() => {
    let live = true;
    loadExtraLists(userId)
      .then((d) => live && setData(d))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [userId, tick]);

  if (!data) return null;
  const save = (group: string, ids: string[] | null) =>
    start(async () => {
      await saveExtraListAction(userId, group, ids);
      setEditing(null);
      setTick((n) => n + 1);
    });
  const lists = groups ? data.lists.filter((l) => groups.includes(l.group)) : data.lists;
  const open = lists.find((l) => l.group === editing);

  return (
    <section className={SECTION_CARD}>
      {titled && (
        <div>
          <p className={SECTION_LABEL}>Extra lifts</p>
          <p className="mt-1 text-xs text-muted">Offered after your last lift. Kept when you change programs.</p>
        </div>
      )}
      <ul className="divide-y divide-hairline">
        {lists.map((l) => (
          <li key={l.group} className="flex items-start gap-3 py-2.5">
            <span className="w-24 shrink-0 pt-0.5 text-sm text-muted">{l.label}</span>
            <span className="min-w-0 flex-1 text-sm">{l.lifts.length ? l.lifts.map((x) => x.name).join(" · ") : "None"}</span>
            <button type="button" onClick={() => setEditing(l.group)} className="text-xs font-semibold text-accent">
              Edit
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <ExtraListPage
          key={open.group}
          list={open}
          choices={data.choices[open.group] ?? []}
          pending={pending}
          onSave={(ids) => save(open.group, ids)}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}

/** One group's extra lifts on its own page (0.909.0), like the app's. */
function ExtraListPage({
  list,
  choices,
  pending,
  onSave,
  onClose,
}: {
  list: ExtraList;
  choices: { id: string; name: string }[];
  pending: boolean;
  onSave: (ids: string[] | null) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(() => list.lifts.map((x) => ({ id: x.id, name: x.name })));
  const left = choices.filter((c) => !draft.some((d) => d.id === c.id));
  return (
    <Modal
      title={`Extra lifts · ${list.label}`}
      onClose={onClose}
      footer={
        <button type="button" disabled={pending} onClick={() => onSave(draft.map((d) => d.id))} className={`${PRIMARY_BTN} w-full justify-center`}>
          Save
        </button>
      }
    >
      <div className="rounded-2xl border border-hairline bg-surface p-4">
        {draft.length === 0 && <p className="text-sm text-muted">None yet.</p>}
        <ol className="divide-y divide-hairline">
          {draft.map((d, i) => (
            <li key={d.id} className="flex items-center gap-3 py-2.5">
              <span className="w-5 text-sm text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">{d.name}</span>
              <button type="button" aria-label={`Remove ${d.name}`} onClick={() => setDraft((x) => x.filter((y) => y.id !== d.id))} className="text-muted hover:text-ink">
                <XIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
        {draft.length < MAX_EXTRA_LIFTS && left.length > 0 && (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <PlusIcon className="h-4 w-4 text-accent" />
            <span className="sr-only">Add a lift</span>
            <Select
              value=""
              onChange={(e) => {
                const c = left.find((x) => x.id === e.target.value);
                if (c) setDraft((x) => [...x, c]);
              }}
              className="h-10 min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-2"
            >
              <option value="">Add a lift…</option>
              {left.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </label>
        )}
        {list.saved && (
          <button type="button" disabled={pending} onClick={() => onSave(null)} className="mt-3 text-xs font-semibold text-muted hover:text-ink">
            Back to defaults
          </button>
        )}
      </div>
    </Modal>
  );
}
