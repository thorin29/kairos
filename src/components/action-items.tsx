"use client";

import { useState, useTransition } from "react";
import { HomeTile } from "@/components/home-tile";
import { AlertIcon, CheckIcon, XIcon } from "@/components/icons";
import { PromptCard, whenLabel } from "@/components/class-prompts";
import { EffortPicker } from "@/components/effort-picker";
import { confirmSportWorkout, declineSportWorkout } from "@/lib/actions/sport";
import { saveMovementFeedback } from "@/lib/actions/workouts";
import { sportSlot } from "@/lib/workouts/cardio";
import type { Effort, HurtArea } from "@/lib/workouts/catalog";

export type ClassItem = { classId: string; userId: string; className: string; dateISO: string };
export type SportItem = { eventId: string; userId: string; title: string; dateISO: string };
type Trip = { tripId: string; storeId: string; storeName: string; total: number; got: number };

export type ActionItemsData = {
  classes: ClassItem[];
  sports: SportItem[];
  money: { count: number; bibleRewards: number } | null;
  rollover: { fromTermName: string | null } | null;
  trips: Trip[];
  reward?: import("@/lib/queries/action-items").RewardItem | null;
  stores?: { storeId: string; storeName: string; count: number }[];
  shoppingPinned?: boolean;
  /** v0.870: someone else's shopping run, in Go shopping's place on the page. */
  othersShopping?: { storeId: string; storeName: string; shopperName: string; got: number; total: number }[];
  /** v0.875: Plan what's next for the person's program. */
  program?: import("@/lib/workouts/program-run").ProgramPlanItem | null;
  total: number;
};

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The program's Action items line (v0.875): "Plan what's next · 5/3/1 ends Sat". */
export function programLine(p: NonNullable<ActionItemsData["program"]>): { title: string; sub: string } {
  if (p.state === "plan") {
    const [y, m, d] = p.endsOn.split("-").map(Number);
    return { title: "Plan what\u2019s next", sub: `${p.name} ends ${WEEKDAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}` };
  }
  if (p.continuing) return { title: "Confirm raises", sub: `${p.name} \u00b7 cycle done` };
  return { title: "Pick what\u2019s next", sub: `${p.name} is done` };
}

/** A question to answer in the pop-up, oldest first. */
export type Ask = { kind: "class"; c: ClassItem } | { kind: "sport"; s: SportItem };
export const askKey = (a: Ask) => (a.kind === "class" ? `c|${a.c.classId}|${a.c.dateISO}` : `s|${a.s.eventId}|${a.s.dateISO}`);
export const askDate = (a: Ask) => (a.kind === "class" ? a.c.dateISO : a.s.dateISO);

/**
 * Action items (v0.838) as a tile like the others. v0.854: a preview that
 * opens the Action items page (/person/[id]/actions), where everything is
 * answered or opened; always shown, since the page also holds Go shopping.
 */
export function ActionItemsTile({ items, today, personId }: { items: ActionItemsData; today: string; personId: string }) {
  const asks: Ask[] = [
    ...items.classes.map((c) => ({ kind: "class" as const, c })),
    ...items.sports.map((s) => ({ kind: "sport" as const, s })),
  ].sort((a, b) => askDate(a).localeCompare(askDate(b)));
  // v0.858.1: two lines each, like the Tasks tile (a tiny dot, the name, then
  // when or what's wanted under it), two to a tile, then "+N more".
  type Line = { key: string; title: string; sub: string };
  const rows: Line[] = [];
  for (const t of items.trips) rows.push({ key: `t${t.tripId}`, title: `Shopping ${t.storeName}`, sub: `${t.got} of ${t.total} in the cart` });
  for (const a of asks)
    rows.push({ key: askKey(a), title: a.kind === "class" ? `After ${a.c.className}` : a.s.title, sub: whenLabel(askDate(a), today) });
  if (items.reward) rows.push({ key: "reward", title: items.reward.title, sub: items.reward.sub });
  if (items.money) {
    const m = items.money;
    const parts = [m.count > 0 ? `${m.count} to approve` : null, m.bibleRewards > 0 ? `Bible ${m.bibleRewards === 1 ? "reward" : "rewards"}` : null].filter(Boolean);
    rows.push({ key: "money", title: "Money", sub: parts.join(" \u00b7 ") });
  }
  if (items.program) rows.push({ key: "program", ...programLine(items.program) });
  if (items.rollover) rows.push({ key: "rollover", title: "Start the new school term", sub: "School" });
  // The lists' line (v0.858): last, under what needs the person; a parent's
  // tile always keeps it in view. Shown, not counted. v0.870: totals, which
  // always fit ("4 items · 3 stores"); one store is named ("Costco · 2 items").
  const lists = (items.stores ?? []).filter((st) => st.count > 0);
  const itemCount = lists.reduce((n, st) => n + st.count, 0);
  const itemWord = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const listsRow: Line | null =
    lists.length > 0
      ? { key: "lists", title: "Shopping lists", sub: lists.length === 1 ? `${lists[0].storeName} \u00b7 ${itemWord}` : `${itemWord} \u00b7 ${lists.length} stores` }
      : null;
  const shown = 2;
  const visible: Line[] = !listsRow
    ? rows.slice(0, shown)
    : items.shoppingPinned || rows.length < shown
      ? [...rows.slice(0, shown - 1), listsRow]
      : rows.slice(0, shown);
  const all = rows.length + (listsRow ? 1 : 0);
  const line = (l: Line) => (
    <span key={l.key} className="grid min-w-0 grid-cols-[0.25rem_minmax(0,1fr)] items-baseline gap-x-2">
      <span aria-hidden className="h-1 w-1 -translate-y-[0.2em] rounded-full bg-muted/50" />
      <span className="truncate text-[15px] font-semibold lg:text-base">{l.title}</span>
      {l.sub && <span className="col-start-2 truncate text-[11px] leading-tight text-muted lg:text-xs">{l.sub}</span>}
    </span>
  );
  return (
    // id: the home card's pill links here.
    <div id="actions" className="flex scroll-mt-24">
      <HomeTile
        icon={<AlertIcon className="h-[18px] w-[18px]" />}
        color="#1d4ed8"
        label="Action items"
        state={rows.length > 0 ? "action" : undefined}
        href={`/person/${personId}/actions`}
      >
        {all === 0 ? <span className="text-sm text-muted">Nothing waiting</span> : visible.map(line)}
        {all > visible.length && <span className="text-xs font-semibold text-muted">+{all - visible.length} more</span>}
      </HomeTile>
    </div>
  );
}

/** One question at a time, as a pop-up. */
export function AskDialog({
  ask,
  n,
  of,
  today,
  onAnswered,
  onSkip,
  onClose,
}: {
  ask: Ask;
  n: number;
  of: number;
  today: string;
  onAnswered: (a: Ask) => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Action item"
        className="w-full max-w-md rounded-t-2xl bg-surface p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            {n} of {of}
          </span>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full p-1 text-muted hover:bg-ink/5">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {ask.kind === "class" ? (
          <PromptCard key={askKey(ask)} prompt={ask.c} today={today} onDone={() => onAnswered(ask)} />
        ) : (
          <SportAsk key={askKey(ask)} s={ask.s} today={today} onAnswered={() => onAnswered(ask)} />
        )}
        {of > 1 && (
          <button type="button" onClick={onSkip} className="mt-3 text-sm font-medium text-muted hover:text-accent">
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}

/** "Did you go?" Yes logs the workout, then asks how hard it was. */
export function SportAsk({ s, today, onAnswered }: { s: SportItem; today: string; onAnswered: () => void }) {
  const [pending, start] = useTransition();
  const [feel, setFeel] = useState<{ effort: Effort | null; hurt: HurtArea | null } | null>(null);
  if (feel) {
    return (
      <div className="space-y-2">
        <EffortPicker
          question={`How hard was ${s.title}?`}
          effort={feel.effort}
          hurt={feel.hurt}
          onChange={(effort, hurt) => {
            setFeel({ effort, hurt });
            void saveMovementFeedback({ userId: s.userId, dateISO: s.dateISO, slot: sportSlot(s.eventId), effort, hurt }).catch(
              () => undefined,
            );
            if (effort) onAnswered();
          }}
        />
        <button type="button" onClick={onAnswered} className="text-sm font-semibold text-accent hover:underline">
          Skip
        </button>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-accent/30 bg-accent/5 px-3 py-2">
      <p className="mb-2 text-xs font-medium">
        Did you do {s.title}?<span className="ml-1 font-normal text-muted">· {whenLabel(s.dateISO, today)}</span>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await confirmSportWorkout(s.eventId, s.userId, s.dateISO);
              setFeel({ effort: null, hurt: null });
            })
          }
          className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full bg-accent text-sm font-medium text-white hover:brightness-110 disabled:opacity-50"
        >
          <CheckIcon className="h-4 w-4" />
          Yes
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await declineSportWorkout(s.eventId, s.userId, s.dateISO);
              onAnswered();
            })
          }
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-ink/5 text-sm font-medium text-muted hover:bg-ink/10 hover:text-ink disabled:opacity-50"
        >
          No
        </button>
      </div>
    </div>
  );
}
