"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CheckIcon, ChevronRightIcon, HandIcon } from "@/components/icons";

/**
 * The check-off pages' pieces (v0.840), taken from Today's reading so Bible,
 * Chores and Tasks look and tick the same: a card per group with a dot and a
 * small label, rows with a big round check (tap anywhere on the row), and late
 * items in a red "N to catch up" box inside the card.
 */
export function CheckCard({
  label,
  color,
  right,
  tone,
  children,
}: {
  label: string;
  color: string;
  right?: ReactNode;
  /** Up for grabs (amber, a hand) or Your turn (red, "!"), v0.842: the same
   *  colors as the boxes on the Chores tile. */
  tone?: "grabs" | "turn";
  children: ReactNode;
}) {
  const box =
    tone === "turn"
      ? "border-hairline border-l-4 border-l-[#dc2626] bg-red-500/[0.06]"
      : tone === "grabs"
        ? "border-hairline border-l-4 border-l-[#f59e0b] bg-amber-400/10"
        : "border-hairline bg-surface";
  return (
    <section className={`rounded-2xl border px-4 py-3 ${box}`}>
      <div className="flex items-center gap-2 pb-1">
        {tone === "turn" ? (
          <span aria-hidden className="flex h-4 w-4 items-center justify-center rounded-full bg-[#dc2626] text-[10px] font-extrabold text-white">
            !
          </span>
        ) : tone === "grabs" ? (
          <HandIcon className="h-3.5 w-3.5 text-amber-700" />
        ) : (
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        )}
        <h2
          className={`flex-1 text-xs font-semibold uppercase tracking-widest ${
            tone === "turn" ? "text-red-700" : tone === "grabs" ? "text-amber-700" : "text-muted"
          }`}
        >
          {label}
        </h2>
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
  count,
  countColor,
}: {
  title: string;
  sub?: string | null;
  done: boolean;
  late?: boolean;
  big?: boolean;
  disabled?: boolean;
  onTap: () => void;
  trailing?: ReactNode;
  /** Always open (v0.842): times done today, shown in the circle. */
  count?: number;
  countColor?: string;
}) {
  const counted = !done && count != null && count > 0;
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
          className={`tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
            done ? "bg-[#16a34a] text-white" : counted ? "border-2" : "border-2 border-[#a9a59c]"
          }`}
          style={counted ? { borderColor: countColor, color: countColor, backgroundColor: `${countColor}14` } : undefined}
        >
          {done ? <CheckIcon className="h-4 w-4" /> : counted ? count : null}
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

/** A row that opens a page (v0.863): the whole row taps through, chevron on the right. */
export function LinkRow({ title, sub, href }: { title: string; sub?: ReactNode; href: string }) {
  return (
    <Link href={href} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-ink/5">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        {sub && <span className="tabular block text-xs text-muted">{sub}</span>}
      </span>
      <ChevronRightIcon className="h-5 w-5 shrink-0 text-muted" />
    </Link>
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
