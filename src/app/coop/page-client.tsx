"use client";

import { useState, useTransition } from "react";
import { fmtGrowth } from "@/lib/companions-growth";
import { Avatar } from "@/components/avatar";
import { TrophyIcon, CheckIcon, PlusIcon, TrashIcon, CalendarIcon, PencilIcon, XIcon } from "@/components/icons";
import { GoalCheckOff } from "@/components/family-goal-checkoff";
import {
  proposeCoopReward,
  toggleCoopVote,
  selectCoopReward,
  removeCoopProposal,
  renameCoopProposal,
  planCoopReward,
} from "@/lib/actions/coop";
import type { CoopData, CoopHistoryEntry, CoopProposalView } from "@/lib/queries/coop";

export function CoopBoard({ data, isAdmin }: { data: CoopData; isAdmin: boolean }) {
  const meterPct = data.familyPct;
  const others = data.proposals
    .filter((p) => p.id !== data.winner?.id)
    .sort((a, b) => b.votes - a.votes);

  return (
    <div className="space-y-8">
      {data.tie && <TieCard tie={data.tie} isAdmin={isAdmin} />}

      {data.todo.length > 0 && (
        <section>
          <SectionTitle>Still to do</SectionTitle>
          <div className="space-y-3">
            {data.todo.map((g) => (
              <TodoCard key={g.id} goal={g} isAdmin={isAdmin} />
            ))}
          </div>
        </section>
      )}

      {/* This month */}
      <section>
        <SectionTitle>{data.seasonLabel}</SectionTitle>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="mb-1 flex items-center justify-between gap-3">
            <p className="font-display text-lg font-semibold">
              {data.winner ? data.winner.title : "Family goal"}
            </p>
            <span className="tabular shrink-0 text-sm text-muted">
              {data.childrenMeeting} of {data.childrenTotal} finished
            </span>
          </div>
          <p className="text-sm text-muted">
            {data.winner
              ? data.winner.status === "GRANTED"
                ? `Done${data.winner.doneLabel ? ` ${data.winner.doneLabel}` : ""}`
                : `Winner \u00b7 ${data.winner.votes} ${data.winner.votes === 1 ? "vote" : "votes"}`
              : data.votingOpen
                ? `Voting ends ${data.closeLabel}. Most votes wins.`
                : data.tie?.seasonKey === data.seasonKey
                  ? "Tie \u2014 a parent picks the winner."
                  : `Voting closed ${data.closeLabel}.`}
          </p>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className={`h-full rounded-full ${data.gateMet ? "bg-emerald-500" : "bg-[#ca8a04]"}`}
              style={{ width: `${meterPct}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {data.children.map((c) => (
              <span
                key={c.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                  c.meets
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-hairline text-muted"
                }`}
                title={`${fmtGrowth(c.credit)} of ${data.target} days this month`}
              >
                <Avatar name={c.name} color={c.color} avatarPath={c.avatarPath} avatarPosition={c.avatarPosition} size="xs" />
                {c.name}
                {c.meets ? <CheckIcon className="h-3.5 w-3.5" /> : <span className="tabular">{fmtGrowth(c.credit)}/{data.target}</span>}
              </span>
            ))}
            {data.childrenTotal === 0 && (
              <span className="text-sm text-muted">
                No child accounts yet — set someone to Child in Setup.
              </span>
            )}
          </div>
          {data.winner?.status === "SELECTED" && !data.gateMet && (
            <p className="mt-3 text-xs text-muted">Earned when every kid finishes their month.</p>
          )}
        </div>
      </section>

      {/* Ideas + voting */}
      <section>
        <SectionTitle>
          {data.votingOpen ? "Ideas \u2014 propose one, everyone votes" : "This month\u2019s ideas"}
        </SectionTitle>
        <div className="space-y-3">
          {others.length === 0 && (
            <p className="text-sm text-muted">
              {data.votingOpen ? "No ideas yet. Add the first family reward below." : "No other ideas."}
            </p>
          )}
          {others.map((p) => (
            <ProposalCard
              key={p.id}
              proposal={p}
              people={data.people}
              isAdmin={isAdmin}
              canVote={data.votingOpen}
            />
          ))}
        </div>
        {data.votingOpen && <ProposeForm people={data.people} />}
      </section>

      {data.history.length > 0 && (
        <section>
          <SectionTitle>Past rewards</SectionTitle>
          <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface">
            {data.history.map((h) => (
              <HistoryRow key={h.seasonKey} entry={h} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 text-[0.65rem] font-semibold uppercase tracking-widest text-muted">{children}</h2>
  );
}

/** A month whose top was a tie: parents pick; everyone else sees who's tied. */
function TieCard({ tie, isAdmin }: { tie: NonNullable<CoopData["tie"]>; isAdmin: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border-[1.5px] border-[#ca8a04]/45 bg-surface p-5">
      <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-[#a16207]">
        {tie.seasonLabel} &mdash; it&rsquo;s a tie
      </p>
      <p className="mt-1 text-sm text-muted">
        {isAdmin ? "Pick the winner." : "A parent picks the winner."}
      </p>
      <div className="mt-3 space-y-2">
        {tie.candidates.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border border-hairline px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{c.title}</p>
              <p className="text-xs text-muted">
                {c.votes} {c.votes === 1 ? "vote" : "votes"} &middot; by {c.proposedByName}
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await selectCoopReward(c.id);
                    setError(r.error);
                  })
                }
                className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#ca8a04] px-4 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
              >
                Pick
              </button>
            )}
          </div>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}

/** An earned reward not done yet: plan it, then mark it done. */
/** A reward's name, with a pencil for parents to fix it (v0.856), before or
 *  after it's picked. Its calendar event is renamed too. */
function RewardName({ id, title, canEdit, children }: { id: string; title: string; canEdit: boolean; children?: React.ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (!editing) {
    return (
      <p className="font-medium">
        {title}
        {canEdit && (
          <button
            type="button"
            aria-label="Edit name"
            onClick={() => {
              setDraft(title);
              setEditing(true);
            }}
            className="ml-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full align-middle text-muted hover:bg-ink/5 hover:text-ink"
          >
            <PencilIcon className="h-3.5 w-3.5" />
          </button>
        )}
        {children}
      </p>
    );
  }
  const save = () =>
    start(async () => {
      const r = await renameCoopProposal(id, draft);
      setError(r.error);
      if (!r.error) setEditing(false);
    });
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <input
          autoFocus
          value={draft}
          maxLength={80}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
          className="h-9 min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-3 text-sm"
        />
        <button type="button" disabled={pending || !draft.trim()} onClick={save} className="h-9 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-50">
          Save
        </button>
        <button type="button" onClick={() => setEditing(false)} className="h-9 px-2 text-sm text-muted hover:text-ink">
          Cancel
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function TodoCard({ goal, isAdmin }: { goal: CoopProposalView; isAdmin: boolean }) {
  const [planning, setPlanning] = useState(false);
  return (
    <div className="rounded-2xl border-[1.5px] border-[#ca8a04]/45 bg-surface p-4">
      <div className="flex items-start gap-3">
        <TrophyIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#ca8a04]" />
        <div className="min-w-0 flex-1">
          <RewardName id={goal.id} title={goal.title} canEdit={isAdmin} />
          <p className="mt-0.5 text-xs text-muted">
            Earned &middot; {goal.seasonLabel}
            {goal.plannedLabel && (
              <>
                {" "}&middot; <span className="font-medium text-ink">Planned {goal.plannedLabel}</span>
                {goal.eventId && " (on the calendar)"}
              </>
            )}
          </p>
        </div>
      </div>
      {isAdmin && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlanning(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-medium hover:border-[#ca8a04]"
          >
            <CalendarIcon className="h-4 w-4" />
            {goal.plannedLabel ? "Change plan" : "Plan it"}
          </button>
          <GoalCheckOff proposalId={goal.id} />
        </div>
      )}
      {planning && <PlanDialog goal={goal} onClose={() => setPlanning(false)} />}
    </div>
  );
}

/** Plan it: a day, an optional time, and whether it goes on the family
 *  calendar. Opens as an overlay. */
export function PlanDialog({ goal, onClose }: { goal: CoopProposalView; onClose: () => void }) {
  const initial = planParts(goal);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [cal, setCal] = useState(goal.plannedFor ? !!goal.eventId : true);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Plan it"
        className="w-full max-w-sm rounded-2xl bg-surface p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold">Plan it</p>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full p-1 text-muted hover:bg-ink/5">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-0.5 truncate text-sm text-muted">{goal.title}</p>
        <label className="mt-4 block text-sm font-medium">
          Day
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
          />
        </label>
        <label className="mt-3 block text-sm font-medium">
          Time <span className="font-normal text-muted">(optional)</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
          />
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={cal} onChange={(e) => setCal(e.target.checked)} className="h-4 w-4" />
          Add to family calendar
        </label>
        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 rounded-full px-4 text-sm font-medium text-muted hover:bg-ink/5">
            Cancel
          </button>
          <button
            type="button"
            disabled={pending || !date}
            onClick={() =>
              start(async () => {
                const r = await planCoopReward({ proposalId: goal.id, date, time: time || null, addToCalendar: cal });
                if (r.error) setError(r.error);
                else onClose();
              })
            }
            className="h-10 rounded-full bg-[#ca8a04] px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
          >
            {pending ? "Saving\u2026" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The plan as the household's local day and time, for the dialog. */
function planParts(goal: CoopProposalView): { date: string; time: string } {
  if (!goal.plannedFor) return { date: "", time: "" };
  if (goal.plannedAllDay) return { date: goal.plannedFor.slice(0, 10), time: "" };
  const at = new Date(goal.plannedFor);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`,
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`,
  };
}

/** One past month: who won, by how much, and how it ended. */
function HistoryRow({ entry }: { entry: CoopHistoryEntry }) {
  const w = entry.winner;
  const pill =
    entry.outcome === "DONE"
      ? { text: `Done${w?.doneLabel ? ` ${w.doneLabel}` : ""}`, cls: "bg-emerald-50 text-emerald-700" }
      : entry.outcome === "EARNED"
        ? { text: "Earned", cls: "bg-[#ca8a04]/10 text-[#a16207]" }
        : entry.outcome === "MISSED"
          ? { text: "Missed", cls: "bg-ink/5 text-muted" }
          : entry.outcome === "TIE"
            ? { text: "Tie", cls: "bg-[#ca8a04]/10 text-[#a16207]" }
            : { text: "No ideas", cls: "bg-ink/5 text-muted" };
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{entry.seasonLabel}</p>
        <p className="truncate font-medium">{w ? w.title : "\u2014"}</p>
        {w && (
          <p className="truncate text-xs text-muted">
            {w.votes} {w.votes === 1 ? "vote" : "votes"}
            {entry.runnerUp && ` \u00b7 runner-up ${entry.runnerUp.title} (${entry.runnerUp.votes})`}
          </p>
        )}
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${pill.cls}`}>{pill.text}</span>
    </div>
  );
}

function ProposalCard({
  proposal,
  people,
  isAdmin,
  canVote,
}: {
  proposal: CoopProposalView;
  people: CoopData["people"];
  isAdmin: boolean;
  canVote: boolean;
}) {
  const [pending, start] = useTransition();
  const voters = new Set(proposal.voterIds);
  const selected = proposal.status === "SELECTED";
  const granted = proposal.status === "GRANTED";

  return (
    <div
      className={`rounded-2xl border p-4 ${
        selected || granted ? "border-accent bg-accent/5" : "border-hairline bg-surface"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <RewardName id={proposal.id} title={proposal.title} canEdit={isAdmin}>
            {selected && <span className="ml-2 text-xs font-semibold text-accent">CHOSEN</span>}
            {granted && <span className="ml-2 text-xs font-semibold text-emerald-700">GRANTED</span>}
          </RewardName>
          {proposal.detail && <p className="mt-0.5 text-sm text-muted">{proposal.detail}</p>}
          <p className="mt-0.5 text-xs text-muted">
            by {proposal.proposedByName} &middot; {proposal.votes}{" "}
            {proposal.votes === 1 ? "vote" : "votes"}
          </p>
        </div>
        {isAdmin && !granted && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label="Remove"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await removeCoopProposal(proposal.id);
                  if (r.error) alert(r.error);
                })
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink disabled:opacity-50"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Vote row: tap your face (while voting is open) */}
      {canVote && (
      <div className="mt-3 flex flex-wrap gap-1.5">
        {people.map((person) => {
          const voted = voters.has(person.id);
          return (
            <button
              key={person.id}
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await toggleCoopVote({ proposalId: proposal.id, userId: person.id });
                })
              }
              title={`${voted ? "Remove" : "Add"} ${person.name}'s vote`}
              aria-pressed={voted}
              // Who voted where (v0.807): a vote is the person in full colour,
              // outlined and tinted in their colour with a check; no vote is
              // grey and faded.
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs transition-all disabled:opacity-50 ${
                voted ? "font-semibold text-ink" : "border-hairline bg-surface text-muted hover:border-accent"
              }`}
              style={voted ? { borderColor: person.color, backgroundColor: `${person.color}1f`, boxShadow: `0 0 0 1px ${person.color}` } : undefined}
            >
              <span className={voted ? "" : "opacity-40 grayscale"}>
                <Avatar name={person.name} color={person.color} avatarPath={person.avatarPath} avatarPosition={person.avatarPosition} size="xs" />
              </span>
              {person.name}
              {voted && (
                <span style={{ color: person.color }}>
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      )}
    </div>
  );
}

function ProposeForm({ people }: { people: CoopData["people"] }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [who, setWho] = useState(people[0]?.id ?? "");
  const [pending, start] = useTransition();

  return (
    <div className="mt-5 rounded-2xl border border-hairline bg-surface p-4">
      <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
        <PlusIcon className="h-4 w-4" /> Propose a reward
      </p>
      <div className="space-y-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Movie & pizza night"
          className="h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
        />
        <input
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Optional: what / when"
          className="h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
        />
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={who}
            onChange={(e) => setWho(e.target.value)}
            className="h-10 rounded-lg border border-hairline bg-surface px-3 text-sm"
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={pending || !title.trim()}
            onClick={() =>
              start(async () => {
                const r = await proposeCoopReward({ title, detail, proposedById: who });
                if (r.error) alert(r.error);
                else {
                  setTitle("");
                  setDetail("");
                }
              })
            }
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-sm hover:brightness-110 disabled:opacity-50"
          >
            {pending ? "Adding\u2026" : "Add idea"}
          </button>
        </div>
      </div>
    </div>
  );
}
