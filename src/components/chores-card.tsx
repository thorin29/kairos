"use client";

import { ChoresIcon, HandIcon } from "@/components/icons";
import { HomeTile, TileTitle } from "@/components/home-tile";
import { ChoreBadges, type ChoreBadge } from "@/lib/chore-icons";
import type { Row } from "@/components/task-row";

export const CHORE_COLOR = "#ea580c";

/**
 * Chores' home tile (v0.799), the same as the app's. It opens Chores' own
 * page (v0.800); only personally assigned chores block "All caught up" — an
 * up-for-grabs one left undone doesn't, and shows in an amber box (v0.841);
 * finishing any chore, one grabbed included, earns the green (v0.904.5).
 */
export function ChoresTile({
  overdue,
  today,
  openTitles,
  badges = [],
  href,
  turnTitles = [],
  doneToday = 0,
}: {
  overdue: Row[];
  today: Row[];
  /** Up-for-grabs chores' titles, for the line under the summary. */
  openTitles: string[];
  badges?: ChoreBadge[];
  href: string;
  /** Shared chores this person did longest ago (v0.842): "Your turn", red. */
  turnTitles?: string[];
  /** Chores this person finished today (v0.904.5), up-for-grabs included. */
  doneToday?: number;
}) {
  const pendingOverdue = overdue.filter((r) => r.status !== "COMPLETE");
  const pendingToday = today.filter((r) => r.status !== "COMPLETE");
  // Green once there's nothing left, and either something was theirs today or
  // they finished a chore anyway (v0.904.5: an up-for-grabs one on a free day).
  const completeForToday =
    pendingOverdue.length === 0 && pendingToday.length === 0 && (today.length > 0 || overdue.length > 0 || doneToday > 0);
  const summary =
    pendingOverdue.length || pendingToday.length
      ? [pendingOverdue.length ? `${pendingOverdue.length} overdue` : null, pendingToday.length ? `${pendingToday.length} today` : null]
          .filter(Boolean)
          .join(" · ")
      : "All caught up";
  return (
    <HomeTile
      icon={<ChoresIcon className="h-[18px] w-[18px]" />}
      color={CHORE_COLOR}
      label="Chores"
      state={completeForToday ? "done" : pendingOverdue.length ? "overdue" : "normal"}
      badge={pendingOverdue.length ? String(pendingOverdue.length) : null}
      href={href}
    >
      <span className="flex items-center gap-2">
        <TileTitle>{completeForToday ? "All caught up" : summary}</TileTitle>
        <ChoreBadges badges={badges} />
      </span>
      {/* Your turn (v0.842): red, the same as the Chores page's card. */}
      {turnTitles.length > 0 && (
        <span className="mt-1 flex min-w-0 flex-col rounded-r-[10px] border-l-[3px] border-[#dc2626] bg-red-500/[0.06] px-2.5 py-1.5">
          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
            <span aria-hidden className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#dc2626] text-[9px] font-extrabold text-white">
              !
            </span>
            Your turn
          </span>
          <span className="truncate text-[15px] font-semibold">
            {turnTitles[0]}
            {turnTitles.length > 1 && <span className="font-medium text-muted"> +{turnTitles.length - 1} more</span>}
          </span>
        </span>
      )}
      {/* Up for grabs (v0.841): an amber bar ties the label to the chore. */}
      {openTitles.length > 0 && (
        <span className="mt-1 flex min-w-0 flex-col rounded-r-[10px] border-l-[3px] border-[#f59e0b] bg-amber-400/10 px-2.5 py-1.5">
          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <HandIcon className="h-3.5 w-3.5" />
            Up for grabs
          </span>
          <span className="truncate text-[15px] font-semibold">
            {openTitles[0]}
            {openTitles.length > 1 && <span className="font-medium text-muted"> +{openTitles.length - 1} more</span>}
          </span>
        </span>
      )}
    </HomeTile>
  );
}
