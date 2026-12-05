"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { HomeTile } from "@/components/home-tile";
import { AlertIcon, CheckIcon, XIcon } from "@/components/icons";
import { PromptCard, whenLabel } from "@/components/class-prompts";
import { EffortPicker } from "@/components/effort-picker";
import { confirmSportWorkout, declineSportWorkout } from "@/lib/actions/sport";
import { saveMovementFeedback } from "@/lib/actions/workouts";
import { sportSlot } from "@/lib/workouts/cardio";
import type { Effort, HurtArea } from "@/lib/workouts/catalog";

type ClassItem = { classId: string; userId: string; className: string; dateISO: string };
type SportItem = { eventId: string; userId: string; title: string; dateISO: string };
type Trip = { tripId: string; storeId: string; storeName: string; total: number; got: number };

export type ActionItemsData = {
  classes: ClassItem[];
  sports: SportItem[];
  money: { count: number; bibleRewards: number } | null;
  rollover: { fromTermName: string | null } | null;
  trips: Trip[];
  reward?: { state: string; title: string; sub: string } | null;
  total: number;
};

/** A question to answer in the pop-up, oldest first. */
type Ask = { kind: "class"; c: ClassItem } | { kind: "sport"; s: SportItem };
const askKey = (a: Ask) => (a.kind === "class" ? `c|${a.c.classId}|${a.c.dateISO}` : `s|${a.s.eventId}|${a.s.dateISO}`);
const askDate = (a: Ask) => (a.kind === "class" ? a.c.dateISO : a.s.dateISO);

/**
 * Action items (v0.838): everything waiting on this person, as a tile like
 * the others. Questions (after a class, after a sport) open a pop-up one at a
 * time; money, a new term and a shopping run open their pages.
 */
export function ActionItemsTile({ items, today }: { items: ActionItemsData; today: string }) {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  // The question open in the pop-up, kept here: answering reloads the page,
  // and a sport's "how hard?" follows after the question has left the list.
  const [current, setCurrent] = useState<Ask | null>(null);
  const asks: Ask[] = [
    ...items.classes.map((c) => ({ kind: "class" as const, c })),
    ...items.sports.map((s) => ({ kind: "sport" as const, s })),
  ]
    .sort((a, b) => askDate(a).localeCompare(askDate(b)))
    .filter((a) => !answered.has(askKey(a)));
  const total = asks.length + (items.money ? 1 : 0) + (items.rollover ? 1 : 0) + items.trips.length + (items.reward ? 1 : 0);
  if (total === 0 && !current) return null;

  const line = "flex w-full items-center justify-between gap-2 rounded-md py-0.5 text-left text-sm hover:text-accent";
  const when = (iso: string) => <span className="shrink-0 text-xs text-muted">{whenLabel(iso, today)}</span>;
  const shown = 4;
  const rows: React.ReactNode[] = [];
  for (const t of items.trips) {
    rows.push(
      <Link key={`t${t.tripId}`} href={`/groceries/shop/${t.storeId}`} className={line}>
        <span className="truncate">Shopping {t.storeName}</span>
        <span className="tabular shrink-0 text-xs text-muted">
          {t.got}/{t.total}
        </span>
      </Link>,
    );
  }
  asks.forEach((a) =>
    rows.push(
      <button key={askKey(a)} type="button" className={line} onClick={() => setCurrent(a)}>
        <span className="truncate">{a.kind === "class" ? `After ${a.c.className}` : a.s.title}</span>
        {when(askDate(a))}
      </button>,
    ),
  );
  // The family reward (v0.851): pick, plan or "We did it", on the goal page.
  if (items.reward) {
    rows.push(
      <Link key="reward" href="/coop" className={line}>
        <span className="truncate">{items.reward.title}</span>
        <span className="shrink-0 text-xs text-muted">{items.reward.sub}</span>
      </Link>,
    );
  }
  if (items.money) {
    const m = items.money;
    const parts = [
      m.count > 0 ? `${m.count} to approve` : null,
      m.bibleRewards > 0 ? `Bible ${m.bibleRewards === 1 ? "reward" : "rewards"}` : null,
    ].filter(Boolean);
    rows.push(
      <Link key="money" href="/admin/money" className={line}>
        <span className="truncate">Money</span>
        <span className="shrink-0 text-xs text-muted">{parts.join(" · ")}</span>
      </Link>,
    );
  }
  if (items.rollover) {
    rows.push(
      <Link key="rollover" href="/admin/school" className={line}>
        <span className="truncate">Start the new school term</span>
        <span className="shrink-0 text-xs text-muted">School</span>
      </Link>,
    );
  }

  const done = (a: Ask) => setAnswered((s) => new Set(s).add(askKey(a)));

  return (
    <>
      {total > 0 && (
      // id: the home card's pill links here.
      <div id="actions" className="flex scroll-mt-24">
      <HomeTile icon={<AlertIcon className="h-[18px] w-[18px]" />} color="#d97706" label="Action items" state="action" badge={String(total)}>
        {rows.slice(0, shown)}
        {rows.length > shown && (
          <button type="button" className="text-left text-xs text-muted hover:text-accent" onClick={() => asks[0] && setCurrent(asks[0])}>
            +{rows.length - shown} more
          </button>
        )}
      </HomeTile>
      </div>
      )}
      {current && (() => {
        const others = asks.filter((a) => askKey(a) !== askKey(current));
        const idx = asks.findIndex((a) => askKey(a) === askKey(current));
        const next = idx >= 0 ? (asks[idx + 1] ?? null) : (others[0] ?? null);
        return (
          <AskDialog
            ask={current}
            n={idx >= 0 ? idx + 1 : 1}
            of={Math.max(asks.length, 1)}
            today={today}
            onAnswered={(a) => {
              done(a);
              setCurrent(others.find((o) => !answered.has(askKey(o))) ?? null);
            }}
            onSkip={() => setCurrent(next)}
            onClose={() => setCurrent(null)}
          />
        );
      })()}
    </>
  );
}

/** One question at a time, as a pop-up. */
function AskDialog({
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
function SportAsk({ s, today, onAnswered }: { s: SportItem; today: string; onAnswered: () => void }) {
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
