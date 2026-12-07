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
  total: number;
};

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
  const line = "flex w-full items-center justify-between gap-2 py-0.5 text-sm";
  const rows: React.ReactNode[] = [];
  for (const t of items.trips) {
    rows.push(
      <span key={`t${t.tripId}`} className={line}>
        <span className="truncate">Shopping {t.storeName}</span>
        <span className="tabular shrink-0 text-xs text-muted">{t.got}/{t.total}</span>
      </span>,
    );
  }
  for (const a of asks) {
    rows.push(
      <span key={askKey(a)} className={line}>
        <span className="truncate">{a.kind === "class" ? `After ${a.c.className}` : a.s.title}</span>
        <span className="shrink-0 text-xs text-muted">{whenLabel(askDate(a), today)}</span>
      </span>,
    );
  }
  if (items.reward) {
    rows.push(
      <span key="reward" className={line}>
        <span className="truncate">{items.reward.title}</span>
        <span className="shrink-0 text-xs text-muted">{items.reward.sub}</span>
      </span>,
    );
  }
  if (items.money) {
    const m = items.money;
    const parts = [m.count > 0 ? `${m.count} to approve` : null, m.bibleRewards > 0 ? `Bible ${m.bibleRewards === 1 ? "reward" : "rewards"}` : null].filter(Boolean);
    rows.push(
      <span key="money" className={line}>
        <span className="truncate">Money</span>
        <span className="shrink-0 text-xs text-muted">{parts.join(" \u00b7 ")}</span>
      </span>,
    );
  }
  if (items.rollover) {
    rows.push(
      <span key="rollover" className={line}>
        <span className="truncate">Start the new school term</span>
        <span className="shrink-0 text-xs text-muted">School</span>
      </span>,
    );
  }
  // The lists' line (v0.858): every store with something on its list, the
  // fullest first ("Costco (8) · H-E-B (3)"). Last, under what needs the
  // person; a parent's tile always keeps it in view. Shown, not counted.
  const lists = (items.stores ?? []).filter((st) => st.count > 0).sort((a, b) => b.count - a.count);
  const listsRow =
    lists.length > 0 ? (
      <span key="lists" className={line}>
        <span className="shrink-0">Shopping lists</span>
        <span className="truncate text-xs text-muted">{lists.map((st) => `${st.storeName} (${st.count})`).join(" \u00b7 ")}</span>
      </span>
    ) : null;
  const shown = 4;
  const room = listsRow ? shown - 1 : shown;
  const visible = listsRow && (items.shoppingPinned || rows.length <= room) ? [...rows.slice(0, room), listsRow] : [...rows, ...(listsRow ? [listsRow] : [])].slice(0, shown);
  const all = rows.length + (listsRow ? 1 : 0);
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
        {all === 0 ? <span className="text-sm text-muted">Nothing waiting</span> : visible}
        {all > visible.length && <span className="text-xs text-muted">+{all - visible.length} more</span>}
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
