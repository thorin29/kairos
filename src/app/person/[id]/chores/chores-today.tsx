"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { claimAndCompleteTask, releaseTask, toggleTask } from "@/lib/actions/tasks";
import { completeAlwaysOpenChore } from "@/lib/actions/chores";
import { daysBetween, formatDueShort } from "@/lib/dates";
import { FlameIcon } from "@/components/icons";
import { ActionRow, CatchUpBox, CheckCard, CheckRow, ROW_BUTTON } from "@/components/check-list";
import { CHORE_ICONS } from "@/lib/chore-icons";
import type { Row } from "@/components/task-row";
import type { OpenTask } from "@/lib/queries/overview";
import type { AlwaysOpenChore } from "@/lib/queries/chores-summary";

type Ahead = { taskId: string; title: string; dueDateISO: string; bonus: number };

/**
 * Chores from the home tile (v0.840), in Today's reading's style: Today with
 * late chores inside it, then Always open (today's count in the circle, in
 * the badge's color), Your turn, Up for grabs and Get ahead (v0.842).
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
  // Keeps ticking a minute past "ready", so a refresh that came back early
  // (clocks apart) is tried again below.
  const cooling = alwaysOpen.some((c) => c.readyAtMs && c.readyAtMs > nowMs - 60_000);
  useEffect(() => {
    if (!cooling) return;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [cooling]);
  // At most every 5 seconds (0.877.1): with this device's clock a little
  // ahead of the server's, each refresh still came back "cooling" and asked
  // again at once, reloading the page in a burst.
  const lastRefresh = useRef(0);
  useEffect(() => {
    if (!alwaysOpen.some((c) => c.readyAtMs && c.readyAtMs <= nowMs)) return;
    if (nowMs - lastRefresh.current < 5_000) return;
    lastRefresh.current = nowMs;
    router.refresh();
  }, [nowMs, alwaysOpen, router]);
  const backIn = (ms: number) => {
    const s = Math.max(0, Math.round((ms - nowMs) / 1000));
    return Math.floor(s / 60) > 0 ? `Back in ${Math.floor(s / 60)}m ${s % 60}s` : `Back in ${s}s`;
  };

  const lateOpen = late.filter((r) => r.status !== "COMPLETE");
  // Your turn (v0.842): a shared chore you did longest ago, in its own red
  // card; the rest stay up for grabs (amber). One tap claims and completes.
  const turn = upForGrabs.filter((t) => t.isShared && t.furthestBehind);
  const grabs = upForGrabs.filter((t) => !(t.isShared && t.furthestBehind));
  const grabRow = (t: OpenTask, mine: boolean) => {
    const d = t.lastDoneISO ? daysBetween(t.lastDoneISO, todayISO) : null;
    const ago = d == null ? null : d <= 0 ? "today" : d === 1 ? "1 day ago" : `${d} days ago`;
    let sub = mine
      ? ago
        ? `You last did it ${ago}, longer than anyone else`
        : "You've never done it"
      : t.isShared
        ? ago
          ? `Shared · you last did it ${ago}`
          : "Shared · you've never done it"
        : `Released by ${t.releasedByName}`;
    if (t.isOverdue) sub += ` · due ${formatDueShort(t.dueDateISO)}`;
    return (
      <CheckRow
        key={t.id}
        title={t.title}
        sub={sub}
        late={t.isOverdue}
        done={false}
        big
        disabled={busy}
        onTap={() => run(() => claimAndCompleteTask(t.id, userId))}
      />
    );
  };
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
              <CheckRow
                key={c.id}
                title={c.title}
                sub={wait ? backIn(wait) : null}
                done={false}
                big
                count={mine}
                countColor={(c.icon && CHORE_ICONS[c.icon]?.hex) || color}
                disabled={busy || wait != null}
                onTap={() => run(() => completeAlwaysOpenChore(c.id, userId))}
              />
            );
          })}
        </CheckCard>
      )}

      {turn.length > 0 && (
        <CheckCard label="Your turn" color={color} tone="turn">
          {turn.map((t) => grabRow(t, true))}
        </CheckCard>
      )}

      {grabs.length > 0 && (
        <CheckCard label="Up for grabs" color={color} tone="grabs">
          {grabs.map((t) => grabRow(t, false))}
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
