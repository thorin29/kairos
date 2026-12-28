"use client";

import { Modal } from "@/components/modal";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { PersonAvatar } from "@/components/person-filter";
import { AddTaskForm } from "@/components/add-task-form";
import { formatDue } from "@/lib/dates";

export type TaskLite = { id: string; title: string; dueISO: string; overdue?: boolean; recurring?: boolean; repeat?: string };
export type TaskPerson = {
  id: string;
  name: string;
  color: string | null;
  avatarPath: string | null;
  avatarPosition: string | null;
  open: TaskLite[];
  done: TaskLite[];
};

type ActPerson = { id: string; name: string; color: string };

export function TasksClient({
  people,
  canActIds,
  canActPeople,
  today,
}: {
  people: TaskPerson[];
  canActIds: string[];
  canActPeople: ActPerson[];
  today: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Derive from the live list so the modal refreshes after a task is toggled.
  const selected = people.find((p) => p.id === selectedId) ?? null;

  return (
    <>
      {canActPeople.length > 0 && (
        <div className="mb-6">
          <AddTaskForm people={canActPeople} defaultDate={today} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {people.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className="text-left"
          >
            <Card className="p-5 transition-colors hover:border-accent">
              <div className="flex items-center gap-3">
                <PersonAvatar
                  name={p.name}
                  color={p.color ?? "#64748b"}
                  avatarPath={p.avatarPath}
                  avatarPosition={p.avatarPosition}
                />
                <span className="font-display font-semibold">{p.name}</span>
                <span className="ml-auto text-xs text-muted">
                  {p.open.length === 0 ? "all clear" : `${p.open.length} open`}
                </span>
              </div>
            </Card>
          </button>
        ))}
      </div>

      {selected && (
        <TasksModal
          person={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}

function TasksModal({
  person,
  onClose,
}: {
  person: TaskPerson;
  onClose: () => void;
}) {
  const [showDone, setShowDone] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Modal title={`${person.name}\u2019s tasks`} onClose={onClose}><div className="space-y-4 rounded-2xl border border-hairline bg-surface p-4 sm:p-5">

        <div>
          <div className="mb-4 flex items-center gap-3">
            <PersonAvatar
              name={person.name}
              color={person.color ?? "#64748b"}
              avatarPath={person.avatarPath}
              avatarPosition={person.avatarPosition}
            />
            <span className="font-display text-lg font-semibold">{person.name}</span>
          </div>

          {person.open.length === 0 && (
            <p className="text-sm text-muted">No open tasks.</p>
          )}
          <ul className="space-y-2">
            {person.open.map((t) => (
              <li key={t.id} className="flex items-center gap-2.5 text-sm">
                {t.recurring ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-label="Repeats">
                    <path d="M17 2l4 4-4 4" />
                    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                    <path d="M7 22l-4-4 4-4" />
                    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                  </svg>
                ) : (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-hairline" />
                )}
                <span className="flex-1 font-medium">{t.title}</span>
                {t.recurring ? (
                  // The next due date too (v0.827.2).
                  <span className={`tabular text-xs ${t.overdue ? "font-medium text-red-700" : "text-muted"}`}>
                    {t.repeat} · next due {formatDue(t.dueISO)}
                  </span>
                ) : (
                  <span className={`tabular text-xs ${t.overdue ? "font-medium text-red-700" : "text-muted"}`}>
                    due {formatDue(t.dueISO)}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {person.done.length > 0 && (
            <div className="mt-4 border-t border-hairline pt-3">
              <button
                type="button"
                onClick={() => setShowDone((v) => !v)}
                className="text-xs font-medium text-muted hover:text-accent"
              >
                {showDone ? "Hide" : "Show"} {person.done.length} completed
              </button>
              {showDone && (
                <ul className="mt-2 space-y-2">
                  {person.done.map((t) => (
                    <li key={t.id} className="flex items-center gap-2.5 text-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 12.5 4.5 4.5L19 7" />
                        </svg>
                      </span>
                      <span className="flex-1 text-muted line-through">{t.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div></Modal>
  );
}
