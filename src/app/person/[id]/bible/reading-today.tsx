"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleTask } from "@/lib/actions/tasks";
import { markPersonalReading } from "@/lib/actions/personal-plan";
import { CheckIcon } from "@/components/icons";
import { formatDueShort } from "@/lib/dates";
import type { ReadingToday } from "@/lib/bible/today";

const FAMILY = "#5b6b2f";
const MINE = "#7c3aed";

/** One reading with its big check. */
function Reading({
  title,
  sub,
  done,
  late,
  big,
  busy,
  onTap,
}: {
  title: string;
  sub: string;
  done: boolean;
  late?: boolean;
  big?: boolean;
  busy: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onTap}
      aria-label={done ? `Mark ${title} not read` : `Mark ${title} read`}
      className="flex w-full items-center gap-3 py-2.5 text-left disabled:opacity-60"
    >
      <span
        aria-hidden
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${done ? "bg-[#16a34a] text-white" : "border-2 border-[#a9a59c]"}`}
      >
        {done && <CheckIcon className="h-4 w-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate ${big ? "text-lg font-bold" : "text-[15px] font-semibold"} ${done ? "text-muted line-through" : ""}`}>
          {title}
        </span>
        <span className={`block text-xs ${late ? "text-red-700" : "text-muted"}`}>{sub}</span>
      </span>
    </button>
  );
}

function PlanCard({ label, color, right, children }: { label: string; color: string; right?: string | null; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-hairline bg-surface px-4 py-3">
      <div className="flex items-center gap-2 pb-1">
        <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <h2 className="flex-1 text-xs font-semibold uppercase tracking-widest text-muted">{label}</h2>
        {right && <span className="truncate text-xs text-muted">{right}</span>}
      </div>
      {children}
    </section>
  );
}

function CatchUp({ n, busy, onAll, children }: { n: number; busy: boolean; onAll: () => void; children: React.ReactNode }) {
  return (
    <div className="mt-2 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="flex-1 text-sm font-semibold text-red-700">
          {n} day{n === 1 ? "" : "s"} to catch up
        </span>
        <button type="button" disabled={busy} onClick={onAll} className="text-sm font-semibold text-accent hover:underline disabled:opacity-60">
          {n === 2 ? "Mark both read" : n === 1 ? "Mark read" : "Mark all read"}
        </button>
      </div>
      <div className="divide-y divide-red-100">{children}</div>
    </div>
  );
}

/** Today's reading (v0.829): one card per plan, missed days inside it. */
export function ReadingTodayView({ userId, data }: { userId: string; data: ReadingToday }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const run = (work: () => Promise<void>) =>
    start(async () => {
      await work();
      router.refresh();
    });
  const { family, personal } = data;
  const hasFamily = family.today.length > 0 || family.late.length > 0;

  return (
    <div className="space-y-3">
      {hasFamily && (
        <PlanCard label="Family plan" color={FAMILY} right={family.plan}>
          {family.today.map((r) => (
            <Reading key={r.id} title={r.passage} sub="Today" done={r.done} big busy={busy} onTap={() => run(() => toggleTask(r.id))} />
          ))}
          {family.late.length > 0 && (
            <CatchUp
              n={family.late.length}
              busy={busy}
              onAll={() =>
                run(async () => {
                  for (const r of family.late) await toggleTask(r.id);
                })
              }
            >
              {family.late.map((r) => (
                <Reading key={r.id} title={r.passage} sub={formatDueShort(r.dueISO)} done={false} late busy={busy} onTap={() => run(() => toggleTask(r.id))} />
              ))}
            </CatchUp>
          )}
        </PlanCard>
      )}
      {personal && (personal.today || personal.late.length > 0) && (
        <PlanCard label="Your plan" color={MINE} right={personal.plan}>
          {personal.today && (
            <Reading
              title={personal.today.passage}
              sub="Today"
              done={personal.today.read}
              big
              busy={busy}
              onTap={() => run(() => markPersonalReading(userId, personal.today!.passage, !personal.today!.read, personal.today!.iso))}
            />
          )}
          {personal.late.length > 0 && (
            <CatchUp
              n={personal.late.length}
              busy={busy}
              onAll={() =>
                run(async () => {
                  for (const d of personal.late) await markPersonalReading(userId, d.passage, true, d.iso);
                })
              }
            >
              {personal.late.map((d) => (
                <Reading
                  key={d.iso}
                  title={d.passage}
                  sub={formatDueShort(d.iso)}
                  done={false}
                  late
                  busy={busy}
                  onTap={() => run(() => markPersonalReading(userId, d.passage, true, d.iso))}
                />
              ))}
            </CatchUp>
          )}
        </PlanCard>
      )}
      {!hasFamily && !(personal && (personal.today || personal.late.length > 0)) && (
        <p className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm text-muted">No reading today.</p>
      )}
    </div>
  );
}
