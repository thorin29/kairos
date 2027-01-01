"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { replacedTask, toggleTask } from "@/lib/actions/tasks";
import { taskWhen, clock } from "@/lib/tasks/reminders";
import { CatchUpBox, CheckCard, CheckRow } from "@/components/check-list";
import { Modal } from "@/components/modal";
import { formatDueShort } from "@/lib/dates";

export type TaskLine = {
  id: string;
  title: string;
  dueISO: string;
  dueMinute: number | null;
  done: boolean;
  stale?: boolean;
  /** A check-and-replace task (0.918.0): its line, and whether it's the last check. */
  check?: import("@/lib/tasks/check-tasks").CheckRowInfo | null;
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
  // A check-and-replace task opens its dates (0.931.0) instead of ticking.
  const [open, setOpen] = useState<TaskLine | null>(null);
  const lateOpen = late.filter((t) => !t.done);
  const row = (t: TaskLine, sub: string | null, opts: { late?: boolean; big?: boolean } = {}) => (
    <CheckRow
      key={t.id}
      title={t.title}
      sub={t.stale ? "Expired" : t.check ? [t.check.line, sub].filter(Boolean).join(" · ") : sub}
      done={t.done}
      late={opts.late}
      big={opts.big}
      disabled={busy || t.stale}
      onTap={() => (t.check && !t.done ? setOpen(t) : tap(t.id))}
    />
  );
  const sheet = open?.check ? <CheckSheet t={open} check={open.check} busy={busy} close={() => setOpen(null)} tap={tap} replaced={replaced} /> : null;

  return (
    <div className="space-y-3">
      {sheet}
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

const BTN = "w-full rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:opacity-60";

/** A check task's dates and what to do (0.931.0). Before it's due, "still
 *  good" changes nothing; once due it moves on to the next check. */
function CheckSheet({
  t,
  check,
  busy,
  close,
  tap,
  replaced,
}: {
  t: TaskLine;
  check: NonNullable<TaskLine["check"]>;
  busy: boolean;
  close: () => void;
  tap: (id: string) => void;
  replaced: (id: string) => void;
}) {
  const row = (k: string, v: string | undefined) =>
    v ? (
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-muted">{k}</span>
        <span className="tabular font-semibold">{v}</span>
      </div>
    ) : null;
  const early = check.early ?? false;
  const good = !check.last && (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        if (!early) tap(t.id);
        close();
      }}
      className={`${BTN} ${early ? "border-hairline" : "border-accent bg-accent text-white"}`}
    >
      {early ? "Checked, still good" : "Still good"}
    </button>
  );
  const rep = (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        replaced(t.id);
        close();
      }}
      className={`${BTN} ${early || check.last ? "border-accent bg-accent text-white" : "border-hairline"}`}
    >
      Replaced it
    </button>
  );
  return (
    <Modal small title={t.title} onClose={close}>
      <div className="space-y-2">
        {row("Last replaced", check.lastReplaced && formatDueShort(check.lastReplaced))}
        {row(check.last ? "Replace by" : "Next check", formatDueShort(t.dueISO))}
        {!check.last && row("Replace by", check.replaceBy && formatDueShort(check.replaceBy))}
      </div>
      {early && <p className="text-xs text-muted">Not due yet. Still good keeps {formatDueShort(t.dueISO)} as the next check.</p>}
      <div className="space-y-2">
        {early ? (
          <>
            {rep}
            {good}
          </>
        ) : (
          <>
            {good}
            {rep}
          </>
        )}
        <button type="button" onClick={close} className="w-full py-2 text-sm font-semibold text-muted hover:text-ink">
          Close
        </button>
      </div>
    </Modal>
  );
}
