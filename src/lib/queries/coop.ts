import "server-only";
import { CoopStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { currentSeasonWindow, resolveSeasonWindow } from "@/lib/season";
import { getCoopFloor, getCoopVoteCloseDay, getMonthGoalDays, getSeasonConfig, getUse24HourTime } from "@/lib/settings";
import { formatDueShort, householdTz, localParts, todayISO } from "@/lib/dates";
import {
  resolveCoop,
  runnerUp,
  voteCloseISO,
  votingOpen as isVotingOpen,
  type LifeStatus,
} from "@/lib/coop-lifecycle";
import { loadProgression, type PersonProgress } from "@/lib/queries/progression";

export type CoopChild = {
  id: string;
  name: string;
  color: string;
  avatarPath: string | null;
  avatarPosition: string | null;
  tier: number;
  /** Days of work this month so far: each day's credit (share of that day's
   *  list finished, 0..1; today live), summed. Not rounded. */
  credit: number;
  meets: boolean;
};

export type CoopPerson = {
  id: string;
  name: string;
  color: string;
  avatarPath: string | null;
  avatarPosition: string | null;
};

export type CoopProposalView = {
  id: string;
  title: string;
  detail: string | null;
  proposedByName: string;
  status: CoopStatus;
  voterIds: string[];
  votes: number;
  /** The window this idea was proposed in, and that window's label. A selected
   *  goal outlives its window, so it has to carry its own month around rather
   *  than borrowing whichever one happens to be current. */
  seasonKey: string;
  seasonLabel: string;
  /** Whether every child finished THIS proposal's month. For a goal still in
   *  its own month this tracks live; for a carried one it is a settled fact
   *  about a month that has already ended. */
  gateMet: boolean;
  childrenMeeting: number;
  /** v0.830: when it's planned (ISO instant), whether that's a whole day, and
   *  a short label ("Sat, Dec 13 · 6:00 PM"); null until Plan it. */
  plannedFor: string | null;
  plannedAllDay: boolean;
  plannedLabel: string | null;
  /** The family calendar event made for it, if any. */
  eventId: string | null;
  /** When it was done ("We did it"), and a label ("Dec 6"). */
  doneAt: string | null;
  doneLabel: string | null;
};

/** One past month in the history (v0.830). */
export type CoopHistoryEntry = {
  seasonKey: string;
  seasonLabel: string;
  winner: CoopProposalView | null;
  runnerUp: { title: string; votes: number } | null;
  /** DONE (with doneLabel on the winner), EARNED (still to do), MISSED, TIE
   *  (waiting on a parent), or NONE (no ideas that month). */
  outcome: "DONE" | "EARNED" | "MISSED" | "TIE" | "NONE";
};

export type CoopData = {
  seasonKey: string;
  seasonLabel: string;
  floor: number;
  /** Days of work a child needs this month (the family-goal target). */
  target: number;
  /** 0-100 shared family progress toward everyone finishing the month. */
  familyPct: number;
  children: CoopChild[];
  childrenMeeting: number;
  childrenTotal: number;
  gateMet: boolean;
  people: CoopPerson[];
  proposals: CoopProposalView[];
  selected: CoopProposalView | null;
  granted: CoopProposalView | null;
  /** A goal selected in an EARLIER window that was never checked off. It stays
   *  live until a parent grants it — that is the whole point of the carry: a
   *  goal the family picked does not quietly disappear because a month ended.
   *  Null once granted, or when the current window's goal is the only one. */
  carried: CoopProposalView | null;

  // ---- v0.830 lifecycle ----
  /** The day voting closes this month, its label ("Dec 20"), and whether
   *  votes still count (through the close day itself). */
  closeISO: string;
  closeLabel: string;
  votingOpen: boolean;
  /** This month's winner once voting closed (SELECTED, or already done). */
  winner: CoopProposalView | null;
  /** A month whose top was a tie, waiting on a parent to pick. Oldest first. */
  tie: { seasonKey: string; seasonLabel: string; candidates: CoopProposalView[] } | null;
  /** Earned and not done yet, oldest first: earlier months' EARNED winners,
   *  and this month's winner once every child has finished. */
  todo: CoopProposalView[];
  /** The month just ended, if its winner was missed (for the home card in the
   *  first three days of the next month). */
  justMissed: CoopProposalView | null;
  /** Past months, newest first (up to 12). */
  history: CoopHistoryEntry[];
};

/**
 * The family co-op goal for the current season: how many children have reached
 * the participation floor, the reward proposals and their votes, which reward
 * the admin has selected, and whether it's been granted. The gate measures the
 * children only — that's what "focus on the child accounts" means here.
 */
export async function loadCoop(
  progressionInput?: PersonProgress[],
): Promise<CoopData> {
  const season = await currentSeasonWindow();
  const seasonKey = season.startISO;

  const [floor, target, users, progression, allRows, closeDay, seasonCfg, use24] = await Promise.all([
    getCoopFloor(),
    getMonthGoalDays(),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        displayName: true,
        color: true,
        avatarPath: true, avatarPosition: true,
        kind: true,
      },
    }),
    progressionInput ? Promise.resolve(progressionInput) : loadProgression(),
    // Every month's ideas, not just this one's (v0.830): earlier months are
    // resolved (winner, Earned/Missed) and kept as history.
    prisma.coopProposal.findMany({
      where: { seasonKey: { lte: seasonKey } },
      orderBy: { createdAt: "asc" },
      select: PROPOSAL_SELECT,
    }),
    getCoopVoteCloseDay(),
    getSeasonConfig(),
    getUse24HourTime(),
  ]);

  // Bound to named types before use. A seven-way Promise.all destructure loses
  // element types whenever one of them is unresolved, which silently turns every
  // callback parameter below into `any`.
  type UserRow = {
    id: string;
    name: string;
    displayName: string | null;
    color: string;
    avatarPath: string | null;
    avatarPosition: string | null;
    kind: string;
  };
  const prog: PersonProgress[] = progression;
  const roster: UserRow[] = users as UserRow[];

  const tierById = new Map(prog.map((p) => [p.id, p.season.tier]));
  const creditById = new Map(prog.map((p) => [p.id, p.monthlyCredit]));
  const bySeason = new Map(prog.map((p) => [p.id, p.creditBySeason]));
  const childIds = roster.filter((u) => u.kind === "CHILD").map((u) => u.id);

  /**
   * Did every child clear the floor in the given window? Evaluated per window
   * rather than once for "now", because a carried goal's gate is a question
   * about the month it belonged to. Judging September's goal on October's
   * counter would close a gate the family had already earned.
   */
  function gateFor(key: string): { meeting: number; met: boolean } {
    const meeting = childIds.filter(
      (id) => (bySeason.get(id)?.[key] ?? 0) >= target,
    ).length;
    return { meeting, met: childIds.length > 0 && meeting === childIds.length };
  }

  const children: CoopChild[] = roster
    .filter((u) => u.kind === "CHILD")
    .map((u) => {
      const credit = creditById.get(u.id) ?? 0;
      return {
        id: u.id,
        name: u.displayName ?? u.name,
        color: u.color,
        avatarPath: u.avatarPath,
        avatarPosition: u.avatarPosition,
        tier: tierById.get(u.id) ?? 0,
        credit,
        meets: credit >= target,
      };
    });

  const childrenMeeting = children.filter((c) => c.meets).length;
  const gateMet = children.length > 0 && childrenMeeting === children.length;
  const familyPct = children.length
    ? Math.round(
        (children.reduce((n, c) => n + Math.min(c.credit, target), 0) /
          (target * children.length)) *
          100,
      )
    : 0;

  const people: CoopPerson[] = roster.map((u) => ({
    id: u.id,
    name: u.displayName ?? u.name,
    color: u.color,
    avatarPath: u.avatarPath,
    avatarPosition: u.avatarPosition,
  }));

  const today = todayISO();
  const closeISOFor = (key: string) =>
    voteCloseISO(resolveSeasonWindow(seasonCfg, key), closeDay);

  // Settle what the calendar has decided since anyone last looked: winners
  // after voting closed, Earned/Missed after a month ended. Done here, on read,
  // so it happens without a scheduler; idempotent, and each write is guarded on
  // the status it expects, so two pages loading at once can't disagree.
  const rows = allRows as ProposalRow[];
  const resolution = resolveCoop({
    rows: rows.map((r) => ({
      id: r.id,
      seasonKey: r.seasonKey,
      status: r.status as LifeStatus,
      votes: r.votes.length,
      createdAt: r.createdAt.getTime(),
    })),
    currentKey: seasonKey,
    todayISO: today,
    closeISOFor,
    gateMet: (key) => gateFor(key).met,
  });
  if (resolution.updates.length > 0) {
    await prisma.$transaction(
      resolution.updates.map((u) =>
        prisma.coopProposal.updateMany({
          where: { id: u.id, status: u.from as CoopStatus },
          data: { status: u.to as CoopStatus },
        }),
      ),
    );
    const to = new Map(resolution.updates.map((u) => [u.id, u.to]));
    for (const r of rows) {
      const next = to.get(r.id);
      if (next) r.status = next as CoopStatus;
    }
  }

  const tz = householdTz();
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: !use24,
  });
  // Short dates (v0.830.2): "Dec 20"; a plan adds its weekday and time:
  // "Sat, Dec 13 · 6:00 PM".
  const weekdayFmt = (allDay: boolean) =>
    new Intl.DateTimeFormat("en-US", { timeZone: allDay ? "UTC" : tz, weekday: "short" });
  const localISO = (at: Date) => localParts(at, tz).iso;
  const plannedLabelOf = (at: Date, allDay: boolean): string => {
    const day = `${weekdayFmt(allDay).format(at)}, ${formatDueShort(allDay ? at.toISOString() : localISO(at))}`;
    return allDay ? day : `${day} \u00b7 ${timeFmt.format(at)}`;
  };

  const toView = (p: ProposalRow): CoopProposalView => {
    const gate = gateFor(p.seasonKey);
    return {
      id: p.id,
      title: p.title,
      detail: p.detail,
      proposedByName: p.proposedBy.displayName ?? p.proposedBy.name,
      status: p.status,
      voterIds: p.votes.map((v) => v.userId),
      votes: p.votes.length,
      seasonKey: p.seasonKey,
      seasonLabel: resolveSeasonWindow(seasonCfg, p.seasonKey).label,
      gateMet: gate.met,
      childrenMeeting: gate.meeting,
      plannedFor: p.plannedFor ? p.plannedFor.toISOString() : null,
      plannedAllDay: p.plannedAllDay,
      plannedLabel: p.plannedFor ? plannedLabelOf(p.plannedFor, p.plannedAllDay) : null,
      eventId: p.eventId,
      doneAt: p.doneAt ? p.doneAt.toISOString() : null,
      doneLabel: p.doneAt ? formatDueShort(localISO(p.doneAt)) : null,
    };
  };

  const allViews = rows.map(toView);
  const byId = new Map(allViews.map((v) => [v.id, v]));
  const views: CoopProposalView[] = allViews.filter((v) => v.seasonKey === seasonKey);
  const decided = (v: CoopProposalView) => v.status !== "PROPOSED";

  const winner = views.find(decided) ?? null;
  const tieRaw = resolution.ties[0] ?? null;
  const tie = tieRaw
    ? {
        seasonKey: tieRaw.seasonKey,
        seasonLabel: resolveSeasonWindow(seasonCfg, tieRaw.seasonKey).label,
        candidates: tieRaw.ids.map((id) => byId.get(id)!).filter(Boolean),
      }
    : null;

  const todo = allViews
    .filter(
      (v) =>
        v.status === "EARNED" ||
        (v.seasonKey === seasonKey && v.status === "SELECTED" && v.gateMet),
    )
    .sort((a, b) => a.seasonKey.localeCompare(b.seasonKey));

  // History: every earlier month that had ideas, newest first.
  const pastKeys = [...new Set(allViews.map((v) => v.seasonKey))]
    .filter((k) => k < seasonKey)
    .sort()
    .reverse()
    .slice(0, 12);
  const tieKeys = new Set(resolution.ties.map((t) => t.seasonKey));
  const history: CoopHistoryEntry[] = pastKeys.map((key) => {
    const month = allViews.filter((v) => v.seasonKey === key);
    const w = month.find(decided) ?? null;
    const outcome: CoopHistoryEntry["outcome"] = w
      ? w.status === "GRANTED"
        ? "DONE"
        : w.status === "MISSED"
          ? "MISSED"
          : "EARNED"
      : tieKeys.has(key)
        ? "TIE"
        : "NONE";
    const ru = w ? runnerUp(month, w.id) : null;
    return {
      seasonKey: key,
      seasonLabel: resolveSeasonWindow(seasonCfg, key).label,
      winner: w,
      runnerUp: ru ? { title: ru.title, votes: ru.votes } : null,
      outcome,
    };
  });

  // The month that just ended, if it was missed: the home card says so for
  // the first three days of the new month.
  const lastPast = history[0];
  const justMissed =
    lastPast?.outcome === "MISSED" && today < addDaysISO(seasonKey, 3) ? lastPast.winner : null;

  // Older apps' "carried": an earlier month's earned reward not done yet.
  const carried = todo.find((v) => v.seasonKey < seasonKey) ?? null;
  const closeISO = closeISOFor(seasonKey);

  return {
    seasonKey,
    seasonLabel: season.label,
    floor,
    target,
    familyPct,
    children,
    childrenMeeting,
    childrenTotal: children.length,
    gateMet,
    people,
    proposals: views,
    selected: views.find((v) => v.status === "SELECTED") ?? null,
    granted: views.find((v) => v.status === "GRANTED") ?? null,
    carried,
    closeISO,
    closeLabel: formatDueShort(closeISO),
    votingOpen: isVotingOpen(today, closeISO) && !winner,
    winner,
    tie,
    todo,
    justMissed,
    history,
  };
}

function addDaysISO(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const PROPOSAL_SELECT = {
  id: true,
  title: true,
  detail: true,
  status: true,
  seasonKey: true,
  createdAt: true,
  plannedFor: true,
  plannedAllDay: true,
  eventId: true,
  doneAt: true,
  proposedBy: { select: { name: true, displayName: true } },
  votes: { select: { userId: true } },
} as const;

type ProposalRow = {
  id: string;
  title: string;
  detail: string | null;
  status: CoopStatus;
  seasonKey: string;
  createdAt: Date;
  plannedFor: Date | null;
  plannedAllDay: boolean;
  eventId: string | null;
  doneAt: Date | null;
  proposedBy: { name: string; displayName: string | null };
  votes: { userId: string }[];
};

/**
 * Whether every child cleared the floor in one specific window.
 *
 * Exported so the grant path can enforce the gate rather than trusting the UI
 * to hide a button: the check-off is the one action in this feature with a real
 * rule behind it, and a rule only enforced in a client isn't one.
 *
 * Recomputes progression, which is heavy — acceptable because granting is a
 * once-a-month admin action, not something on a render path.
 */
export async function coopGateFor(
  seasonKey: string,
): Promise<{ met: boolean; meeting: number; total: number }> {
  const [target, users, progression] = await Promise.all([
    getMonthGoalDays(),
    prisma.user.findMany({
      where: { isActive: true, kind: "CHILD" },
      select: { id: true },
    }),
    loadProgression(),
  ]);
  const bySeason = new Map(
    (progression as PersonProgress[]).map((p) => [p.id, p.creditBySeason]),
  );
  const ids = (users as { id: string }[]).map((u) => u.id);
  const meeting = ids.filter(
    (id) => (bySeason.get(id)?.[seasonKey] ?? 0) >= target,
  ).length;
  return { met: ids.length > 0 && meeting === ids.length, meeting, total: ids.length };
}

/**
 * v0.852: how many family rewards are done, for the gold count on Summary:
 * checked off (We did it), or earned with its planned day already over.
 */
export async function countRewardsDone(now: Date = new Date()): Promise<number> {
  const [granted, planned] = await Promise.all([
    prisma.coopProposal.count({ where: { status: "GRANTED" } }),
    prisma.coopProposal.findMany({
      where: { status: "EARNED", plannedFor: { not: null, lt: now } },
      select: { plannedFor: true, plannedAllDay: true, eventId: true },
    }),
  ]);
  const ids = planned.map((p) => p.eventId).filter((id): id is string => Boolean(id));
  const ends = new Map(
    (
      await prisma.event.findMany({ where: { id: { in: ids } }, select: { id: true, endsAt: true } })
    ).map((e) => [e.id, e.endsAt] as const),
  );
  const over = planned.filter((p) => {
    const end =
      (p.eventId ? ends.get(p.eventId) : undefined) ??
      new Date(p.plannedFor!.getTime() + (p.plannedAllDay ? 86_400_000 : 0));
    return end.getTime() <= now.getTime();
  }).length;
  return granted + over;
}

/** A reward as the app needs it, with the plan split into the household's
 *  local day and time so the Plan it sheet can start from it. */
export function coopGoalDto(v: CoopProposalView) {
  let plannedDate: string | null = null;
  let plannedTime: string | null = null;
  if (v.plannedFor) {
    const at = new Date(v.plannedFor);
    if (v.plannedAllDay) {
      plannedDate = v.plannedFor.slice(0, 10);
    } else {
      const lp = localParts(at, householdTz());
      plannedDate = lp.iso;
      plannedTime = `${String(Math.floor(lp.minutes / 60)).padStart(2, "0")}:${String(lp.minutes % 60).padStart(2, "0")}`;
    }
  }
  return {
    id: v.id,
    title: v.title,
    detail: v.detail,
    seasonLabel: v.seasonLabel,
    status: v.status,
    votes: v.votes,
    gateMet: v.gateMet,
    childrenMeeting: v.childrenMeeting,
    plannedLabel: v.plannedLabel,
    plannedDate,
    plannedTime,
    onCalendar: !!v.eventId,
    doneLabel: v.doneLabel,
  };
}
