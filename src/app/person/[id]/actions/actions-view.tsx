"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { askDate, askKey, programLine, type Ask, type ActionItemsData } from "@/components/action-items";
import { PromptCard, whenLabel } from "@/components/class-prompts";
import { ActionRow, CheckCard, CheckRow, LinkRow, ROW_BUTTON, TodayLine } from "@/components/check-list";
import { EffortPicker } from "@/components/effort-picker";
import { CalendarIcon } from "@/components/icons";
import { PlanDialog } from "@/app/coop/page-client";
import { grantCoopReward, selectCoopReward } from "@/lib/actions/coop";
import { answerClassPrompt } from "@/lib/actions/school";
import { confirmSportWorkout, declineSportWorkout } from "@/lib/actions/sport";
import { saveMovementFeedback } from "@/lib/actions/workouts";
import { sportSlot } from "@/lib/workouts/cardio";
import type { Effort, HurtArea } from "@/lib/workouts/catalog";
import type { CoopProposalView } from "@/lib/queries/coop";

/** "Didn't go", "Missed", "Not yet": the small red pill beside a check. */
const NO_PILL =
  "inline-flex h-8 shrink-0 items-center rounded-full border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50";
const LINK = "shrink-0 text-xs font-semibold text-accent hover:underline";

/**
 * The Action items page (v0.854; v0.855 in the check-off style of Bible,
 * Chores and Tasks): a card per group, rows with the big round check.
 * Questions: the check is Yes (a sport then asks how hard, under its row; a
 * class asks about work), the red pill is No. Family goal: the check is We
 * did it once its day is over. Money and Shopping have buttons; Go shopping
 * is always there.
 */
export function ActionItemsView({ items, today, goal }: { items: ActionItemsData; today: string; goal: CoopProposalView | null }) {
  const [gone, setGone] = useState<Set<string>>(new Set());
  // Sports checked Yes, waiting on "how hard?" (they stay, checked, until then).
  const [feel, setFeel] = useState<Record<string, { effort: Effort | null; hurt: HurtArea | null }>>({});
  // The class checked Yes, showing its work fields.
  const [classOpen, setClassOpen] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const asks: Ask[] = [
    ...items.classes.map((c) => ({ kind: "class" as const, c })),
    ...items.sports.map((s) => ({ kind: "sport" as const, s })),
  ]
    .sort((a, b) => askDate(a).localeCompare(askDate(b)))
    .filter((a) => !gone.has(askKey(a)));
  const hide = (k: string) => setGone((g) => new Set(g).add(k));
  const r = items.reward ?? null;
  const nothing = asks.length === 0 && !r && !items.money && !items.rollover && !items.program && items.trips.length === 0;
  const act = (fn: () => Promise<{ error: string | null }>) =>
    start(async () => {
      const res = await fn();
      setError(res.error);
    });
  const goalTitle = r?.goal?.title ?? "Family goal";

  return (
    <div className="space-y-3">
      <TodayLine today={today} allDone={false} />
      {nothing && <p className="-mt-2 mb-2 px-1 text-base font-bold text-[#16a34a]">All caught up</p>}

      {asks.length > 0 && (
        <CheckCard label="Questions" color="#2563eb">
          {asks.map((a) => {
            const k = askKey(a);
            if (a.kind === "sport") {
              const s = a.s;
              const f = feel[k];
              if (f) {
                return (
                  <div key={k}>
                    <CheckRow title={s.title} sub={whenLabel(s.dateISO, today)} done disabled onTap={() => undefined} />
                    <div className="space-y-1 pb-2 pl-10">
                      <EffortPicker
                        question="How hard was it?"
                        effort={f.effort}
                        hurt={f.hurt}
                        onChange={(effort, hurt) => {
                          setFeel((m) => ({ ...m, [k]: { effort, hurt } }));
                          void saveMovementFeedback({ userId: s.userId, dateISO: s.dateISO, slot: sportSlot(s.eventId), effort, hurt }).catch(
                            () => undefined,
                          );
                          if (effort) hide(k);
                        }}
                      />
                      <button type="button" onClick={() => hide(k)} className={LINK}>
                        Skip
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <CheckRow
                  key={k}
                  title={s.title}
                  sub={whenLabel(s.dateISO, today)}
                  done={false}
                  disabled={pending}
                  onTap={() =>
                    start(async () => {
                      await confirmSportWorkout(s.eventId, s.userId, s.dateISO);
                      setFeel((m) => ({ ...m, [k]: { effort: null, hurt: null } }));
                    })
                  }
                  trailing={
                    <button
                      type="button"
                      disabled={pending}
                      className={NO_PILL}
                      onClick={() =>
                        start(async () => {
                          await declineSportWorkout(s.eventId, s.userId, s.dateISO);
                          hide(k);
                        })
                      }
                    >
                      Didn&apos;t go
                    </button>
                  }
                />
              );
            }
            const c = a.c;
            return (
              <div key={k}>
                <CheckRow
                  title={`After ${c.className}`}
                  sub={whenLabel(c.dateISO, today)}
                  done={classOpen === k}
                  disabled={pending}
                  onTap={() => setClassOpen(classOpen === k ? null : k)}
                  trailing={
                    classOpen === k ? null : (
                      <button
                        type="button"
                        disabled={pending}
                        className={NO_PILL}
                        onClick={() =>
                          start(async () => {
                            hide(k);
                            await answerClassPrompt({ classId: c.classId, userId: c.userId, dateISO: c.dateISO, attended: false, work: null });
                          })
                        }
                      >
                        Missed
                      </button>
                    )
                  }
                />
                {classOpen === k && (
                  <div className="pb-2 pl-10">
                    <PromptCard
                      prompt={c}
                      today={today}
                      attendedPreset
                      onDone={() => {
                        setClassOpen(null);
                        hide(k);
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </CheckCard>
      )}

      {r && (
        <CheckCard label="Family goal" color="#d4a017">
          {r.state === "tie" &&
            r.candidates.map((c) => (
              <CheckRow key={c.id} title={c.title} done={false} disabled={pending} onTap={() => act(() => selectCoopReward(c.id))} />
            ))}
          {r.state === "earned" && (
            <ActionRow title={`\u{1F3C6} ${goalTitle}`} sub="Earned">
              {goal && (
                <button type="button" className={ROW_BUTTON} onClick={() => setPlanning(true)}>
                  Plan it
                </button>
              )}
            </ActionRow>
          )}
          {r.state === "planned" && (
            <div>
              <div>
                <CheckRow
                  title={`\u{1F3C6} ${goalTitle}`}
                  sub={r.goal?.plannedLabel ?? r.sub}
                  done={false}
                  disabled={!r.passed || pending || !r.proposalId}
                  onTap={() => r.proposalId && act(() => grantCoopReward(r.proposalId!))}
                  trailing={
                    goal ? (
                      r.passed ? (
                        <button type="button" disabled={pending} className={NO_PILL} onClick={() => setPlanning(true)}>
                          Not yet
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label="Change day"
                          title="Change day"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-accent hover:bg-accent/10"
                          onClick={() => setPlanning(true)}
                        >
                          <CalendarIcon className="h-5 w-5" />
                        </button>
                      )
                    ) : null
                  }
                />
              </div>
            </div>
          )}
          {error && <p className="pb-2 text-xs text-red-600">{error}</p>}
        </CheckCard>
      )}

      {items.money && (
        <CheckCard label="Money" color="#16a34a">
          <ActionRow
            title={items.money.count > 0 ? `${items.money.count} to approve` : "Bible rewards"}
            sub={items.money.count > 0 && items.money.bibleRewards > 0 ? "And Bible rewards to grant" : items.money.count > 0 ? "Transactions" : "To grant"}
          >
            <Link href="/admin/money" className={ROW_BUTTON}>
              Review
            </Link>
          </ActionRow>
        </CheckCard>
      )}

      {/* Always here (v0.854): the quick way to go shopping. */}
      <CheckCard label="Shopping" color="#f59e0b">
        {/* Rows tap through to the store's list (v0.863), that store alone (v0.870). */}
        {items.trips.map((t) => (
          <LinkRow key={t.tripId} title={t.storeName} sub={`${t.got} of ${t.total} in the cart`} href={`/groceries/shop/${t.storeId}`} />
        ))}
        {(items.stores ?? []).map((st) => (
          <LinkRow
            key={st.storeId}
            title={st.storeName}
            sub={st.count === 0 ? "Nothing on the list" : `${st.count} ${st.count === 1 ? "item" : "items"}`}
            href={`/groceries?store=${st.storeId}`}
          />
        ))}
        {/* v0.870: someone else shopping shows in Go shopping's place; Go
            shopping stays, quieter, while another store is free to shop. */}
        {(items.othersShopping ?? []).map((o) => (
          <Link
            key={o.storeId}
            href={`/groceries?store=${o.storeId}`}
            className="my-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 text-sm font-semibold text-ink"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden />
            {o.shopperName} is shopping {o.storeName}
            <span className="tabular font-normal text-muted">
              {o.got} of {o.total}
            </span>
          </Link>
        ))}
        {(items.othersShopping ?? []).length === 0 ? (
          <Link href="/groceries" className="my-2 flex h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-semibold text-on-accent">
            Go shopping
          </Link>
        ) : (
          (items.stores ?? []).length > 0 && (
            <Link href="/groceries" className="my-2 flex h-11 w-full items-center justify-center rounded-full border border-hairline text-sm font-semibold text-ink">
              Go shopping
            </Link>
          )
        )}
      </CheckCard>

      {items.program && (
        <CheckCard label="Workouts" color="#9f1239">
          <ActionRow {...programLine(items.program)}>
            <Link href={items.program.state === "plan" ? "/exercise?plan=next" : "/exercise"} className={ROW_BUTTON}>
              {items.program.state === "plan" ? "Plan" : "Open"}
            </Link>
          </ActionRow>
        </CheckCard>
      )}

      {items.rollover && (
        <CheckCard label="School" color="#7c3aed">
          <ActionRow title="Start the new school term" sub={items.rollover.fromTermName ? `After ${items.rollover.fromTermName}` : undefined}>
            <Link href="/admin/school" className={ROW_BUTTON}>
              Open
            </Link>
          </ActionRow>
        </CheckCard>
      )}

      {planning && goal && <PlanDialog goal={goal} onClose={() => setPlanning(false)} />}
    </div>
  );
}
