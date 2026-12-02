// Dependency-free, so it can be tested on its own. The DB side lives in
// queries/coop.ts (which applies what this decides) and coop-core.ts.
/**
 * The family goal's life, month by month (v0.830):
 *
 *   PROPOSED  an idea, collecting votes while voting is open
 *   SELECTED  the month's winner: most votes when voting closed, or a parent's
 *             pick when the top was a tie
 *   EARNED    the month ended with every child finished: still to do
 *   MISSED    the month ended short
 *   GRANTED   done ("We did it"), with doneAt
 *
 * Voting closes on a set day of the month (a setting, default the 20th). After
 * that the winner is picked on its own; nobody has to remember to press
 * anything. When a month ends its winner is marked Earned or Missed. Before
 * this, a winner existed only if a parent pressed Select, and unpicked ideas
 * vanished at month end, which is how a month's winner got lost.
 */

export type LifeStatus = "PROPOSED" | "SELECTED" | "EARNED" | "MISSED" | "GRANTED";

export type LifeRow = {
  id: string;
  seasonKey: string;
  status: LifeStatus;
  votes: number;
  /** Ordering only: ISO string or epoch ms. */
  createdAt: string | number;
};

export const DECIDED: ReadonlySet<LifeStatus> = new Set(["SELECTED", "EARNED", "MISSED", "GRANTED"]);

/** The day voting closes in a window: day N of it, never past its last day. */
export function voteCloseISO(
  window: { startISO: string; endISO: string },
  closeDay: number,
): string {
  const d = new Date(`${window.startISO}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + Math.max(1, Math.round(closeDay)) - 1);
  const iso = d.toISOString().slice(0, 10);
  return iso > window.endISO ? window.endISO : iso;
}

/** Voting is open through the close day itself. */
export function votingOpen(todayISO: string, closeISO: string): boolean {
  return todayISO <= closeISO;
}

/**
 * The winner among one month's ideas: the most votes, if that is one idea.
 * A tie at the top (including nobody voting among two or more) names the
 * tied ideas for a parent to choose from. A lone idea wins even with no votes.
 */
export function pickWinner(rows: LifeRow[]): { winnerId: string | null; tie: string[] } {
  if (rows.length === 0) return { winnerId: null, tie: [] };
  if (rows.length === 1) return { winnerId: rows[0].id, tie: [] };
  const top = Math.max(...rows.map((r) => r.votes));
  const leaders = rows
    .filter((r) => r.votes === top)
    .sort((a, b) => order(a.createdAt) - order(b.createdAt));
  if (leaders.length === 1) return { winnerId: leaders[0].id, tie: [] };
  return { winnerId: null, tie: leaders.map((r) => r.id) };
}

function order(v: string | number): number {
  return typeof v === "number" ? v : Date.parse(v);
}

export type Resolution = {
  /** Status changes to write. Only ever moves a row forward. */
  updates: { id: string; from: LifeStatus; to: LifeStatus }[];
  /** Months whose top is a tie, oldest first, each with the tied idea ids. */
  ties: { seasonKey: string; ids: string[] }[];
};

/**
 * What should change, given every idea, today, and how to judge a month.
 * Idempotent: run it again on the result and it asks for nothing.
 *
 *   - The current month, voting open: nothing.
 *   - The current month, voting closed, no winner yet: the winner (or a tie).
 *   - An earlier month with no winner: the winner from its votes, judged at
 *     once (Earned or Missed), or a tie for parents.
 *   - An earlier month whose winner is still SELECTED: Earned or Missed.
 */
export function resolveCoop(input: {
  rows: LifeRow[];
  currentKey: string;
  todayISO: string;
  closeISOFor: (seasonKey: string) => string;
  gateMet: (seasonKey: string) => boolean;
}): Resolution {
  const bySeason = new Map<string, LifeRow[]>();
  for (const r of input.rows) {
    const list = bySeason.get(r.seasonKey) ?? [];
    list.push(r);
    bySeason.set(r.seasonKey, list);
  }
  const updates: Resolution["updates"] = [];
  const ties: Resolution["ties"] = [];
  const judged = (key: string): LifeStatus => (input.gateMet(key) ? "EARNED" : "MISSED");

  for (const key of [...bySeason.keys()].sort()) {
    if (key > input.currentKey) continue;
    const rows = bySeason.get(key)!;
    const past = key < input.currentKey;
    const decided = rows.filter((r) => DECIDED.has(r.status));
    if (decided.length > 0) {
      if (past) {
        for (const r of decided) {
          if (r.status === "SELECTED") updates.push({ id: r.id, from: r.status, to: judged(key) });
        }
      }
      continue;
    }
    if (!past && votingOpen(input.todayISO, input.closeISOFor(key))) continue;
    const { winnerId, tie } = pickWinner(rows);
    if (winnerId) {
      updates.push({ id: winnerId, from: "PROPOSED", to: past ? judged(key) : "SELECTED" });
    } else if (tie.length > 0) {
      ties.push({ seasonKey: key, ids: tie });
    }
  }
  return { updates, ties };
}

/** The idea with the second-most votes in a month, for the history line. */
export function runnerUp<T extends { id: string; votes: number }>(rows: T[], winnerId: string): T | null {
  const rest = rows.filter((r) => r.id !== winnerId && r.votes > 0).sort((a, b) => b.votes - a.votes);
  return rest[0] ?? null;
}
