import { adjustFactor, parseAdjust } from "@/lib/workouts/adjust";
/**
 * Suggestions: simple rules that say why, shown as one quiet card and never
 * applied on their own (v0.612). Pure, shared by the web, the phone API and the
 * tests.
 *
 *   day:      a sore spot today loads · a game today or tomorrow with leg work
 *   movement: a sore spot this movement works
 *   sets:     a big jump over the recent top (flagged on the set, not blocked)
 *
 * 0.884.0: down to the cards that were used. Welcome back, tournament, plan
 * too big, balance, lighter day, a lighter bell, the next weight and the
 * stalled lift went (in 90 days: six dismissals, nothing acted on).
 */
import type { MuscleGroup } from "@/lib/workouts/catalog";
import { HURT_LABEL, type HurtArea } from "@/lib/workouts/catalog";
import { PLATEAU } from "@/lib/workouts/plateau";

export const RULES = {
  /** How long a hurt area keeps being asked about. */
  hurtDays: 7,
  /** A set more than this much over the recent top is flagged. */
  bigJump: 0.1,
  /** Days back that count as "recent" for the big-jump check. */
  recentDays: 14,
} as const;

/** Day-card inputs worked out from the calendar and logs (v0.676). */
export type SportInput = {
  today: { kind: string; label: string } | null;
  tomorrow: { kind: string; label: string } | null;
  /** A later day this week to trade today's plan with (v0.677). */
  swapWith?: { dow: number; day: string } | null;
};

const listOf = (xs: string[]) => {
  const m = xs.map((x) => x.toLowerCase());
  return m.length <= 2 ? m.join(" and ") : `${m.slice(0, 2).join(", ")} and ${m.length - 2} more`;
};

export type SuggestionAction = { answer: string; label: string };
export type Suggestion = {
  /** Which rule; answering it hides it for the day. */
  key: string;
  title: string;
  why: string;
  actions: SuggestionAction[];
  /** "Use 190": the weight it suggests for the top set. */
  weight?: number;
};

/** Which muscle groups an area that hurts is likely to be bothered by. */
export const HURT_GROUPS: Record<HurtArea, MuscleGroup[]> = {
  NECK: ["SHOULDERS", "BACK"],
  SHOULDER: ["CHEST", "SHOULDERS"],
  ELBOW: ["ARMS", "CHEST"],
  WRIST: ["ARMS", "CHEST", "SHOULDERS"],
  UPPER_BACK: ["BACK", "SHOULDERS"],
  LOWER_BACK: ["DEADLIFT", "LEGS", "BACK", "CORE"],
  HIP: ["LEGS", "DEADLIFT"],
  KNEE: ["LEGS"],
  ANKLE: ["LEGS"],
  OTHER: [],
};

const days = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** "Tuesday" within the week, else "Oct 21". */
export function whenLabel(dateISO: string, today: string): string {
  const d = new Date(`${dateISO}T00:00:00Z`);
  if (days(dateISO, today) < 7) return WEEKDAY[d.getUTCDay()];
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export type FeedbackIn = {
  date: string;
  effort: string | null;
  hurt: string | null;
  /** What the answer was about: a muscle group, CARDIO, HIIT or SPORT. */
  group?: string | null;
};

/** The latest area that hurt within RULES.hurtDays, if any. */
export function recentHurt(feedback: readonly FeedbackIn[], today: string): { area: HurtArea; date: string } | null {
  let best: { area: HurtArea; date: string } | null = null;
  for (const f of feedback) {
    if (!f.hurt || !(f.hurt in HURT_LABEL)) continue;
    const ago = days(f.date, today);
    if (ago < 0 || ago > RULES.hurtDays) continue;
    if (!best || f.date > best.date) best = { area: f.hurt as HurtArea, date: f.date };
  }
  return best;
}

/**
 * The day page's card, at most one: a sore spot today loads, then a game
 * today or tomorrow with leg work. None once today is already a lighter day,
 * inside a program's light week, or once answered.
 */
export function daySuggestion(input: {
  today: string;
  /** Today is already lighter (answered). */
  light: boolean;
  /** A program's light or test week: the program already decided. */
  programIntent: "LIGHT" | "TEST" | null;
  answered: ReadonlySet<string>;
  /** A sore spot today's plan loads (v0.675): the area and those moves. */
  sore?: { area: string; label: string; moves: string[] } | null;
  /** v0.676: games around today, today's leg lifts, any lifting today. */
  sport?: SportInput | null;
  legMoves?: string[];
  /** v0.876: today's leg lifts that are a program's own (5/3/1's squat, a
   *  ladder, a Max test lift). The game card then only swaps the day or
   *  lightens the extras, so the program's structure holds. */
  programLegMoves?: string[];
}): Suggestion | null {
  const { answered } = input;
  if (input.light || input.programIntent === "LIGHT") return null;
  // A program's test week (5/3/1's TM test, v0.880.1): heavy, so a game today
  // or tomorrow still offers to move the day. Only that: the week is the
  // program's to shape, so nothing lightens it and no other card shows.
  if (input.programIntent === "TEST") {
    const g = input.sport?.today?.kind === "GAME" ? "today" : input.sport?.tomorrow?.kind === "GAME" ? "tomorrow" : null;
    const to = input.sport?.swapWith;
    if (!g || !to || (input.legMoves ?? []).length === 0 || answered.has("game")) return null;
    return {
      key: "game",
      title: `Game ${g}`,
      why: `Today is a test day with ${listOf(input.legMoves!)}.`,
      actions: [
        { answer: `swap:${to.dow}`, label: `Swap with ${to.day}` },
        { answer: "dismiss", label: "Keep as planned" },
      ],
    };
  }

  // A sore spot (v0.675; was "hurt lately" from the last week's answers —
  // answering "Something hurt?" now marks the spot): work around it.
  if (input.sore && input.sore.moves.length > 0 && !answered.has("sore")) {
    const m = input.sore.moves.map((x) => x.toLowerCase());
    const list = m.length <= 2 ? m.join(" and ") : `${m.slice(0, 2).join(", ")} and ${m.length - 2} more`;
    return {
      key: "sore",
      title: `Your ${input.sore.label.toLowerCase()} is marked sore`,
      why: `Today has ${list}.`,
      actions: [
        { answer: `around:${input.sore.area}`, label: "Work around it" },
        { answer: "dismiss", label: "Not today" },
      ],
    };
  }

  const sport = input.sport;
  const game = sport?.today?.kind === "GAME" ? "today" : sport?.tomorrow?.kind === "GAME" ? "tomorrow" : null;
  if (game && (input.legMoves ?? []).length > 0 && !answered.has("game")) {
    const swap = sport?.swapWith ? [{ answer: `swap:${sport.swapWith.dow}`, label: `Swap with ${sport.swapWith.day}` }] : [];
    const keep = { answer: "dismiss", label: "Keep as planned" };
    const program = input.programLegMoves ?? [];
    if (program.length > 0) {
      // A program's own leg lift today (v0.876): moving the whole day keeps
      // it whole; Lighter extras leaves it as written. No Swap legs.
      const extras = input.legMoves!.filter((n) => !program.includes(n));
      return {
        key: "game",
        title: `Game ${game}`,
        why: `Today has ${listOf(input.legMoves!)}.`,
        actions: [...swap, ...(extras.length > 0 ? [{ answer: "legs:light", label: "Lighter extras" }] : []), keep],
      };
    }
    return {
      key: "game",
      title: `Game ${game}`,
      why: `Today has ${listOf(input.legMoves!)}.`,
      actions: [{ answer: "legs:light", label: "Lighter legs" }, { answer: "legs:swap", label: "Swap legs" }, ...swap, keep],
    };
  }

  return null;
}

/** One movement's card: a sore spot this movement works. */
export function movementSuggestion(input: {
  name: string;
  muscleGroup: MuscleGroup | null;
  answered: ReadonlySet<string>;
  /** Sore spots (v0.675; was the last week's "Something hurt?" answers). */
  sore?: readonly { area: string; since: string }[];
}): Suggestion | null {
  const { answered } = input;

  const hurt = (input.sore ?? []).find(
    (s) => s.area in HURT_GROUPS && !!input.muscleGroup && HURT_GROUPS[s.area as HurtArea].includes(input.muscleGroup),
  );
  if (hurt && !answered.has("hurt-swap")) {
    return {
      key: "hurt-swap",
      title: `Your ${HURT_LABEL[hurt.area as HurtArea].toLowerCase()} is marked sore. Swap ${input.name} today?`,
      why: "Something easier on it still counts for today.",
      actions: [
        { answer: "swap", label: "Swap" },
        { answer: "dismiss", label: "It's fine" },
      ],
    };
  }

  return null;
}

/** A set this far over the recent top gets a note; null when it isn't. */
export function bigJump(weight: number | null, recentTop: number | null): number | null {
  if (weight == null || recentTop == null || recentTop <= 0) return null;
  const over = (weight - recentTop) / recentTop;
  return over > RULES.bigJump ? Math.round(over * 100) : null;
}

/** Answers that make today lighter, and how much. */
export function lightFactor(answer: string | null | undefined): number | null {
  // A plateau's light week (v0.752).
  if (answer === "deload") return PLATEAU.light;
  // Low energy and Sick (v0.658) lighten the weights too.
  return adjustFactor(parseAdjust(answer));
}
