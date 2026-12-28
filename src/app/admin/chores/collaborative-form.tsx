"use client";

import { Select } from "@/components/select";

import { useState, useTransition } from "react";
import { DateField } from "@/components/date-field";
import { addCollaborativeChore } from "@/lib/actions/chores";
import { PlusIcon } from "@/components/icons";
import { DAY_NAMES } from "@/lib/days";

type Person = { id: string; name: string; color: string };

const FREQUENCIES = [
  { weeks: 1, label: "Every week" },
  { weeks: 2, label: "Every other week" },
  { weeks: 3, label: "Every 3 weeks" },
  { weeks: 4, label: "Every 4 weeks" },
];

export function CollaborativeForm({
  chores,
  people,
}: {
  chores: { id: string; title: string }[];
  people: Person[];
}) {
  const [choreId, setChoreId] = useState("");
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [dayOfWeek, setDayOfWeek] = useState(6); // Saturday
  const [intervalWeeks, setIntervalWeeks] = useState(1);
  const [startISO, setStartISO] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (id: string) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await addCollaborativeChore({
        choreId,
        userIds: [...chosen],
        dayOfWeek,
        intervalWeeks,
        startISO,
      });
      if (result.error) {
        setError(result.error);
      } else {
        setChoreId("");
        setChosen(new Set());
        setIntervalWeeks(1);
      }
    });
  };

  const field =
    "h-11 rounded-full border border-hairline bg-surface px-4 outline-none focus:border-accent";

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        One chore several people share &mdash; everyone assigned has to do their
        part. Each person gets it on their own list; the chore is finished once
        they&rsquo;ve all done it.
      </p>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Chore</label>
        <Select
          value={choreId}
          onChange={(e) => setChoreId(e.target.value)}
          className={`${field} w-full sm:max-w-sm`}
        >
          <option value="">Choose a chore</option>
          {chores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Who shares it</label>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => {
            const on = chosen.has(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={[
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  on
                    ? "border-accent bg-accent text-on-accent"
                    : "border-hairline bg-surface text-muted hover:border-accent",
                ].join(" ")}
              >
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: on ? "#fff" : p.color }}
                />
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Day</label>
          <Select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value))}
            className={field}
          >
            {DAY_NAMES.map((name, day) => (
              <option key={day} value={day}>
                {name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">How often</label>
          <Select
            value={intervalWeeks}
            onChange={(e) => setIntervalWeeks(Number(e.target.value))}
            className={field}
          >
            {FREQUENCIES.map((f) => (
              <option key={f.weeks} value={f.weeks}>
                {f.label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Starting</label>
          <DateField
            value={startISO}
            onChange={setStartISO}
            ariaLabel="Starting"
            className={`tabular ${field}`}
          />
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-sm transition-all hover:shadow-md disabled:opacity-50"
        >
          <PlusIcon className="h-4 w-4" />
          Add collaborative chore
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
