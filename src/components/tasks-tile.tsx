"use client";

import { useTransition, type ReactNode } from "react";
import { toggleTask } from "@/lib/actions/tasks";
import { HomeTile } from "@/components/home-tile";
import { taskWhen } from "@/lib/tasks/reminders";

export type TasksTileLine = {
  id: string;
  title: string;
  dueISO: string;
  dueMinute: number | null;
  done: boolean;
  late: boolean;
};

const SHOWN = 3;

/**
 * The Tasks tile (v0.839), the same as the app's: late tasks (red), today's,
 * then what's coming up, each with when it's due ("Tomorrow · 7:00 PM").
 * A repeating task shows once, at its next date. Lines tick off with a tap.
 */
export function TasksTile({
  icon,
  color,
  late,
  today,
  upcoming,
  upcomingTotal,
  todayISO,
  href,
}: {
  icon: ReactNode;
  color: string;
  late: TasksTileLine[];
  today: TasksTileLine[];
  upcoming: TasksTileLine[];
  upcomingTotal: number;
  todayISO: string;
  href: string;
}) {
  const [pending, start] = useTransition();
  const now = [...late, ...today];
  const shownNow = now.slice(0, SHOWN);
  const shownAhead = upcoming.slice(0, Math.max(0, SHOWN - shownNow.length));
  const more = now.length - shownNow.length + (upcomingTotal - shownAhead.length);
  const lateCount = late.filter((l) => !l.done).length;
  const allDone = lateCount === 0 && today.length > 0 && today.every((l) => l.done);

  const line = (l: TasksTileLine) => (
    <button
      key={l.id}
      type="button"
      disabled={pending}
      onClick={() => start(() => void toggleTask(l.id))}
      aria-label={l.done ? `Mark ${l.title} not done` : `Mark ${l.title} done`}
      className="flex w-full items-start gap-2 rounded-lg text-left hover:bg-ground/60 disabled:opacity-60"
    >
      <span
        aria-hidden
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-2 text-[10px] font-bold ${
          l.done ? "border-emerald-600 bg-emerald-600 text-white" : ""
        }`}
        style={l.done ? undefined : { borderColor: l.late ? "#dc2626" : color }}
      >
        {l.done ? "✓" : ""}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-semibold ${l.done ? "text-muted line-through" : ""}`}>{l.title}</span>
        <span className={`tabular block truncate text-xs ${l.late && !l.done ? "font-medium text-red-700" : "text-muted"}`}>
          {taskWhen(l.dueISO, todayISO, l.dueMinute)}
        </span>
      </span>
    </button>
  );

  return (
    <div className={pending ? "opacity-70" : undefined}>
      <HomeTile
        icon={icon}
        color={color}
        label="Tasks"
        state={allDone ? "done" : lateCount ? "overdue" : "normal"}
        badge={lateCount ? String(lateCount) : null}
        headerHref={href}
      >
        {shownNow.map(line)}
        {shownAhead.length > 0 && shownNow.length > 0 && (
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Upcoming</span>
        )}
        {shownAhead.map(line)}
        {more > 0 && <span className="text-xs text-muted">+{more} more</span>}
      </HomeTile>
    </div>
  );
}
