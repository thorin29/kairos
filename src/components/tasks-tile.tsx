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

const SHOWN = 2;

/**
 * The Tasks tile (v0.839), the same as the app's: late tasks (red), today's,
 * then what's coming up (two shown, v0.841), each with when it's due ("Tomorrow · 7:00 PM").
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
  // Sized like Workouts (v0.841): two tasks, then "+N more", so the tile is
  // never taller than the others.
  const all = [...now, ...upcoming];
  const total = now.length + Math.max(upcomingTotal, upcoming.length);
  const shown = all.slice(0, SHOWN);
  const more = total - shown.length;
  const lateCount = late.filter((l) => !l.done).length;
  const allDone = lateCount === 0 && today.length > 0 && today.every((l) => l.done);

  // The Workouts tile's line: a tiny dot, the name, the detail under it.
  const line = (l: TasksTileLine) => (
    <span key={l.id} className="grid min-w-0 grid-cols-[0.25rem_minmax(0,1fr)] items-baseline gap-x-2">
      <span aria-hidden className={`h-1 w-1 -translate-y-[0.2em] rounded-full ${l.done ? "bg-emerald-600" : l.late ? "bg-red-600" : "bg-muted/50"}`} />
      <span className={`truncate text-[15px] font-semibold lg:text-base ${l.done ? "text-emerald-600" : ""}`}>{l.title}</span>
      <span className={`col-start-2 truncate text-[11px] leading-tight lg:text-xs ${l.late && !l.done ? "font-medium text-red-700" : "text-muted"}`}>
        {taskWhen(l.dueISO, todayISO, l.dueMinute)}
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
        {shown.map(line)}
        {more > 0 && <span className="text-xs font-semibold text-muted">+{more} more</span>}
      </HomeTile>
  );
}
