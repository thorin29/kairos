/**
 * Pyramid holds (v0.888): the McGill Big 3 way. Every rep is a hold of a few
 * seconds (10), and the reps come down in rungs (6-4-2), done in rounds: each
 * movement at the first rung, then each at the second, then the third. Pure:
 * the scheme's targets, how it moves up, and the guided timer's steps.
 *
 * Moving up keeps the holds at 10 seconds and adds a rep to every rung
 * (6-4-2, 7-5-3, 8-6-4 … up to 10-8-6), McGill's way.
 */

/** The top a pyramid steps up to: its first rung. */
export const PYRAMID_TOP = 10;

/** How a movement's holds are split. "each": every rep on the left and the
 *  right (side plank, bird dog). "legs": the curl-up, the bent knee switched
 *  halfway. null: straight holds. */
export type PyramidSide = "each" | "legs" | null;

export function pyramidSide(name: string): PyramidSide {
  if (/curl[- ]?up/i.test(name)) return "legs";
  if (/side plank|side bridge|bird ?dog/i.test(name)) return "each";
  return null;
}

/** What the side means on a target ("each side", "switch legs halfway"). */
export function pyramidSideText(side: PyramidSide): string {
  return side === "each"
    ? "each side"
    : side === "legs"
      ? "switch legs halfway"
      : "";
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

export type PyramidMove = { name: string; rungs: number[]; side: PyramidSide };

export type PyramidStep =
  | {
      kind: "hold";
      move: number;
      round: number;
      /** This hold's rep, from 1, and the rung's reps. */
      rep: number;
      of: number;
      /** "Left"/"Right" for a side at a time; "Left knee"/"Right knee" bent for a curl-up. */
      side: string | null;
      seconds: number;
    }
  | { kind: "rest"; seconds: number; between: "holds" | "moves" | "rounds" };

/**
 * The timer's steps, round by round: each movement's holds at that round's
 * rung, a short reset between holds and movements, a longer rest between
 * rounds. A side at a time alternates left and right each rep.
 */
export function pyramidSteps(
  moves: PyramidMove[],
  opts: {
    hold: number;
    reset: number;
    roundRest: number;
    rightFirst?: boolean;
  },
): PyramidStep[] {
  const rounds = Math.max(0, ...moves.map((m) => m.rungs.length));
  const [a, b] = opts.rightFirst ? ["Right", "Left"] : ["Left", "Right"];
  const out: PyramidStep[] = [];
  for (let round = 0; round < rounds; round++) {
    let firstInRound = true;
    moves.forEach((m, move) => {
      const of = m.rungs[round] ?? 0;
      if (of <= 0) return;
      if (!firstInRound)
        out.push({ kind: "rest", seconds: opts.reset, between: "moves" });
      firstInRound = false;
      const holds: { rep: number; side: string | null }[] = [];
      for (let rep = 1; rep <= of; rep++) {
        if (m.side === "each") holds.push({ rep, side: a }, { rep, side: b });
        else if (m.side === "legs")
          holds.push({ rep, side: `${rep <= Math.ceil(of / 2) ? a : b} knee bent` });
        else holds.push({ rep, side: null });
      }
      holds.forEach((h, i) => {
        if (i > 0)
          out.push({ kind: "rest", seconds: opts.reset, between: "holds" });
        out.push({
          kind: "hold",
          move,
          round,
          rep: h.rep,
          of,
          side: h.side,
          seconds: opts.hold,
        });
      });
    });
    if (round < rounds - 1 && !firstInRound)
      out.push({ kind: "rest", seconds: opts.roundRest, between: "rounds" });
  }
  return out;
}

/**
 * Reps done for each movement and round from the holds finished: a rep a
 * side at a time counts once both sides are held. A round not reached stays
 * null, so a stopped workout leaves its later sets open.
 */
export function pyramidDone(
  moves: PyramidMove[],
  steps: PyramidStep[],
  finished: number,
): (number | null)[][] {
  const out = moves.map((m) => m.rungs.map(() => null as number | null));
  const holds = new Map<string, number>();
  steps.slice(0, finished).forEach((s) => {
    if (s.kind !== "hold") return;
    const k = `${s.move}:${s.round}`;
    holds.set(k, (holds.get(k) ?? 0) + 1);
  });
  for (const [k, n] of holds) {
    const [move, round] = k.split(":").map(Number);
    out[move][round] = moves[move].side === "each" ? Math.floor(n / 2) : n;
  }
  return out;
}

/** Seconds the whole pyramid takes. */
export const pyramidSeconds = (steps: PyramidStep[]) =>
  steps.reduce((t, s) => t + s.seconds, 0);
