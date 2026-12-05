/**
 * A person's own best on a named HIIT / CrossFit workout (v0.849): their best
 * Rx result, or their best Scaled one when they've never done it Rx. Lower is
 * better for a timed workout. Pure.
 */
export function personalBest<S extends { userId: string; version: string | null }>(
  sessions: readonly S[],
  userId: string,
  value: (s: S) => number | null,
  timed: boolean,
): S | undefined {
  const pick = (list: readonly S[]) => {
    let best: S | undefined;
    for (const s of list) {
      const v = value(s);
      if (v == null || v <= 0) continue;
      const b = best ? value(best) : null;
      if (b == null || (timed ? v < b : v > b)) best = s;
    }
    return best;
  };
  const mine = sessions.filter((s) => s.userId === userId);
  return pick(mine.filter((s) => s.version !== "SCALED")) ?? pick(mine);
}
