import { CoopStatus, EventKind } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { currentSeasonWindow, resolveSeasonWindow } from "@/lib/season";
import { coopGateFor } from "@/lib/queries/coop";
import { getCoopVoteCloseDay, getSeasonConfig } from "@/lib/settings";
import { formatDueShort, householdTz, todayISO, toDateColumn, zonedToUtc } from "@/lib/dates";
import { voteCloseISO, votingOpen } from "@/lib/coop-lifecycle";

async function seasonKey(): Promise<string> {
  return (await currentSeasonWindow()).startISO;
}

/** Where a month stands for voting (v0.830): past, open, or closed (with the
 *  close day's label for messages). */
async function votingState(key: string): Promise<{ state: "past" | "open" | "closed"; closeLabel: string }> {
  const [cfg, closeDay] = await Promise.all([getSeasonConfig(), getCoopVoteCloseDay()]);
  const today = todayISO();
  const current = resolveSeasonWindow(cfg, today).startISO;
  const closeISO = voteCloseISO(resolveSeasonWindow(cfg, key), closeDay);
  const closeLabel = formatDueShort(closeISO);
  if (key < current) return { state: "past", closeLabel };
  return { state: votingOpen(today, closeISO) ? "open" : "closed", closeLabel };
}

/** Anyone can propose a family reward for the current season. */
export async function proposeCoopCore(input: {
  title: string;
  detail: string;
  proposedById: string;
}): Promise<{ error: string | null }> {
  const title = input.title.trim().slice(0, 80);
  if (!title) return { error: "Give the reward a name." };
  if (!input.proposedById) return { error: "Pick who's proposing it." };
  const key = await seasonKey();
  const v = await votingState(key);
  if (v.state !== "open") return { error: `Voting closed ${v.closeLabel}. New ideas open next month.` };
  await prisma.coopProposal.create({
    data: {
      seasonKey: key,
      title,
      detail: input.detail.trim().slice(0, 200) || null,
      proposedById: input.proposedById,
    },
  });
  return { error: null };
}

/**
 * One vote per person per month. Tapping the idea you already voted for takes
 * the vote back; tapping a different idea MOVES your vote there — your other
 * votes in that month (the proposal's seasonKey) are removed in the same
 * transaction. Anyone may vote, parents included; nobody has to.
 *
 * The single implementation: the web's face row and the app's Vote button both
 * reach it, so the rule can't differ between them.
 */
export async function toggleCoopVoteCore(input: {
  proposalId: string;
  userId: string;
}): Promise<{ error: string | null }> {
  const proposal = await prisma.coopProposal.findUnique({
    where: { id: input.proposalId },
    select: { id: true, seasonKey: true },
  });
  if (!proposal) return { error: "That idea isn't there any more." };
  // Votes count while voting is open (v0.830); after that the winner stands.
  const v = await votingState(proposal.seasonKey);
  if (v.state === "past") return { error: "That month is over." };
  if (v.state === "closed") return { error: `Voting closed ${v.closeLabel}.` };
  const decided = await prisma.coopProposal.findFirst({
    where: { seasonKey: proposal.seasonKey, status: { not: CoopStatus.PROPOSED } },
    select: { id: true },
  });
  if (decided) return { error: "This month's goal is already picked." };

  const existing = await prisma.coopVote.findUnique({
    where: {
      proposalId_userId: { proposalId: input.proposalId, userId: input.userId },
    },
    select: { id: true },
  });
  if (existing) {
    await prisma.coopVote.delete({ where: { id: existing.id } });
    return { error: null };
  }
  await prisma.$transaction([
    prisma.coopVote.deleteMany({
      where: { userId: input.userId, proposal: { seasonKey: proposal.seasonKey } },
    }),
    prisma.coopVote.create({
      data: { proposalId: input.proposalId, userId: input.userId },
    }),
  ]);
  return { error: null };
}

/**
 * A parent picks a month's winner (v0.830): only once its voting has closed,
 * which in practice means breaking a tie (a clear winner is picked on its own).
 * Picking for a month that has already ended judges it at once: Earned if
 * every child finished that month, otherwise Missed.
 */
export async function selectCoopCore(proposalId: string): Promise<{ error: string | null }> {
  const proposal = await prisma.coopProposal.findUnique({
    where: { id: proposalId },
    select: { id: true, seasonKey: true },
  });
  if (!proposal) return { error: "That idea isn't there any more." };
  const key = proposal.seasonKey;
  const v = await votingState(key);
  if (v.state === "open") {
    return { error: `Voting is open until ${v.closeLabel}. Most votes wins.` };
  }
  const settled = await prisma.coopProposal.findFirst({
    where: { seasonKey: key, status: { in: [CoopStatus.GRANTED, CoopStatus.EARNED, CoopStatus.MISSED] } },
    select: { id: true },
  });
  if (settled) return { error: "That month's goal is already settled." };
  let status: CoopStatus = CoopStatus.SELECTED;
  if (v.state === "past") {
    status = (await coopGateFor(key)).met ? CoopStatus.EARNED : CoopStatus.MISSED;
  }
  await prisma.$transaction([
    prisma.coopProposal.updateMany({
      where: { seasonKey: key, status: CoopStatus.SELECTED },
      data: { status: CoopStatus.PROPOSED },
    }),
    prisma.coopProposal.update({ where: { id: proposalId }, data: { status } }),
  ]);
  return { error: null };
}

/**
 * Plan an earned reward (v0.830): a day, an optional time, and optionally a
 * family calendar event. Planning again moves the plan, and the event with it.
 * A whole day is stored like an all-day event (UTC midnight of that date).
 */
export async function planCoopCore(input: {
  proposalId: string;
  date: string;
  time: string | null;
  addToCalendar: boolean;
}): Promise<{ error: string | null }> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { error: "Pick a day." };
  const time = input.time && /^\d{2}:\d{2}$/.test(input.time) ? input.time : null;
  const p = await prisma.coopProposal.findUnique({
    where: { id: input.proposalId },
    select: { id: true, title: true, status: true, seasonKey: true, eventId: true },
  });
  if (!p) return { error: "That reward isn't there any more." };
  if (p.status === CoopStatus.SELECTED) {
    const gate = await coopGateFor(p.seasonKey);
    if (!gate.met) return { error: `Not earned yet. ${gate.meeting} of ${gate.total} have finished.` };
  } else if (p.status !== CoopStatus.EARNED) {
    return { error: "Only an earned reward can be planned." };
  }

  const allDay = !time;
  let startsAt: Date;
  let endsAt: Date;
  if (allDay) {
    startsAt = toDateColumn(input.date);
    endsAt = new Date(startsAt.getTime() + 86_400_000);
  } else {
    const [y, mo, d] = input.date.split("-").map(Number);
    const [h, mi] = time!.split(":").map(Number);
    startsAt = zonedToUtc(y, mo, d, h, mi, 0, householdTz());
    endsAt = new Date(startsAt.getTime() + 2 * 3_600_000);
  }

  let eventId = p.eventId;
  const existing = eventId
    ? await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } })
    : null;
  if (input.addToCalendar) {
    if (existing) {
      await prisma.event.update({ where: { id: existing.id }, data: { startsAt, endsAt, allDay, title: p.title } });
    } else {
      const ev = await prisma.event.create({
        // An ordinary event (v0.850.1): OTHER is "Medical / Dental".
        data: { isFamily: true, kind: EventKind.APPOINTMENT, title: p.title, startsAt, endsAt, allDay },
        select: { id: true },
      });
      eventId = ev.id;
    }
  } else if (existing) {
    // Unticked: the plan stays here, off the calendar.
    await prisma.event.delete({ where: { id: existing.id } });
    eventId = null;
  } else {
    eventId = null;
  }

  await prisma.coopProposal.update({
    where: { id: p.id },
    data: { plannedFor: startsAt, plannedAllDay: allDay, eventId },
  });
  return { error: null };
}

/**
 * Admin checks off the selected reward.
 *
 * The gate is enforced HERE, not just in the UI. The rule the family actually
 * agreed to is "nobody gets it until everyone finished their month", and a rule
 * that lives only in a disabled button is enforced on the web and nowhere else
 * — the API route and the app reach this same function.
 *
 * The gate is measured against the proposal's OWN window. A goal carried over
 * from September is judged on September, which is the month the family earned
 * (or didn't); re-testing it against October would move the finish line after
 * the race.
 */
export async function grantCoopCore(proposalId: string): Promise<{ error: string | null }> {
  const proposal = await prisma.coopProposal.findUnique({ where: { id: proposalId } });
  if (proposal?.status === CoopStatus.GRANTED) return { error: null };
  if (proposal?.status === CoopStatus.MISSED) {
    return { error: "That month wasn't finished, so this one wasn't earned." };
  }
  if (!proposal || (proposal.status !== CoopStatus.SELECTED && proposal.status !== CoopStatus.EARNED)) {
    return { error: "Choose it as the season reward first." };
  }
  const gate = await coopGateFor(proposal.seasonKey);
  if (!gate.met) {
    return {
      error:
        gate.total === 0
          ? "No child accounts yet, so there's nothing to finish."
          : `Not yet — ${gate.meeting} of ${gate.total} have finished their month.`,
    };
  }
  await prisma.coopProposal.update({
    where: { id: proposalId },
    data: { status: CoopStatus.GRANTED, doneAt: new Date() },
  });
  return { error: null };
}

/** Admin removes a proposal. */
/** v0.856: fix a reward's name, before or after it's picked; its calendar
 *  event (Plan it) takes the new name too. */
export async function renameCoopCore(proposalId: string, title: string): Promise<{ error: string | null }> {
  const t = title.trim().slice(0, 80);
  if (!t) return { error: "Give the reward a name." };
  const p = await prisma.coopProposal.findUnique({ where: { id: proposalId }, select: { id: true, eventId: true } });
  if (!p) return { error: "That reward is gone." };
  await prisma.coopProposal.update({ where: { id: p.id }, data: { title: t } });
  if (p.eventId) await prisma.event.updateMany({ where: { id: p.eventId }, data: { title: t } });
  return { error: null };
}

export async function removeCoopCore(proposalId: string): Promise<{ error: string | null }> {
  await prisma.coopProposal.delete({ where: { id: proposalId } });
  return { error: null };
}
