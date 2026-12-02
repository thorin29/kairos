// Dependency-free so it can be tested on its own and shared by the web
// banner (family-goal-banner.tsx) and the device payload (/api/v1/coop).
/**
 * What the home page should ask of whoever is looking — the one rule for the
 * web banner and the app's home card.
 *
 *   "vote" — voting is open and this person hasn't voted (parents too: since
 *            v0.830 the most votes wins, so a parent's vote counts like
 *            anyone's). On the shared screen, until every child has voted.
 *   "pick" — a parent or admin, when a month's top is a tie.
 *   null   — nothing to ask.
 *
 * `viewer` is null on the shared screen. `isParent` covers both a parent
 * account and an admin.
 */
export type CoopHomeNudge = "vote" | "pick" | null;

export function coopHomeNudge(
  data: {
    votingOpen: boolean;
    tie: unknown;
    proposals: { voterIds: string[] }[];
    children: { id: string }[];
  },
  viewer: { id: string; isParent: boolean } | null,
): CoopHomeNudge {
  if (data.tie) return viewer?.isParent ? "pick" : null;
  if (!data.votingOpen || data.proposals.length === 0) return null;
  const voted = (id: string) => data.proposals.some((p) => p.voterIds.includes(id));
  if (viewer) return voted(viewer.id) ? null : "vote";
  const allChildrenVoted = data.children.length > 0 && data.children.every((c) => voted(c.id));
  return allChildrenVoted ? null : "vote";
}
