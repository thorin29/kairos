import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { loadCoop } from "@/lib/queries/coop";
import { coopHomeNudge } from "@/lib/coop-nudge";
import { coopCard } from "@/lib/coop-card";
import { localParts, householdTz } from "@/lib/dates";
import type { CoopProposalView } from "@/lib/queries/coop";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The family co-op goal for the current season, from this device's viewpoint
 *  (which proposals it has voted for, whether it can run admin actions). */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;
  const isAdmin = me.role === "ADMIN" || me.kind === "PARENT";

  const data = await loadCoop();
  const card = coopCard(data);
  return apiOk({
    seasonLabel: data.seasonLabel,
    floor: data.floor,
    target: data.target,
    familyPct: data.familyPct,
    childrenMeeting: data.childrenMeeting,
    childrenTotal: data.childrenTotal,
    gateMet: data.gateMet,
    meId: me.id,
    isAdmin,
    children: data.children.map((c) => ({
      name: c.name,
      color: c.color,
      tier: c.tier,
      // Whole days for apps before 0.411 (an Int field); `credit` is exact.
      cleanDays: Math.floor(c.credit),
      credit: Math.round(c.credit * 10) / 10,
      meets: c.meets,
    })),
    proposals: data.proposals.map((p) => ({
      id: p.id,
      title: p.title,
      detail: p.detail,
      proposedByName: p.proposedByName,
      status: p.status,
      votes: p.votes,
      iVoted: p.voterIds.includes(me.id),
      // Who voted (v0.720): parents only, like the web's vote row.
      voterNames: isAdmin
        ? p.voterIds.map((id) => data.people.find((x) => x.id === id)?.name).filter((n): n is string => !!n)
        : [],
    })),
    // A goal picked in an earlier window and never checked off. Appended at the
    // END and nullable, so an app build that predates it decodes and ignores it
    // rather than failing. Carries its own month label and its own gate,
    // because it is judged on the month it belonged to.
    carried: data.carried
      ? {
          id: data.carried.id,
          title: data.carried.title,
          detail: data.carried.detail,
          seasonLabel: data.carried.seasonLabel,
          gateMet: data.carried.gateMet,
          childrenMeeting: data.carried.childrenMeeting,
        }
      : null,
    // What the home card should say while no goal is chosen, for THIS person
    // (v0.583): "vote" until they've voted, "pick" for a parent/admin, else
    // null. Same rule as the web banner (coopHomeNudge). Appended at the end.
    homeNudge: coopHomeNudge(data, { id: me.id, isParent: isAdmin }),
    // ---- v0.830 lifecycle, appended at the end ----
    closeLabel: data.closeLabel,
    votingOpen: data.votingOpen,
    // What the home card shows, one state at a time (coopCard).
    card: card ? { state: card.state, goal: card.goal ? goalDto(card.goal) : null } : null,
    winner: data.winner ? goalDto(data.winner) : null,
    tie: data.tie
      ? { seasonLabel: data.tie.seasonLabel, candidates: data.tie.candidates.map(goalDto) }
      : null,
    todo: data.todo.map(goalDto),
    history: data.history.map((h) => ({
      seasonLabel: h.seasonLabel,
      outcome: h.outcome,
      winner: h.winner ? goalDto(h.winner) : null,
      runnerUp: h.runnerUp,
    })),
  });
}

/** A reward as the app needs it, with the plan split into the household's
 *  local day and time so the Plan it sheet can start from it. */
function goalDto(v: CoopProposalView) {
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
