"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";

/**
 * The check-off pages' pieces (v0.840), taken from Today's reading so Bible,
 * Chores and Tasks look and tick the same: a card per group with a dot and a
 * small label, rows with a big round check (tap anywhere on the row), and late
 * items in a red "N to catch up" box inside the card.
 */
export function CheckCard({ label, color, right, children }: { label: string; color: string; right?: ReactNode; children: ReactNode }) {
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

/** A row with the big round check; `trailing` sits outside the tap area. */
export function CheckRow({
  title,
  sub,
  done,
  late,
  big,
  disabled,
  onTap,
  trailing,
}: {
  title: string;
  sub?: string | null;
  done: boolean;
  late?: boolean;
  big?: boolean;
  disabled?: boolean;
  onTap: () => void;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={onTap}
        aria-label={done ? `Mark ${title} not done` : `Mark ${title} done`}
        className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left disabled:opacity-60"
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
          {sub && <span className={`tabular block text-xs ${late ? "text-red-700" : "text-muted"}`}>{sub}</span>}
        </span>
      </button>
      {trailing}
    </div>
  );
}

/** A row with a button instead of a check (Done, Claim, Do it now). */
export function ActionRow({ title, sub, children }: { title: string; sub?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        {sub && <span className="tabular block text-xs text-muted">{sub}</span>}
      </span>
      {children}
    </div>
  );
}

export const ROW_BUTTON =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-50";

/** Late items, inside their card. No "mark all": that's Bible's alone. */
export function CatchUpBox({ n, noun, children }: { n: number; noun: [string, string]; children: ReactNode }) {
  return (
    <div className="mt-2 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2">
      <p className="text-sm font-semibold text-red-700">
        {n} {n === 1 ? noun[0] : noun[1]} to catch up
      </p>
      <div className="divide-y divide-red-100">{children}</div>
    </div>
  );
}

/** "Today · Fri, Dec 4", and a green line when everything's done. */
export function TodayLine({ today, allDone }: { today: string; allDone?: boolean }) {
  const label = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }).format(
    new Date(`${today}T00:00:00Z`),
  );
  return (
    <>
      <p className="mb-2 px-1 text-sm font-semibold">Today · {label}</p>
      {allDone && <p className="mb-2 px-1 text-base font-bold text-[#16a34a]">All done today</p>}
    </>
  );
}
