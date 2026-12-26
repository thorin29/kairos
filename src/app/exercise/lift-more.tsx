"use client";

/**
 * Lift more (v0.903): the card after the day's last lift that adds a few
 * more lifts for that muscle group to the day only, and Your plan's Extra
 * lifts, where each group's list is kept.
 */
import { useEffect, useState, useTransition } from "react";
import { CheckIcon, PlusIcon, XIcon } from "@/components/icons";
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

/** Your plan's Extra lifts: each group's list, edited in place. */
export function ExtraLiftsCard({ userId }: { userId: string }) {
  const [data, setData] = useState<{ lists: ExtraList[]; choices: Record<string, { id: string; name: string }[]> } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ id: string; name: string }[]>([]);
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

  return (
    <section className={SECTION_CARD}>
      <div>
        <p className={SECTION_LABEL}>Extra lifts</p>
        <p className="mt-1 text-xs text-muted">Offered after your last lift. Kept when you change programs.</p>
      </div>
      <ul className="divide-y divide-hairline">
        {data.lists.map((l) => {
          const open = editing === l.group;
          const choices = (data.choices[l.group] ?? []).filter((c) => !draft.some((d) => d.id === c.id));
          return (
            <li key={l.group} className="py-2.5">
              <div className="flex items-start gap-3">
                <span className="w-24 shrink-0 pt-0.5 text-sm text-muted">{l.label}</span>
                <span className="min-w-0 flex-1 text-sm">{l.lifts.length ? l.lifts.map((x) => x.name).join(" · ") : "None"}</span>
                {!open && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(l.group);
                      setDraft(l.lifts.map((x) => ({ id: x.id, name: x.name })));
                    }}
                    className="text-xs font-semibold text-accent"
                  >
                    Edit
                  </button>
                )}
              </div>
              {open && (
                <div className="mt-2 space-y-2 pl-0 sm:pl-[6.75rem]">
                  <div className="flex flex-wrap gap-2">
                    {draft.map((d) => (
                      <span key={d.id} className={`${CHIP(true)} gap-1.5 pr-2`}>
                        {d.name}
                        <button type="button" aria-label={`Remove ${d.name}`} onClick={() => setDraft((x) => x.filter((y) => y.id !== d.id))}>
                          <XIcon className="h-4 w-4" />
                        </button>
                      </span>
                    ))}
                  </div>
                  {draft.length < MAX_EXTRA_LIFTS && choices.length > 0 && (
                    <label className="flex items-center gap-2 text-sm">
                      <PlusIcon className="h-4 w-4 text-accent" />
                      <span className="sr-only">Add a lift</span>
                      <select
                        value=""
                        onChange={(e) => {
                          const c = choices.find((x) => x.id === e.target.value);
                          if (c) setDraft((x) => [...x, c]);
                        }}
                        className="h-10 min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-2"
                      >
                        <option value="">Add a lift…</option>
                        {choices.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="flex items-center gap-2">
                    <button type="button" disabled={pending} onClick={() => save(l.group, draft.map((d) => d.id))} className={PRIMARY_BTN}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className={SECONDARY_SM}>
                      Cancel
                    </button>
                    {l.saved && (
                      <button type="button" disabled={pending} onClick={() => save(l.group, null)} className="ml-auto text-xs font-semibold text-muted hover:text-ink">
                        Back to defaults
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
