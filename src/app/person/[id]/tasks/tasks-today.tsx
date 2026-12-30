"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { replacedTask, toggleTask } from "@/lib/actions/tasks";
import { taskWhen, clock } from "@/lib/tasks/reminders";
import { CatchUpBox, CheckCard, CheckRow } from "@/components/check-list";

export type TaskLine = {
  id: string;
  title: string;
  dueISO: string;
  dueMinute: number | null;
  done: boolean;
  stale?: boolean;
  /** A check-and-replace task (0.918.0): its line, and whether it's the last check. */
  check?: { line: string; last: boolean } | null;
};

/**
 * Tasks from the home tile (v0.840), in Today's reading's style: Today with
 * late tasks inside it, then Upcoming (a repeating task once, at its next
 * date), each saying when it's due.
 */
export function TasksToday({
  color,
  todayISO,
  late,
  today,
  upcoming,
}: {
  color: string;
  todayISO: string;
  late: TaskLine[];
  today: TaskLine[];
  upcoming: TaskLine[];
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const tap = (id: string) =>
    start(async () => {
      await toggleTask(id);
      router.refresh();
    });
  const replaced = (id: string) =>
    start(async () => {
      await replacedTask(id);
      router.refresh();
    });
  const lateOpen = late.filter((t) => !t.done);
  // A check-and-replace task (0.918.0): ticking it is Still good (Replaced at
  // the last check); Replaced is beside it until then.
  const row = (t: TaskLine, sub: string | null, opts: { late?: boolean; big?: boolean } = {}) => (
    <CheckRow
      key={t.id}
      title={t.title}
      sub={t.stale ? "Expired" : t.check ? [t.check.line, sub].filter(Boolean).join(" · ") : sub}
      done={t.done}
      late={opts.late}
      big={opts.big}
      disabled={busy || t.stale}
      onTap={() => tap(t.id)}
      trailing={
        t.check && !t.done && !t.check.last ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => replaced(t.id)}
            className="shrink-0 rounded-full border border-hairline px-3 py-1.5 text-xs font-semibold hover:border-accent disabled:opacity-60"
          >
            Replaced
          </button>
        ) : undefined
      }
    />
  );

  return (
    <div className="space-y-3">
      {today.length > 0 || lateOpen.length > 0 ? (
        <CheckCard label="Today" color={color}>
          {today.map((t) => row(t, t.dueMinute != null ? clock(t.dueMinute) : null, { big: true }))}
          {today.length === 0 && <p className="py-2 text-sm text-muted">Nothing due today.</p>}
          {lateOpen.length > 0 && (
            <CatchUpBox n={lateOpen.length} noun={["task", "tasks"]}>
              {lateOpen.map((t) => row(t, taskWhen(t.dueISO, todayISO, t.dueMinute), { late: true }))}
            </CatchUpBox>
          )}
        </CheckCard>
      ) : (
        <p className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm text-muted">Nothing due today.</p>
      )}
      {upcoming.length > 0 && (
        <CheckCard label="Upcoming" color={color}>
          {upcoming.map((t) => row(t, taskWhen(t.dueISO, todayISO, t.dueMinute)))}
        </CheckCard>
      )}
    </div>
  );
}
