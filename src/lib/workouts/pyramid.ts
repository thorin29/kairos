/**
 * Pyramid holds (v0.888): the McGill Big 3 way. Every rep is a hold of a few
 * seconds (10), and the reps come down in rungs (6-4-2), one movement at a
 * time (v0.890: rounds before). Pure:
 * the scheme's targets, how it moves up, and the guided timer's steps.
 *
 * Moving up keeps the holds at 10 seconds and adds a rep to every rung
 * (6-4-2, 7-5-3, 8-6-4 … up to 10-8-6), McGill's way.
 */

/** The top a pyramid steps up to: its first rung. */
export const PYRAMID_TOP = 10;

/** How a movement's holds go (owner, v0.890). "alternate": one hold at a
 *  time, switching every hold (the curl-up's bent knee). "each": every rep on
 *  both sides, switching every hold (bird dog). "block": every hold of the
 *  set on one side, then the same on the other (side plank). null: straight. */
export type PyramidSide = "alternate" | "each" | "block" | null;

export function pyramidSide(name: string): PyramidSide {
  if (/curl[- ]?up/i.test(name)) return "alternate";
  if (/side plank|side bridge/i.test(name)) return "block";
  if (/bird ?dog/i.test(name)) return "each";
  return null;
}

/** What the side means on a target ("each side", "switch legs each rep"). */
export function pyramidSideText(side: PyramidSide): string {
  return side === "alternate" ? "switch legs each rep" : side === "each" || side === "block" ? "each side" : "";
}

/**
 * Today's rungs: last time's, when every rung was done (it can be past the
 * scheme's after stepping up), else the scheme's; one more on every rung when
 * last time was all done and felt Easy, until the first rung is at the top.
 */
export function pyramidRungs(
  rungs: number[],
  lastReps: (number | null)[],
  lastEasy: boolean,
): number[] {
  const last = lastReps.slice(0, rungs.length).map((r) => r ?? 0);
  const allDone =
    last.length === rungs.length && last.every((r, i) => r >= rungs[i]);
  const base =
    allDone && last.every((r, i) => i === 0 || r <= last[i - 1]) ? last : rungs;
  if (allDone && lastEasy && base[0] < PYRAMID_TOP)
    return base.map((r) => r + 1);
  return [...base];
}

/** A movement and today's rungs; a rung of 0 is a set already done, which
 *  the timer skips (it starts at the first open set). */
export type PyramidMove = { name: string; rungs: number[]; side: PyramidSide };

export type PyramidStep =
  | {
      kind: "hold";
      move: number;
      /** The set (rung), from 0. */
      round: number;
      /** This hold's rep, from 1, and the set's reps. */
      rep: number;
      of: number;
      /** "Left"/"Right", or "Left knee"/"Right knee" (bent) for a curl-up. */
      side: string | null;
      seconds: number;
    }
  | { kind: "rest"; seconds: number; between: "holds" | "sides" | "sets" };

/**
 * The timer's steps, one movement at a time (owner, v0.890): each of its
 * open sets in turn, a short reset between holds, a longer rest between sets
 * and before the next movement.
 */
export function pyramidSteps(
  moves: PyramidMove[],
  opts: { hold: number; reset: number; roundRest: number; rightFirst?: boolean },
): PyramidStep[] {
  const [a, b] = opts.rightFirst ? ["Right", "Left"] : ["Left", "Right"];
  const out: PyramidStep[] = [];
  moves.forEach((m, move) => {
    m.rungs.forEach((of, round) => {
      if (of <= 0) return;
      if (out.length > 0) out.push({ kind: "rest", seconds: opts.roundRest, between: "sets" });
      const holds: { rep: number; side: string | null }[] = [];
      if (m.side === "alternate") for (let rep = 1; rep <= of; rep++) holds.push({ rep, side: `${rep % 2 === 1 ? a : b} knee` });
      else if (m.side === "each") for (let rep = 1; rep <= of; rep++) holds.push({ rep, side: a }, { rep, side: b });
      else if (m.side === "block") {
        for (let rep = 1; rep <= of; rep++) holds.push({ rep, side: a });
        for (let rep = 1; rep <= of; rep++) holds.push({ rep, side: b });
      } else for (let rep = 1; rep <= of; rep++) holds.push({ rep, side: null });
      holds.forEach((h, i) => {
        if (i > 0) {
          const switching = m.side === "block" && i === of;
          out.push({ kind: "rest", seconds: opts.reset, between: switching ? "sides" : "holds" });
        }
        out.push({ kind: "hold", move, round, rep: h.rep, of, side: h.side, seconds: opts.hold });
      });
    });
  });
  return out;
}

/**
 * Reps done for each movement and set from the holds finished: a rep on both
 * sides ("each", "block") counts once both are held. A set not reached stays
 * null, so a stopped workout leaves it open, and done sets aren't touched.
 */
export function pyramidDone(moves: PyramidMove[], steps: PyramidStep[], finished: number): (number | null)[][] {
  const out = moves.map((m) => m.rungs.map(() => null as number | null));
  // Holds per set, and per side for a both-sides movement: a rep counts once
  // it's held on both (the fewer of the two).
  const holds = new Map<string, { n: number; sides: Map<string, number> }>();
  steps.slice(0, finished).forEach((s) => {
    if (s.kind !== "hold") return;
    const k = `${s.move}:${s.round}`;
    const cur = holds.get(k) ?? { n: 0, sides: new Map<string, number>() };
    cur.n++;
    cur.sides.set(s.side ?? "", (cur.sides.get(s.side ?? "") ?? 0) + 1);
    holds.set(k, cur);
  });
  for (const [k, h] of holds) {
    const [move, round] = k.split(":").map(Number);
    const side = moves[move].side;
    out[move][round] = side === "each" || side === "block" ? (h.sides.size < 2 ? 0 : Math.min(...h.sides.values())) : h.n;
  }
  return out;
}

/** Seconds the whole pyramid takes. */
export const pyramidSeconds = (steps: PyramidStep[]) =>
  steps.reduce((t, s) => t + s.seconds, 0);
