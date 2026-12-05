/**
 * Your plan's parts (v0.845): what a weekly plan is made of — a lifting
 * program, rotations (Core, Arms, Isometric), cardio, conditioning and
 * stretching — and where a part Kairos adds goes in the week. Pure;
 * parts-run.ts reads the plan and writes the entries. Goalie splits and
 * General stretching have their own rules (splits-plan.ts, stretch-plan.ts).
 *
 * Placement rules, and what's behind them:
 *  - A rest day stays a rest day.
 *  - Strength guidelines (ACSM, WHO) ask for each area about twice a week;
 *    Core comes twice, spread out, after that day's workout.
 *  - Arms once, on a day without pressing or pulling, so they're fresh.
 *  - Isometric once, away from leg days (its wall sits and split squat holds
 *    load the legs) and not the day before one.
 *  - Cardio twice, not on a leg day or the day before one: hard endurance
 *    work close to leg training blunts strength gains (the "interference"
 *    effect), and hockey already counts as cardio, so hockey days are skipped.
 *  - Conditioning once, with the same rules plus not the day before hockey.
 */

export type PartKind = "core" | "arms" | "iso" | "cardio" | "conditioning" | "splits" | "stretch";
/** Parts "+ Add a part" offers, in order. */
export const ADDABLE_PARTS: readonly PartKind[] = ["core", "arms", "iso", "cardio", "conditioning", "stretch", "splits"];
export const isPartKind = (v: unknown): v is PartKind => typeof v === "string" && (ADDABLE_PARTS as readonly string[]).includes(v);

export const PART_LABEL: Record<PartKind, string> = {
  core: "Core",
  arms: "Arms",
  iso: "Isometric",
  cardio: "Cardio",
  conditioning: "Conditioning",
  splits: "Goalie splits",
  stretch: "General stretching",
};

/** One line for "+ Add a part". */
export const PART_ABOUT: Record<PartKind, string> = {
  core: "Rotating core workouts, twice a week, with a monthly plank test.",
  arms: "Rotating arm workouts once a week.",
  iso: "Rotating holds once a week, with a monthly test.",
  cardio: "Row, run, ruck, bike or walk: any of them counts.",
  conditioning: "A HIIT or CrossFit-style workout once a week.",
  stretch: "Ten-minute routines for the whole body, a few days a week.",
  splits: "Middle and front splits, with the hip work around them.",
};

/** About how long a day of it takes, for the chips. */
export const PART_MINUTES: Record<PartKind, number> = { core: 15, arms: 20, iso: 15, cardio: 30, conditioning: 20, splits: 10, stretch: 10 };

export type PartDayInfo = {
  dow: number;
  rest: boolean;
  /** Muscle groups lifted that day. */
  groups: string[];
  /** Hockey on the calendar that weekday in the coming weeks. */
  sports: number;
  /** Anything planned that day besides a warm-up. */
  busy: boolean;
};

export type PartDayPlan = { dow: number; role: "on" | "off"; why: string };

const LEGS = new Set(["LEGS", "FULL_BODY"]);
const UPPER = new Set(["CHEST", "BACK", "SHOULDERS"]);
const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b));

/** Kairos's proposal for a part with "on" / "off" days. */
export function proposePart(
  kind: Exclude<PartKind, "splits" | "stretch">,
  days: readonly PartDayInfo[],
  /** Build my plan (v0.846): how many days, and days already full for the
   *  time a person has (used only when nothing else fits). */
  opts: { want?: number; full?: (dow: number) => boolean } = {},
): PartDayPlan[] {
  const info = (dow: number): PartDayInfo => days.find((d) => d.dow === dow) ?? { dow, rest: false, groups: [], sports: 0, busy: false };
  const legs = (d: number) => info(d).groups.some((g) => LEGS.has(g) || g === "DEADLIFT");
  const upper = (d: number) => info(d).groups.some((g) => UPPER.has(g));
  const legsNext = (d: number) => legs((d + 1) % 7);
  const sport = (d: number) => info(d).sports > 0;
  const sportNext = (d: number) => sport((d + 1) % 7);

  const want = opts.want ?? (kind === "core" || kind === "cardio" ? 2 : 1);
  // Days it can't go, with the reason shown.
  const blocked = (d: number): string | null => {
    if (info(d).rest) return "Stays your rest day";
    if (kind === "iso" && (legs(d) || legsNext(d))) return legs(d) ? "Leg day: holds kept away" : "Legs tomorrow";
    if (kind === "cardio" && sport(d)) return "Hockey is your cardio";
    if ((kind === "cardio" || kind === "conditioning") && (legs(d) || legsNext(d))) return legs(d) ? "Leg day" : "Legs tomorrow";
    if (kind === "conditioning" && (sport(d) || sportNext(d))) return sport(d) ? "Hockey today" : "Hockey tomorrow";
    return null;
  };
  // Lower is better.
  const score = (d: number) => {
    let s = 0;
    if (kind === "core" || kind === "iso") s += info(d).busy ? 0 : 1;
    if (kind === "arms") s += (upper(d) ? 2 : 0) + (info(d).busy ? 0 : 1);
    if (kind === "cardio" || kind === "conditioning") s += info(d).busy ? 1 : 0;
    if (opts.full?.(d)) s += 5;
    return s;
  };
  const candidates = [0, 1, 2, 3, 4, 5, 6].filter((d) => !blocked(d)).sort((a, b) => score(a) - score(b) || a - b);
  const picks: number[] = [];
  for (const minGap of [2, 1]) {
    for (const d of candidates) {
      if (picks.length >= want) break;
      if (!picks.includes(d) && picks.every((p) => gap(p, d) >= minGap)) picks.push(d);
    }
  }
  // Asked for more days than the rules leave (Build my plan's counts): the
  // remaining training days, the day before legs ahead of a leg day.
  const squeezed: number[] = [];
  if (opts.want != null && picks.length < want) {
    const soft = [0, 1, 2, 3, 4, 5, 6]
      .filter((d) => !info(d).rest && !picks.includes(d))
      .sort((a, b) => Number(legs(a)) - Number(legs(b)) || score(a) - score(b) || a - b);
    for (const d of soft) {
      if (picks.length >= want) break;
      picks.push(d);
      squeezed.push(d);
    }
  }
  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    if (squeezed.includes(dow)) return { dow, role: "on" as const, why: `${blocked(dow) ?? "Busy day"}, but no better day: keep it easy` };
    const no = blocked(dow);
    if (no) return { dow, role: "off" as const, why: no };
    if (!picks.includes(dow)) return { dow, role: "off" as const, why: "" };
    const busy = info(dow).busy;
    const why =
      kind === "arms"
        ? upper(dow)
          ? "After your workout"
          : "No pressing or pulling that day"
        : kind === "cardio" || kind === "conditioning"
          ? busy
            ? "No legs today or tomorrow"
            : "A free day, no legs tomorrow"
          : kind === "iso"
            ? "Away from leg days"
            : busy
              ? "After your workout"
              : "On its own, about 15 minutes";
    return { dow, role: "on" as const, why };
  });
}

export function cleanOnOff(raw: unknown): ("on" | "off")[] {
  const list = Array.isArray(raw) ? raw : [];
  return [0, 1, 2, 3, 4, 5, 6].map((i) => (list[i] === "on" ? "on" : "off"));
}

/** "Mon, Wed, Fri" from weekdays. */
export function dayList(days: readonly number[]): string {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Monday first, Sunday last.
  return [...new Set(days)]
    .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
    .map((d) => names[d])
    .join(", ");
}
