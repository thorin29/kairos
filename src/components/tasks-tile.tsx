"use client";

import type { ReactNode } from "react";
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
 * A repeating task shows once, at its next date. The tile opens the Tasks
 * page, where they're checked off (like Chores and School).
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
  const now = [...late, ...today];
  const shownNow = now.slice(0, SHOWN);
  const shownAhead = upcoming.slice(0, Math.max(0, SHOWN - shownNow.length));
  const more = now.length - shownNow.length + (upcomingTotal - shownAhead.length);
  const lateCount = late.filter((l) => !l.done).length;
  const allDone = lateCount === 0 && today.length > 0 && today.every((l) => l.done);

  const line = (l: TasksTileLine) => (
    <span key={l.id} className="flex items-start gap-2">
      <span
        aria-hidden
        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: l.done ? "#16a34a" : l.late ? "#dc2626" : color }}
      />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-semibold ${l.done ? "text-muted line-through" : ""}`}>{l.title}</span>
        <span className={`tabular block truncate text-xs ${l.late && !l.done ? "font-medium text-red-700" : "text-muted"}`}>
          {taskWhen(l.dueISO, todayISO, l.dueMinute)}
        </span>
      </span>
    </span>
  );

  return (
    <HomeTile
        icon={icon}
        color={color}
        label="Tasks"
        state={allDone ? "done" : lateCount ? "overdue" : "normal"}
        badge={lateCount ? String(lateCount) : null}
        href={href}
      >
        {shownNow.map(line)}
        {shownAhead.length > 0 && shownNow.length > 0 && (
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Upcoming</span>
        )}
        {shownAhead.map(line)}
        {more > 0 && <span className="text-xs text-muted">+{more} more</span>}
      </HomeTile>
  );
}
