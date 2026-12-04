"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { claimAndCompleteTask, releaseTask, toggleTask } from "@/lib/actions/tasks";
import { completeAlwaysOpenChore } from "@/lib/actions/chores";
import { daysBetween, formatDueShort } from "@/lib/dates";
import { FlameIcon } from "@/components/icons";
import { ActionRow, CatchUpBox, CheckCard, CheckRow, ROW_BUTTON } from "@/components/check-list";
import type { Row } from "@/components/task-row";
import type { OpenTask } from "@/lib/queries/overview";
import type { AlwaysOpenChore } from "@/lib/queries/chores-summary";

const lastDid = (d: number) => (d <= 0 ? " · you last did this today" : ` · you last did this ${d}d ago`);

type Ahead = { taskId: string; title: string; dueDateISO: string; bonus: number };

/**
 * Chores from the home tile (v0.840), in Today's reading's style: Today with
 * late chores inside it, then Always open, Up for grabs and Get ahead.
 */
export function ChoresToday({
  userId,
  todayISO,
  color,
  late,
  today,
  alwaysOpen,
  upForGrabs,
  getAhead,
}: {
  userId: string;
  todayISO: string;
  color: string;
  late: Row[];
  today: Row[];
  alwaysOpen: AlwaysOpenChore[];
  upForGrabs: OpenTask[];
  getAhead: Ahead[];
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const run = (work: () => Promise<{ error: string | null } | void>) =>
    start(async () => {
      setError(null);
      const res = await work();
      if (res && res.error) setError(res.error);
      router.refresh();
    });

  // Tick while an always-open chore is cooling down, then refresh when it's back.
  const cooling = alwaysOpen.some((c) => c.readyAtMs && c.readyAtMs > nowMs);
  useEffect(() => {
    if (!cooling) return;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [cooling]);
  useEffect(() => {
    if (alwaysOpen.some((c) => c.readyAtMs && c.readyAtMs <= nowMs)) router.refresh();
  }, [nowMs, alwaysOpen, router]);
  const backIn = (ms: number) => {
    const s = Math.max(0, Math.round((ms - nowMs) / 1000));
    return Math.floor(s / 60) > 0 ? `Back in ${Math.floor(s / 60)}m ${s % 60}s` : `Back in ${s}s`;
  };

  const lateOpen = late.filter((r) => r.status !== "COMPLETE");
  const choreRow = (r: Row, isLate: boolean) => {
    const done = r.status === "COMPLETE";
    return (
      <CheckRow
        key={r.id}
        title={r.title}
        sub={r.stale ? "Expired" : isLate ? formatDueShort(r.dueDateISO) : null}
        done={done}
        late={isLate}
        big={!isLate}
        disabled={busy || r.stale}
        onTap={() => run(() => toggleTask(r.id))}
        trailing={
          r.locked && !done && !r.stale ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (confirm(`Release "${r.title}" for today only? It goes up for grabs, and the next one still comes back to you.`)) {
                  run(() => releaseTask(r.id));
                }
              }}
              className="h-8 shrink-0 rounded-full border border-hairline px-3 text-xs font-semibold text-muted hover:border-amber-400 hover:text-amber-800 disabled:opacity-50"
            >
              Release
            </button>
          ) : null
        }
      />
    );
  };

  return (
    <div className="space-y-3">
      {error && <p className="px-1 text-sm font-medium text-red-700">{error}</p>}
      {today.length > 0 || lateOpen.length > 0 ? (
        <CheckCard label="Today" color={color}>
          {today.map((r) => choreRow(r, false))}
          {today.length === 0 && <p className="py-2 text-sm text-muted">Nothing new today.</p>}
          {lateOpen.length > 0 && (
            <CatchUpBox n={lateOpen.length} noun={["chore", "chores"]}>
              {lateOpen.map((r) => choreRow(r, true))}
            </CatchUpBox>
          )}
        </CheckCard>
      ) : (
        <p className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm text-muted">No chores today.</p>
      )}

      {alwaysOpen.length > 0 && (
        <CheckCard label="Always open" color={color}>
          {alwaysOpen.map((c) => {
            const mine = c.byUser.find((u) => u.id === userId)?.count ?? 0;
            const wait = c.readyAtMs && c.readyAtMs > nowMs ? c.readyAtMs : null;
            return (
              <ActionRow key={c.id} title={c.title} sub={wait ? backIn(wait) : mine > 0 ? `Done ${mine} time${mine === 1 ? "" : "s"} today` : null}>
                <button type="button" disabled={busy || wait != null} onClick={() => run(() => completeAlwaysOpenChore(c.id, userId))} className={ROW_BUTTON}>
                  Done
                </button>
              </ActionRow>
            );
          })}
        </CheckCard>
      )}

      {upForGrabs.length > 0 && (
        <CheckCard label="Up for grabs" color={color}>
          {upForGrabs.map((t) => (
            <ActionRow
              key={t.id}
              title={t.title}
              sub={
                <>
                  {t.isShared ? "Shared chore" : `From ${t.releasedByName}`}
                  {t.isShared && (t.lastDoneISO ? lastDid(daysBetween(t.lastDoneISO, todayISO)) : " · you've never done this")}
                  {t.isOverdue && <span className="font-medium text-red-700"> · due {formatDueShort(t.dueDateISO)}</span>}
                </>
              }
            >
              <button type="button" disabled={busy} onClick={() => run(() => claimAndCompleteTask(t.id, userId))} className={ROW_BUTTON}>
                Done
              </button>
            </ActionRow>
          ))}
        </CheckCard>
      )}

      {getAhead.length > 0 && (
        <CheckCard label="Get ahead" color={color}>
          {getAhead.map((c) => (
            <ActionRow key={c.taskId} title={c.title} sub={`Due ${formatDueShort(c.dueDateISO)}`}>
              {c.bonus > 0 && (
                <span className="tabular inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-orange-600">
                  <FlameIcon className="h-3.5 w-3.5" />+{c.bonus}
                </span>
              )}
              <button type="button" disabled={busy} onClick={() => run(() => toggleTask(c.taskId))} className={ROW_BUTTON}>
                Do it now
              </button>
            </ActionRow>
          ))}
        </CheckCard>
      )}
    </div>
  );
}
