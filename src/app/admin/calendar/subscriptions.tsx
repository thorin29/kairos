"use client";

import { Select } from "@/components/select";

import { useActionState, useState, useTransition } from "react";
import {
  addCalendar,
  refreshCalendars,
  removeCalendar,
  renameCalendar,
  editCalendarPeople,
  retireCalendar,
  setCalendarSport,
  setCalendarSportName,
  setCalendarWork,
  type CalendarState,
  setCalendarDefaultDuration,
  setCalendarForceDuration,
} from "@/lib/actions/calendars";
import { Card } from "@/components/ui";
import { SPORTS } from "@/lib/sport/label";
import { setSportPlayDays } from "@/lib/actions/sport";
import {
  CalendarPlusIcon,
  LinkIcon,
  PencilIcon,
  RefreshIcon,
  TrashIcon,
} from "@/components/icons";

const initial: CalendarState = { error: null, saved: false };

const field =
  "h-11 rounded-full border border-hairline bg-surface px-5 outline-none focus:border-accent";

export type Subscription = {
  id: string;
  name: string;
  url: string;
  userId: string | null;
  isFamily: boolean;
  ownerName: string;
  ownerColor: string;
  memberIds: string[];
  memberNames: string[];
  eventCount: number;
  canRetire: boolean;
  sportWorkout: boolean;
  /** v0.745: which sport; null = told by the names. */
  sport: string | null;
  /** 0.920.0: the weekdays each person plays, by user id; none = every game. */
  playDays: Record<string, number[]>;
  /** A work schedule: its events are Work shifts (v0.734). */
  isWork: boolean;
  defaultDurationMin: number | null;
  forceDuration: boolean;
  lastFetchedAt: string | null;
  lastError: string | null;
};

export function Subscriptions({
  subscriptions,
  people,
}: {
  subscriptions: Subscription[];
  people: { id: string; name: string; color: string }[];
}) {
  const [state, formAction, pending] = useActionState(addCalendar, initial);
  const [busy, startTransition] = useTransition();
  const [editing, setEditing] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editingPeople, setEditingPeople] = useState<string | null>(null);
  const [draftOwner, setDraftOwner] = useState("");
  const [draftMembers, setDraftMembers] = useState<Set<string>>(new Set());

  const openPeople = (s: Subscription) => {
    setEditingPeople(s.id);
    setDraftOwner(s.isFamily ? "family" : (s.userId ?? ""));
    setDraftMembers(new Set(s.memberIds));
  };
  const savePeople = (id: string) => {
    setEditingPeople(null);
    startTransition(
      () => void editCalendarPeople(id, draftOwner, [...draftMembers]),
    );
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <form action={formAction} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[16rem] flex-1">
            <label htmlFor="url" className="mb-1.5 block text-sm font-medium">
              Calendar link
            </label>
            <input
              id="url"
              name="url"
              required
              placeholder="https://… or webcal://…"
              className={`${field} w-full`}
            />
          </div>

          <div className="min-w-[11rem]">
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
              Display name
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={60}
              placeholder="Hockey games"
              className={`${field} w-full`}
            />
          </div>

          <div className="min-w-[9rem]">
            <label
              htmlFor="userId"
              className="mb-1.5 block text-sm font-medium"
            >
              Whose
            </label>
            <Select id="userId" name="userId" required className={`${field} w-full select-caret`}>
              <option value="">Choose</option>
              <option value="family">Family (shared)</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-full">
            <p className="mb-1.5 text-sm font-medium">Also shared with</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {people.map((p) => (
                <label key={p.id} className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" name="memberIds" value={p.id} className="h-4 w-4" />
                  {p.name}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-sm transition-all hover:shadow-md hover:brightness-110 disabled:opacity-50"
          >
            <CalendarPlusIcon className="h-4 w-4" />
            {pending ? "Adding\u2026" : "Subscribe"}
          </button>

          <label className="flex w-full items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="sportWorkout" className="h-4 w-4" />
            Sends an attendance confirmation to count as a workout
          </label>
          <label className="flex w-full items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="isWork" className="h-4 w-4" />
            Work shifts
          </label>
        </form>

        <p className="mt-3 text-xs text-muted">
          Siblings can share a feed &mdash; subscribe once for each of them and
          give each subscription its own name. Events take the owner&rsquo;s
          color. A feed set to <em>Family (shared)</em> shows for everyone in
          the family color.
        </p>

        {state.error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {state.error}
          </p>
        )}
      </Card>

      {subscriptions.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setEditMode((v) => !v);
              setEditing(null);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent"
          >
            {editMode ? "Done" : "Edit"}
          </button>
        </div>
      )}

      {subscriptions.length > 0 && (
        <Card className={`divide-y divide-hairline ${busy ? "opacity-60" : ""}`}>
          {subscriptions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
              <span
                aria-hidden
                className="h-8 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: s.ownerColor }}
              />

              <div className="min-w-[12rem] flex-1">
                {editing === s.id ? (
                  <input
                    autoFocus
                    defaultValue={s.name}
                    onBlur={(e) => {
                      setEditing(null);
                      startTransition(
                        () => void renameCalendar(s.id, e.target.value),
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                      if (e.key === "Escape") setEditing(null);
                    }}
                    className="h-9 w-full rounded-full border border-accent px-4 text-sm outline-none"
                  />
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium">{s.name}</span>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => setEditing(s.id)}
                        aria-label={`Rename ${s.name}`}
                        title="Rename"
                        className="rounded-lg p-1 text-muted transition-colors hover:bg-ink/5 hover:text-accent"
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                  <LinkIcon className="h-3 w-3" />
                  <span className="truncate">
                    {s.ownerName}
                    {s.memberNames.length > 0 && `, ${s.memberNames.join(", ")}`}
                  </span>
                  <span>&middot;</span>
                  <span className="tabular">{s.eventCount} events</span>
                </p>
                {s.lastError && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {s.lastError}
                  </p>
                )}
                <label className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={s.sportWorkout}
                    disabled={busy}
                    onChange={(e) =>
                      startTransition(
                        () => void setCalendarSport(s.id, e.target.checked),
                      )
                    }
                    className="h-3.5 w-3.5"
                  />
                  Sends an attendance confirmation to count as a workout
                </label>
                {s.sportWorkout && (
                  <label className="mt-1 flex items-center gap-2 pl-[1.375rem] text-xs text-muted">
                    Sport
                    <Select
                      value={s.sport ?? ""}
                      disabled={busy}
                      onChange={(e) => startTransition(() => void setCalendarSportName(s.id, e.target.value || null))}
                      aria-label={`Sport for ${s.name}`}
                      className="h-7 rounded-full border border-hairline bg-surface px-2.5 text-xs text-ink outline-none focus:border-accent"
                    >
                      <option value="">From the title</option>
                      {SPORTS.map((x) => (
                        <option key={x} value={x}>
                          {x}
                        </option>
                      ))}
                    </Select>
                  </label>
                )}
                {/* 0.920.0: the days each person plays; none = every game. */}
                {s.sportWorkout && !s.isFamily && (
                  <div className="mt-1.5 space-y-1 pl-[1.375rem]">
                    {[...(s.userId ? [s.userId] : []), ...s.memberIds]
                      .filter((id, i, a) => a.indexOf(id) === i)
                      .map((uid) => {
                        const who = people.find((p) => p.id === uid)?.name ?? "";
                        const on = s.playDays[uid] ?? [];
                        return (
                          <div key={uid} className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                            <span className="w-20 truncate">{who} plays</span>
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                              <button
                                key={i}
                                type="button"
                                disabled={busy}
                                aria-pressed={on.includes(i)}
                                aria-label={["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i]}
                                onClick={() =>
                                  startTransition(
                                    () => void setSportPlayDays(s.id, uid, on.includes(i) ? on.filter((x) => x !== i) : [...on, i]),
                                  )
                                }
                                className={`h-7 w-7 rounded-full text-xs font-semibold ${
                                  on.includes(i) ? "bg-accent text-on-accent" : "border border-hairline bg-surface text-ink"
                                }`}
                              >
                                {d}
                              </button>
                            ))}
                            <span>{on.length ? "" : "every game"}</span>
                          </div>
                        );
                      })}
                  </div>
                )}
                <label className="mt-1 flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={s.isWork}
                    disabled={busy}
                    onChange={(e) =>
                      startTransition(
                        () => void setCalendarWork(s.id, e.target.checked),
                      )
                    }
                    className="h-3.5 w-3.5"
                  />
                  Work shifts
                </label>

                {editMode && (
                  <div className="mt-2 space-y-1">
                    <label className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      {s.forceDuration ? "Event length:" : "Default length for events with no end time:"}
                      <input
                        type="number"
                        min={5}
                        step={5}
                        defaultValue={s.defaultDurationMin ?? ""}
                        placeholder="60"
                        disabled={busy}
                        onBlur={(e) =>
                          startTransition(
                            () =>
                              void setCalendarDefaultDuration(
                                s.id,
                                e.target.value.trim() ? Number(e.target.value) : null,
                              ),
                          )
                        }
                        className="w-16 rounded-md border border-hairline bg-surface px-2 py-1 text-xs"
                      />
                      min
                    </label>
                    <label className="flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={s.forceDuration}
                        disabled={busy}
                        onChange={(e) =>
                          startTransition(
                            () => void setCalendarForceDuration(s.id, e.target.checked),
                          )
                        }
                        className="h-3.5 w-3.5"
                      />
                      Force this length on every event (ignore the feed&apos;s own end times)
                    </label>
                  </div>
                )}
                {editMode && (
                  <div className="mt-2">
                    {editingPeople === s.id ? (
                      <div className="rounded-lg border border-hairline p-3 text-sm">
                        <label className="block text-xs font-medium text-muted">
                          Belongs to
                        </label>
                        <Select
                          value={draftOwner}
                          onChange={(e) => setDraftOwner(e.target.value)}
                          className="mt-1 h-9 w-full rounded-full border border-hairline bg-surface px-4 text-sm select-caret"
                        >
                          <option value="family">Family (shared)</option>
                          {people.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </Select>
                        <p className="mt-2 text-xs font-medium text-muted">
                          Also shared with
                        </p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {people
                            .filter((p) => p.id !== draftOwner)
                            .map((p) => (
                              <label key={p.id} className="flex items-center gap-1.5 text-xs">
                                <input
                                  type="checkbox"
                                  checked={draftMembers.has(p.id)}
                                  onChange={(e) =>
                                    setDraftMembers((prev) => {
                                      const n = new Set(prev);
                                      if (e.target.checked) n.add(p.id);
                                      else n.delete(p.id);
                                      return n;
                                    })
                                  }
                                  className="h-3.5 w-3.5"
                                />
                                {p.name}
                              </label>
                            ))}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => savePeople(s.id)}
                            className="h-8 rounded-full bg-accent px-4 text-xs font-medium text-on-accent"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPeople(null)}
                            className="h-8 rounded-full px-4 text-xs font-medium text-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openPeople(s)}
                          className="inline-flex h-8 items-center rounded-full border border-hairline bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
                        >
                          Edit people
                        </button>
                        {s.canRetire && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              if (
                                confirm(
                                  `Retire "${s.name}"? Its events stay on the calendar as regular events and the subscription is removed.`,
                                )
                              ) {
                                startTransition(() => void retireCalendar(s.id));
                              }
                            }}
                            className="inline-flex h-8 items-center rounded-full border border-hairline bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
                          >
                            Retire
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {editMode && (
                <button
                  type="button"
                  aria-label={`Remove ${s.name}`}
                  title="Remove subscription"
                  disabled={busy}
                  onClick={() => {
                    if (confirm(`Remove "${s.name}" and its events?`)) {
                      startTransition(() => void removeCalendar(s.id));
                    }
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </Card>
      )}

      {subscriptions.length > 0 && (
        <button
          type="button"
          disabled={busy}
          onClick={() => startTransition(() => void refreshCalendars())}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
        >
          <RefreshIcon className="h-4 w-4" />
          {busy ? "Refreshing\u2026" : "Refresh all now"}
        </button>
      )}
    </div>
  );
}
