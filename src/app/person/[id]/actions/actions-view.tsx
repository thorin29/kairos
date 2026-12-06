"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AskDialog, askDate, askKey, type Ask, type ActionItemsData } from "@/components/action-items";
import { whenLabel } from "@/components/class-prompts";
import { CheckIcon } from "@/components/icons";
import { RewardTrophy } from "@/components/reward-trophy";
import { PlanDialog } from "@/app/coop/page-client";
import { grantCoopReward, selectCoopReward } from "@/lib/actions/coop";
import type { CoopProposalView } from "@/lib/queries/coop";

const fill =
  "inline-flex h-9 items-center justify-center gap-1 rounded-full bg-accent px-4 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50";
const ghost =
  "inline-flex h-9 items-center justify-center rounded-full border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/5 disabled:opacity-50";

function Section({ label, count, children }: { label: string; count?: number; children: React.ReactNode }) {
  return (
    <section className="mb-4">
      <p className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-muted">
        {label}
        {count != null && count > 0 && (
          <span className="tabular ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">{count}</span>
        )}
      </p>
      <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface px-4">{children}</div>
    </section>
  );
}

function Row({ title, sub, lead, children }: { title: string; sub?: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      {lead}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        {sub && <p className="truncate text-xs text-muted">{sub}</p>}
      </div>
      {children && <div className="flex shrink-0 gap-2">{children}</div>}
    </div>
  );
}

/** The Action items page (v0.854): a card per kind, in the mockup's order. */
export function ActionItemsView({ items, today, goal }: { items: ActionItemsData; today: string; goal: CoopProposalView | null }) {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<Ask | null>(null);
  const [planning, setPlanning] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const asks: Ask[] = [
    ...items.classes.map((c) => ({ kind: "class" as const, c })),
    ...items.sports.map((s) => ({ kind: "sport" as const, s })),
  ]
    .sort((a, b) => askDate(a).localeCompare(askDate(b)))
    .filter((a) => !answered.has(askKey(a)));
  const r = items.reward ?? null;
  const nothing = asks.length === 0 && !r && !items.money && !items.rollover && items.trips.length === 0;
  const act = (fn: () => Promise<{ error: string | null }>) =>
    start(async () => {
      const res = await fn();
      setError(res.error);
    });

  return (
    <>
      {nothing && (
        <div className="mb-4 flex flex-col items-center gap-1 rounded-2xl border border-hairline bg-surface px-4 py-6 text-center">
          <CheckIcon className="h-7 w-7 text-green-600" />
          <p className="font-semibold">Nothing waiting on you</p>
          <p className="text-xs text-muted">Questions, money, shopping and the family goal show up here.</p>
        </div>
      )}

      {r && (
        <Section label="Family goal" count={1}>
          <Row title={r.goal?.title ?? "Family goal"} sub={r.sub} lead={<RewardTrophy className="h-5 w-5" />}>
            {r.state === "tie" &&
              r.candidates.map((c) => (
                <button key={c.id} type="button" disabled={pending} className={ghost} onClick={() => act(() => selectCoopReward(c.id))}>
                  {c.title}
                </button>
              ))}
            {r.state === "earned" && goal && (
              <button type="button" className={fill} onClick={() => setPlanning(true)}>
                Plan it
              </button>
            )}
            {r.state === "planned" && !r.passed && (
              <Link href="/coop" className={ghost}>
                Open
              </Link>
            )}
            {r.state === "planned" && r.passed && r.proposalId && (
              <>
                <button type="button" disabled={pending} className={fill} onClick={() => act(() => grantCoopReward(r.proposalId!))}>
                  We did it
                </button>
                {goal && (
                  <button type="button" disabled={pending} className={ghost} onClick={() => setPlanning(true)}>
                    Not yet
                  </button>
                )}
              </>
            )}
          </Row>
          {r.state === "tie" && <p className="pb-3 text-xs text-muted">A tie: pick the winner.</p>}
          {r.state === "planned" && r.passed && <p className="pb-3 text-xs text-muted">Not yet picks a new day.</p>}
          {error && <p className="pb-3 text-xs text-red-600">{error}</p>}
        </Section>
      )}

      {asks.length > 0 && (
        <Section label="Questions" count={asks.length}>
          {asks.map((a) => (
            <Row
              key={askKey(a)}
              title={a.kind === "class" ? `After ${a.c.className}` : a.s.title}
              sub={`${whenLabel(askDate(a), today)} · ${a.kind === "class" ? "Did you attend?" : "Did you go?"}`}
            >
              <button type="button" className={fill} onClick={() => setCurrent(a)}>
                Answer
              </button>
            </Row>
          ))}
        </Section>
      )}

      {/* Always here (v0.854): the quick way to go shopping. */}
      <Section label="Shopping" count={items.trips.length}>
        {items.trips.map((t) => (
          <Row key={t.tripId} title={`Shopping ${t.storeName}`} sub={`${t.got} of ${t.total} in the cart`}>
            <Link href={`/groceries/shop/${t.storeId}`} className={ghost}>
              Open list
            </Link>
          </Row>
        ))}
        <Row title="Go shopping" sub="Pick a store and start a trip">
          <Link href="/groceries" className={items.trips.length > 0 ? ghost : fill}>
            Go
          </Link>
        </Row>
      </Section>

      {items.money && (
        <Section label="Money" count={1}>
          <Row
            title={items.money.count > 0 ? `${items.money.count} to approve` : "Bible rewards"}
            sub={items.money.count > 0 && items.money.bibleRewards > 0 ? "And Bible rewards to grant" : items.money.count > 0 ? "Transactions" : "To grant"}
          >
            <Link href="/admin/money" className={ghost}>
              Review
            </Link>
          </Row>
        </Section>
      )}

      {items.rollover && (
        <Section label="School" count={1}>
          <Row title="Start the new school term" sub={items.rollover.fromTermName ? `After ${items.rollover.fromTermName}` : undefined}>
            <Link href="/admin/school" className={ghost}>
              Open
            </Link>
          </Row>
        </Section>
      )}

      {current &&
        (() => {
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
                setAnswered((s) => new Set(s).add(askKey(a)));
                setCurrent(others[0] ?? null);
              }}
              onSkip={() => setCurrent(next)}
              onClose={() => setCurrent(null)}
            />
          );
        })()}
      {planning && goal && <PlanDialog goal={goal} onClose={() => setPlanning(false)} />}
    </>
  );
}
