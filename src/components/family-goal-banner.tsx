import Link from "next/link";
import { loadCoop } from "@/lib/queries/coop";
import { coopHomeNudge } from "@/lib/coop-nudge";
import { coopCard } from "@/lib/coop-card";
import { personalUserId } from "@/lib/personal-scope";
import { isAdmin } from "@/lib/session";
import { TrophyIcon } from "@/components/icons";

/**
 * The family goal as a small tile (v0.801), at the top of the shared home's
 * schedule column: white with the gold outline and soft glow, and a gold ring
 * around the trophy that fills as the children finish their month. The whole
 * tile opens the goal. Since v0.830 it shows one state at a time (coopCard):
 * a tie, an earned reward to plan, a planned one, a missed month, voting,
 * the month's winner, or done.
 */
export async function FamilyGoalTile() {
  const [data, admin, me] = await Promise.all([loadCoop(), isAdmin(), personalUserId()]);
  const isChild = (id: string) => data.children.some((c) => c.id === id);
  const viewer = me ? { id: me, isParent: admin || !isChild(me) } : admin ? { id: "", isParent: true } : null;
  const parent = !!viewer?.isParent;
  const nudge = coopHomeNudge(data, viewer);
  const card = coopCard(data);
  const goal = card?.goal ?? null;

  const total = data.childrenTotal;
  const meeting = data.childrenMeeting;
  const finished = total > 0 ? `${meeting} of ${total} finished their month` : "";
  const n = data.proposals.length;

  let title = "Family goal";
  let sub = [`${n} idea${n === 1 ? "" : "s"} waiting`, finished].filter(Boolean).join(" \u00b7 ");
  let badge: string | null = nudge === "vote" ? "Vote" : null;
  let pct = total > 0 ? Math.round((meeting / total) * 100) : 0;
  let ring = "#ca8a04";
  let green = false;

  switch (card?.state) {
    case "tie": {
      const t = data.tie!;
      title = parent ? "Tie: pick the winner" : "It\u2019s a tie";
      sub = `${t.seasonLabel} \u00b7 ${t.candidates.map((c) => c.title).join(" or ")}`;
      // Picking, planning and "We did it" are in the parents' Action items (v0.851).
      badge = null;
      break;
    }
    case "earned":
      title = goal!.title;
      sub = `Earned \u00b7 ${goal!.seasonLabel}`;
      badge = null;
      pct = 100;
      break;
    case "planned":
      title = goal!.title;
      sub = `Planned \u00b7 ${goal!.plannedLabel}`;
      badge = null;
      pct = 100;
      break;
    case "missed":
      title = goal!.title;
      sub = `Missed \u00b7 ${goal!.seasonLabel}`;
      badge = null;
      pct = 0;
      break;
    case "voting":
      sub = [`${n} idea${n === 1 ? "" : "s"}`, `voting ends ${data.closeLabel}`].join(" \u00b7 ");
      break;
    case "working":
      title = goal!.title;
      sub = finished;
      break;
    case "done":
      title = goal!.title;
      sub = `Done${goal!.doneLabel ? ` \u00b7 ${goal!.doneLabel}` : ""}`;
      pct = 100;
      ring = "#059669";
      green = true;
      break;
  }

  return (
    <Link
      href="/coop"
      className="relative flex items-center gap-3 overflow-hidden rounded-[18px] border-[1.5px] border-[#ca8a04]/35 bg-surface p-3.5 shadow-[inset_0_0_0_5px_rgba(202,138,4,0.05),inset_0_0_0_10px_rgba(202,138,4,0.035)] transition-colors hover:border-[#ca8a04]/60"
    >
      <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#ca8a04]/10 blur-xl" />
      <span
        className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
        style={{ background: `conic-gradient(${ring} 0 ${pct}%, rgba(202,138,4,0.15) 0 100%)` }}
        aria-label={finished || undefined}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface">
          <TrophyIcon className={`h-6 w-6 ${green ? "text-emerald-600" : card?.state === "missed" ? "text-muted" : "text-[#ca8a04]"}`} />
        </span>
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate font-display text-[15px] font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted">{sub}</span>
      </span>
      {badge && (
        <span className="relative shrink-0 rounded-full bg-[#ca8a04] px-3 py-1 text-xs font-bold text-white">{badge}</span>
      )}
    </Link>
  );
}
