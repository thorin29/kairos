/**
 * The groups the Workout days grid colors a day by (v0.889): the main lift
 * groups, and nothing else. Lower back counts as Back (owner). A movement
 * with no group — a weighted hold, a slam, a club swing — isn't a lifting
 * group: it's left off the grid and charted under Other training.
 */
export const DAY_GROUPS = ["ARMS", "BACK", "CHEST", "CORE", "DEADLIFT", "FULL_BODY", "LEGS", "SHOULDERS"] as const;
export type DayGroup = (typeof DAY_GROUPS)[number];

export function dayGroupOf(group: string | null | undefined): DayGroup | null {
  if (!group) return null;
  if (group === "LOWER_BACK") return "BACK";
  return (DAY_GROUPS as readonly string[]).includes(group) ? (group as DayGroup) : null;
}

/** The progress block a movement sits in: its day group, else Other training. */
export const OTHER_BLOCK = "__other";
export const OTHER_LABEL = "Other training";
export const blockOf = (group: string | null | undefined): string => dayGroupOf(group) ?? OTHER_BLOCK;
