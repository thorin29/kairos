"use client";

import { useState, useTransition } from "react";
import { deleteTask, loadTaskForEdit, updateTaskFull } from "@/lib/actions/tasks";
import { TaskFormPopup, type TaskFormValues } from "@/components/add-task-fab";
import { formatDue } from "@/lib/dates";
import { Card } from "@/components/ui";
import { PencilIcon, TrashIcon, CheckIcon } from "@/components/icons";

export type AdminPerson = { id: string; name: string; color: string };
export type AdminTask = {
  id: string;
  userId: string;
  title: string;
  dueISO: string;
  done: boolean;
  overdue: boolean;
};

export function TasksAdmin({
  people,
  tasks,
  today,
}: {
  people: AdminPerson[];
  tasks: AdminTask[];
  today: string;
}) {
  const [editMode, setEditMode] = useState(false);

  const groups = people
    .map((p) => ({ person: p, items: tasks.filter((t) => t.userId === p.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm text-muted">
          {tasks.length} task{tasks.length === 1 ? "" : "s"}
        </span>
        <button
          type="button"
          onClick={() => setEditMode((v) => !v)}
          aria-label={editMode ? "Done editing" : "Edit the whole list"}
          className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
            editMode
              ? "border-accent bg-accent/10 text-accent"
              : "border-hairline bg-surface text-muted hover:border-accent hover:text-accent"
          }`}
        >
          {editMode ? (
            <CheckIcon className="h-4 w-4" />
          ) : (
            <PencilIcon className="h-4 w-4" />
          )}
          {editMode ? "Done" : "Edit"}
        </button>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-hairline p-6 text-center text-sm text-muted">
          No tasks yet.
        </p>
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.person.id}>
              <div className="mb-2 flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: g.person.color }}
                />
                <h3 className="font-display text-sm font-semibold">
                  {g.person.name}
                </h3>
              </div>
              <Card className="divide-y divide-hairline">
                {g.items.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    people={people}
                    today={today}
                    editMode={editMode}
                  />
                ))}
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function TaskRow({
  task,
  people,
  today,
  editMode,
}: {
  task: AdminTask;
  people: AdminPerson[];
  today: string;
  editMode: boolean;
}) {
  const [pending, start] = useTransition();
  // The full task form (v0.839), the same as the app's Edit task: due time,
  // repeat and reminders as well as name, day and person.
  const [form, setForm] = useState<TaskFormValues | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openEdit = () =>
    start(async () => {
      setError(null);
      const d = await loadTaskForEdit(task.id);
      if (!d) {
        setError("That task no longer exists.");
        return;
      }
      setForm({
        userId: d.userId,
        title: d.title,
        dueDate: d.recurring ? d.startDate : d.dueDate,
        dueMinute: d.dueMinute,
        reminders: d.reminders.length > 0 ? d.reminders : d.notifyMinutes != null ? [-d.notifyMinutes] : [],
        recur: d.recurring
          ? { freq: d.freq, interval: d.interval, byday: d.byday, endMode: d.endMode, maxCount: d.maxCount, until: d.until }
          : null,
        check: d.check,
      });
    });

  return (
    <div className={`flex items-center gap-3 p-4 ${pending ? "opacity-50" : ""}`}>
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium ${
            task.done ? "text-muted line-through" : ""
          }`}
        >
          {task.title}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          <span className={`tabular ${task.overdue ? "font-medium text-red-700" : ""}`}>
            due {formatDue(task.dueISO)}
          </span>
          {task.done && <span className="ml-2">· done</span>}
        </p>
        {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
      </div>
      {form && (
        <TaskFormPopup
          heading="Edit task"
          saveLabel="Save"
          people={people}
          defaultDate={today}
          initial={form}
          onSave={(v) => updateTaskFull(task.id, v)}
          onClose={() => setForm(null)}
        />
      )}

      {editMode && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`Edit ${task.title}`}
            disabled={pending}
            onClick={openEdit}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent/10 hover:text-accent disabled:opacity-40"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${task.title}`}
            disabled={pending}
            onClick={() => {
              if (confirm(`Delete "${task.title}"?`)) {
                start(() => void deleteTask(task.id));
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
