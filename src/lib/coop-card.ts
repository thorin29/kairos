// Dependency-free: the one rule for what the family-goal card on home shows,
// shared by the web banner/tile and the device payload (/api/v1/coop).
/**
 * One state at a time (v0.830), most pressing first:
 *
 *   tie      a month's top is a tie; a parent picks
 *   planned  an earned reward with a day set; We did it
 *   earned   an earned reward with no day yet; Plan it
 *   missed   the month that just ended was missed (first three days only)
 *   voting   ideas are in and voting is open
 *   working  this month's winner, while the kids finish their month
 *   done     this month's reward is done
 *   null     nothing to show (no ideas yet)
 */
export type CoopCardState = "tie" | "planned" | "earned" | "missed" | "voting" | "working" | "done";

type Goal = { id: string; status: string; plannedFor: string | null };

export function coopCard<G extends Goal>(data: {
  tie: { candidates: G[] } | null;
  todo: G[];
  justMissed: G | null;
  votingOpen: boolean;
  proposals: unknown[];
  winner: G | null;
}): { state: CoopCardState; goal: G | null } | null {
  if (data.tie) return { state: "tie", goal: null };
  const todo = data.todo[0];
  if (todo) return { state: todo.plannedFor ? "planned" : "earned", goal: todo };
  if (data.justMissed) return { state: "missed", goal: data.justMissed };
  if (data.votingOpen && data.proposals.length > 0) return { state: "voting", goal: null };
  if (data.winner?.status === "SELECTED") return { state: "working", goal: data.winner };
  if (data.winner?.status === "GRANTED") return { state: "done", goal: data.winner };
  return null;
}

/** The one-line family-goal summary on Summary and Characters. */
export function coopLine(data: Parameters<typeof coopCard<Goal & { title: string; plannedLabel: string | null }>>[0] & {
  closeLabel: string;
}): string {
  const c = coopCard(data);
  switch (c?.state) {
    case "tie":
      return "Tie: a parent picks the winner";
    case "earned":
      return `Earned: ${c.goal!.title}`;
    case "planned":
      return `Planned: ${c.goal!.title} · ${c.goal!.plannedLabel}`;
    case "missed":
      return `Missed: ${c.goal!.title}`;
    case "voting":
      return `Voting ends ${data.closeLabel}`;
    case "working":
      return `Working toward: ${c.goal!.title}`;
    case "done":
      return `Done: ${c.goal!.title}`;
    default:
      return "Propose and vote on a family reward";
  }
}
