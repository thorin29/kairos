"use client";

import { Select } from "@/components/select";

import { useState, useTransition } from "react";
import { addTaskFull } from "@/lib/actions/tasks";
import { DateField } from "@/components/date-field";
import { formatDueShort } from "@/lib/dates";
import { Popup } from "@/components/popup";
import { BellIcon, PlusIcon } from "@/components/icons";
import {
  MAX_REMINDERS,
  TIMED_CHOICES,
  clock,
  dayReminder,
  leadMinutes,
  periodMinutes,
  reminderLabel,
} from "@/lib/tasks/reminders";

type Person = { id: string; name: string; color: string };
const DAYS = [
  ["MO", "M"],
  ["TU", "T"],
  ["WE", "W"],
  ["TH", "T"],
  ["FR", "F"],
  ["SA", "S"],
  ["SU", "S"],
] as const;
const FIELD = "h-11 w-full rounded-xl border border-hairline bg-surface px-3 outline-none focus:border-accent";
const LABEL = "mb-1.5 block text-sm font-medium";
/** Day reminders for a task with no time, and the time each starts at. */
const DAY_CHOICES: [number, string, number][] = [
  [0, "On the day", 8 * 60],
  [1, "1 day before", 19 * 60],
  [2, "2 days before", 19 * 60],
  [7, "1 week before", 19 * 60],
];

export type TaskFormValues = {
  userId: string;
  title: string;
  dueDate: string | null;
  dueMinute: number | null;
  reminders: number[];
  recur: { freq: string; interval: number; byday: string[]; endMode: string; maxCount: number | null; until: string } | null;
  /** Check and replace (0.918.0): months to check, to replace by, and when last replaced. */
  check?: { checks: number[]; replace: number; lastReplaced: string | null; dueMinute?: number | null; reminders?: number[] } | null;
};

/** Months a check or replacement can be at. */
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 24, 30, 36, 48, 60];
const monthsLabel = (n: number) => `${n} ${n === 1 ? "month" : "months"}`;
/** YYYY-MM-DD `n` months on, the day kept. */
function monthsOn(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = (t % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const fromTime = (v: string) => {
  const [h, m] = v.split(":").map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

/**
 * Add a task (v0.803): a round + in the bottom-right corner (left of the
 * admin lock, v0.804) opens a pop-up with the app's choices — who, due date
 * and time, repeat, reminders (v0.839). Nothing on the page moves.
 */
export function AddTaskFab({ people, defaultUserId, defaultDate }: { people: Person[]; defaultUserId?: string; defaultDate: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Add a task"
        title="Add a task"
        className="fixed bottom-2 right-[4.5rem] z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg transition-transform hover:scale-105"
      >
        <PlusIcon className="h-6 w-6" />
      </button>
      {open && (
        <TaskFormPopup
          heading="Add a task"
          saveLabel="Add"
          people={people}
          defaultDate={defaultDate}
          initial={{ userId: defaultUserId ?? people[0]?.id ?? "", title: "", dueDate: defaultDate, dueMinute: null, reminders: [], recur: null, check: null }}
          onSave={(v) => addTaskFull({ ...v, notifyMinutes: null })}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

/**
 * The task form (v0.839), for adding and for editing: who, the due day and
 * an optional time, repeat, and up to five reminders. "Add reminder" steps
 * to a pick list inside the same pop-up.
 */
export function TaskFormPopup({
  heading,
  saveLabel,
  people,
  defaultDate,
  initial,
  onSave,
  onClose,
}: {
  heading: string;
  saveLabel: string;
  people: Person[];
  defaultDate: string;
  initial: TaskFormValues;
  onSave: (v: TaskFormValues) => Promise<{ error: string | null }>;
  onClose: () => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(initial.title);
  const [who, setWho] = useState(initial.userId);
  const [due, setDue] = useState(initial.dueDate ?? defaultDate);
  const [repeat, setRepeat] = useState(initial.recur != null);
  const [freq, setFreq] = useState(initial.recur?.freq ?? "WEEKLY");
  const [interval, setEvery] = useState(initial.recur?.interval ?? 1);
  const [days, setDays] = useState<string[]>(initial.recur?.byday ?? []);
  const [ends, setEnds] = useState(initial.recur?.endMode ?? "NEVER");
  const [count, setCount] = useState(initial.recur?.maxCount ?? 5);
  const [until, setUntil] = useState(initial.recur?.until || defaultDate);
  const [dueMinute, setDueMinute] = useState<number | null>(initial.dueMinute);
  const [reminders, setReminders] = useState<number[]>(initial.reminders);
  // Check and replace (0.918.0).
  const [checkOn, setCheckOn] = useState(initial.check != null);
  const [checks, setChecks] = useState<number[]>(initial.check?.checks ?? [6, 9]);
  const [replaceBy, setReplaceBy] = useState(initial.check?.replace ?? 12);
  const [replacedOn, setReplacedOn] = useState(initial.check?.lastReplaced || defaultDate);
  // The "Add reminder" step: the list, or a day reminder waiting for its time.
  const [step, setStep] = useState<"form" | "pick">("form");
  const [dayPick, setDayPick] = useState<{ days: number; name: string; minute: number } | null>(null);
  const [custom, setCustom] = useState({ amount: 30, unit: 1 });

  const period = repeat ? periodMinutes({ freq, interval, byday: days }) : null;
  const fits = (r: number, dm: number | null = dueMinute) => period == null || leadMinutes(r, dm) < period;
  const addReminder = (r: number) => {
    setReminders((list) => [...new Set([...list, r])].sort((a, b) => b - a).slice(0, MAX_REMINDERS));
    setStep("form");
    setDayPick(null);
  };

  const save = () =>
    start(async () => {
      const res = await onSave({
        userId: who,
        title,
        dueDate: due || null,
        dueMinute,
        reminders: reminders.filter((r) => fits(r)),
        recur: repeat && !checkOn ? { freq, interval, byday: days, endMode: ends, maxCount: ends === "COUNT" ? count : null, until } : null,
        // Its reminders go on every check (0.919.0).
        check: checkOn ? { checks, replace: replaceBy, lastReplaced: replacedOn, dueMinute, reminders: reminders.filter((r) => fits(r)) } : null,
      });
      if (res.error) setError(res.error);
      else onClose();
    });
  const chip = (on: boolean) =>
    `h-9 rounded-full px-3 text-sm font-semibold ${on ? "bg-accent text-on-accent" : "border border-hairline bg-surface hover:border-accent"}`;
  const option = "flex w-full items-center rounded-xl px-3 py-3 text-left text-[15px] font-medium hover:bg-ground";

  if (step === "pick") {
    const customMin = Math.min(40320, Math.max(1, Math.round(custom.amount)) * custom.unit);
    return (
      <Popup page title="Add reminder" onClose={onClose} onBack={() => { setStep("form"); setDayPick(null); }}>
        {dueMinute != null ? (
          <div className="space-y-1">
            {TIMED_CHOICES.filter((r) => !reminders.includes(r) && fits(r)).map((r) => (
              <button key={r} type="button" className={option} onClick={() => addReminder(r)}>
                {reminderLabel(r, dueMinute)}
              </button>
            ))}
            <div className="mt-3 rounded-xl border border-hairline p-3">
              <span className={LABEL}>Custom</span>
              <div className="flex items-center gap-2 text-sm">
                <input
                  type="number"
                  min={1}
                  value={custom.amount}
                  onChange={(e) => setCustom((c) => ({ ...c, amount: Number(e.target.value) || 1 }))}
                  className="tabular h-10 w-20 rounded-xl border border-hairline bg-surface px-2 text-center outline-none focus:border-accent"
                />
                <Select
                  value={custom.unit}
                  onChange={(e) => setCustom((c) => ({ ...c, unit: Number(e.target.value) }))}
                  className="h-10 rounded-xl border border-hairline bg-surface px-2 outline-none focus:border-accent"
                >
                  <option value={1}>minutes</option>
                  <option value={60}>hours</option>
                  <option value={1440}>days</option>
                  <option value={10080}>weeks</option>
                </Select>
                <span className="text-muted">before</span>
                <button
                  type="button"
                  disabled={!fits(customMin)}
                  onClick={() => addReminder(customMin)}
                  className="ml-auto h-10 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-40"
                >
                  Add
                </button>
              </div>
              {!fits(customMin) && <p className="mt-2 text-xs font-medium text-red-700">Too early for how often it repeats.</p>}
            </div>
          </div>
        ) : dayPick ? (
          <div className="space-y-3">
            <p className="text-[15px] font-medium">{dayPick.name} at</p>
            <input
              type="time"
              value={toTime(dayPick.minute)}
              onChange={(e) => {
                const m = fromTime(e.target.value);
                if (m != null) setDayPick({ ...dayPick, minute: m });
              }}
              className={`tabular ${FIELD}`}
            />
            {(() => {
              const r = dayReminder(dayPick.days, dayPick.minute);
              return (
                <>
                  {!fits(r, null) && <p className="text-xs font-medium text-red-700">Too early for how often it repeats.</p>}
                  <button
                    type="button"
                    disabled={!fits(r, null) || reminders.includes(r)}
                    onClick={() => addReminder(r)}
                    className="h-10 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent disabled:opacity-40"
                  >
                    Add {clock(dayPick.minute)}
                  </button>
                </>
              );
            })()}
          </div>
        ) : (
          <div className="space-y-1">
            {DAY_CHOICES.filter(([d]) => period == null || d * 1440 < period).map(([d, name, minute]) => (
              <button key={d} type="button" className={option} onClick={() => setDayPick({ days: d, name, minute })}>
                {name}&hellip;
              </button>
            ))}
          </div>
        )}
      </Popup>
    );
  }

  return (
    <Popup page
      title={heading}
      onClose={onClose}
      footer={
        <div className="flex items-center gap-2">
          {error && <p className="mr-auto text-sm font-medium text-red-700">{error}</p>}
          <button type="button" onClick={onClose} className="ml-auto h-10 rounded-full border border-hairline px-4 text-sm font-semibold">
            Cancel
          </button>
          <button type="button" disabled={pending} onClick={save} className="h-10 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent disabled:opacity-50">
            {pending ? "Saving…" : saveLabel}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label className={LABEL} htmlFor="fab-title">Task</label>
          <input id="fab-title" autoFocus value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder={checkOn ? "Check HVAC filter" : "What needs doing?"} className={FIELD} />
        </div>
        {people.length > 1 && (
          <div>
            <span className={LABEL}>For</span>
            <div className="flex flex-wrap gap-1.5">
              {people.map((p) => (
                <button key={p.id} type="button" onClick={() => setWho(p.id)} className={chip(who === p.id)}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}
        {!checkOn && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={LABEL}>{repeat ? "Starts" : "Due"}</span>
            <DateField value={due} onChange={(v) => setDue(v || defaultDate)} ariaLabel="Due date" className={`tabular ${FIELD}`} />
          </div>
          <div>
            <label className={LABEL} htmlFor="fab-time">Due time</label>
            <div className="flex items-center gap-1.5">
              <input
                id="fab-time"
                type="time"
                value={dueMinute == null ? "" : toTime(dueMinute)}
                onChange={(e) => {
                  const m = e.target.value ? fromTime(e.target.value) : null;
                  // Reminders count from the due time or from the day, so
                  // switching between them starts the list over.
                  if ((m == null) !== (dueMinute == null)) setReminders([]);
                  setDueMinute(m);
                }}
                className={`tabular ${FIELD}`}
              />
              {dueMinute != null && (
                <button
                  type="button"
                  onClick={() => {
                    setDueMinute(null);
                    setReminders([]);
                  }}
                  aria-label="Any time that day"
                  className="h-11 shrink-0 rounded-xl border border-hairline px-2 text-sm text-muted hover:border-accent"
                >
                  &#10005;
                </button>
              )}
            </div>
          </div>
        </div>
        )}
        {!checkOn && (
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} className="h-5 w-5 accent-[var(--color-accent)]" />
          Repeat
        </label>
        )}
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={checkOn}
            onChange={(e) => {
              setCheckOn(e.target.checked);
              if (e.target.checked) setRepeat(false);
              // It's a check, not the job itself (0.931.0).
              if (e.target.checked && !title.trim()) setTitle("Check ");
            }}
            className="h-5 w-5 accent-[var(--color-accent)]"
          />
          <span>
            Check &amp; replace
            <span className="block text-xs font-normal text-muted">Checks at set months, and starts over when replaced</span>
          </span>
        </label>
        {checkOn && (
          <div className="space-y-2 rounded-xl border border-hairline p-3 text-sm">
            {checks.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-24">Check</span>
                <Select
                  aria-label={`Check ${i + 1}`}
                  value={String(m)}
                  onChange={(e) => setChecks((c) => c.map((x, j) => (j === i ? Number(e.target.value) : x)).sort((a, b) => a - b))}
                  className="h-10 flex-1 rounded-xl border border-hairline bg-surface px-3"
                >
                  {MONTHS.filter((n) => n < replaceBy).map((n) => (
                    <option key={n} value={n}>
                      {monthsLabel(n)}
                    </option>
                  ))}
                </Select>
                <button
                  type="button"
                  aria-label="Remove check"
                  onClick={() => setChecks((c) => c.filter((_, j) => j !== i))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ground"
                >
                  &#10005;
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <span className="w-24 font-semibold">Replace by</span>
              <Select
                aria-label="Replace by"
                value={String(replaceBy)}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setReplaceBy(n);
                  setChecks((c) => c.filter((x) => x < n));
                }}
                className="h-10 flex-1 rounded-xl border border-hairline bg-surface px-3"
              >
                {MONTHS.map((n) => (
                  <option key={n} value={n}>
                    {monthsLabel(n)}
                  </option>
                ))}
              </Select>
              <span className="w-8" />
            </div>
            {checks.length < 6 && MONTHS.some((n) => n < replaceBy && !checks.includes(n)) && (
              <button
                type="button"
                onClick={() =>
                  setChecks((c) => {
                    const free = MONTHS.filter((n) => n < replaceBy && !c.includes(n));
                    const after = free.find((n) => n > (c[c.length - 1] ?? 0)) ?? free[0];
                    return [...c, after].sort((a, b) => a - b);
                  })
                }
                className="flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                <PlusIcon className="h-4 w-4" />
                Add a check
              </button>
            )}
            <div className="flex items-center gap-2 pt-1">
              <span className="w-24">Last replaced</span>
              <DateField value={replacedOn} onChange={(v) => setReplacedOn(v || defaultDate)} ariaLabel="Last replaced" className="tabular h-10 flex-1 rounded-xl border border-hairline bg-surface px-3" />
            </div>
            <p className="text-xs text-muted">
              {checks.length ? "First check" : "Replace by"} {formatDueShort(monthsOn(replacedOn, checks[0] ?? replaceBy))}
            </p>
          </div>
        )}
        {repeat && !checkOn && (
          <div className="space-y-3 rounded-xl border border-hairline p-3">
            <div className="flex items-center gap-2 text-sm">
              <span>Every</span>
              <input
                type="number"
                min={1}
                max={999}
                value={interval}
                onChange={(e) => setEvery(Math.max(1, Number(e.target.value) || 1))}
                className="tabular h-10 w-16 rounded-xl border border-hairline bg-surface px-2 text-center outline-none focus:border-accent"
              />
              <Select value={freq} onChange={(e) => setFreq(e.target.value)} className="h-10 rounded-xl border border-hairline bg-surface px-2 outline-none focus:border-accent">
                <option value="DAILY">{interval === 1 ? "day" : "days"}</option>
                <option value="WEEKLY">{interval === 1 ? "week" : "weeks"}</option>
                <option value="MONTHLY">{interval === 1 ? "month" : "months"}</option>
                <option value="YEARLY">{interval === 1 ? "year" : "years"}</option>
              </Select>
            </div>
            {freq === "WEEKLY" && (
              <div className="flex gap-1">
                {DAYS.map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDays((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]))}
                    className={`h-9 w-9 rounded-full text-sm font-semibold ${days.includes(k) ? "bg-accent text-on-accent" : "border border-hairline"}`}
                    aria-pressed={days.includes(k)}
                    aria-label={k}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className="mr-1">Ends</span>
              <button type="button" onClick={() => setEnds("NEVER")} className={chip(ends === "NEVER")}>Never</button>
              <button type="button" onClick={() => setEnds("UNTIL")} className={chip(ends === "UNTIL")}>On</button>
              <button type="button" onClick={() => setEnds("COUNT")} className={chip(ends === "COUNT")}>After</button>
              {ends === "UNTIL" && <DateField value={until} onChange={(v) => setUntil(v || defaultDate)} ariaLabel="End date" className="tabular h-9 rounded-xl border border-hairline bg-surface px-2" />}
              {ends === "COUNT" && (
                <span className="flex items-center gap-1">
                  <input type="number" min={1} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} className="tabular h-9 w-14 rounded-xl border border-hairline bg-surface px-2 text-center" />
                  times
                </span>
              )}
            </div>
          </div>
        )}
        {(
        <div>
          <span className={LABEL}>{checkOn ? "Reminders for each check" : "Reminders"}</span>
          {reminders.map((r) => (
            <div key={r} className="flex items-center gap-2.5 py-1.5">
              <BellIcon className="h-[18px] w-[18px] shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px]">{reminderLabel(r, dueMinute)}</span>
                {!fits(r) && <span className="block text-xs font-medium text-red-700">Too early for how often it repeats</span>}
              </span>
              <button
                type="button"
                aria-label="Remove reminder"
                onClick={() => setReminders((list) => list.filter((x) => x !== r))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ground"
              >
                &#10005;
              </button>
            </div>
          ))}
          {reminders.length < MAX_REMINDERS && (
            <button
              type="button"
              onClick={() => setStep("pick")}
              className="mt-1 flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
            >
              <PlusIcon className="h-4 w-4" />
              Add reminder
            </button>
          )}
        </div>
        )}
      </div>
    </Popup>
  );
}
