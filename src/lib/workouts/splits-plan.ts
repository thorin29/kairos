/**
 * Where Goalie splits goes in a week (v0.843). Pure; splits-run.ts reads the
 * plan and writes the entries.
 *
 * Research behind the rules (claude/stretching-plan.md):
 *  - Regular exposure matters most: five or more days a week, and gains fade
 *    after 2–6 weeks off. So most days get a short practice.
 *  - Long holds (over a minute a muscle) right before strength or power work
 *    cost about 4–5%, so the practice goes after that day's workout, and the
 *    long sessions never sit on a leg day or a day with hockey most weeks.
 *  - A rest day stays a rest day.
 *  - Deadlifts already load the hamstrings hard: that day is middle split
 *    only (no front splits).
 */
export type SplitsRole = "long" | "short" | "middle" | "off";
export const SPLITS_ROLES: readonly SplitsRole[] = ["long", "short", "middle", "off"];
export const SPLITS_ROLE_LABEL: Record<SplitsRole, string> = {
  long: "Long",
  short: "Split holds",
  middle: "Middle only",
  off: "Off",
};
export const SPLITS_ROLE_MINUTES: Record<SplitsRole, number> = { long: 30, short: 10, middle: 8, off: 0 };

export type SplitsDayInfo = {
  /** 0 = Sunday. */
  dow: number;
  rest: boolean;
  /** Muscle groups lifted that day (LEGS, DEADLIFT, CHEST…). */
  groups: string[];
  /** Hockey (sport) sessions on this weekday in the last 12 weeks. */
  sports: number;
  /** Anything planned that day besides a warm-up. */
  busy: boolean;
};

export type SplitsDayPlan = { dow: number; role: SplitsRole; why: string };

const LEGS = new Set(["LEGS", "FULL_BODY"]);

/** The proposal: two long sessions spaced at least two days apart, practice on
 *  the other training days, middle split only after deadlifts, rest days off. */
export function proposeSplitsWeek(days: readonly SplitsDayInfo[]): SplitsDayPlan[] {
  const byDow = new Map(days.map((d) => [d.dow, d]));
  const info = (dow: number): SplitsDayInfo => byDow.get(dow) ?? { dow, rest: false, groups: [], sports: 0, busy: false };
  const legDay = (dow: number) => info(dow).groups.some((g) => LEGS.has(g));
  const deadliftDay = (dow: number) => info(dow).groups.includes("DEADLIFT");
  const restDay = (dow: number) => info(dow).rest;

  // Long-session candidates: not a rest, leg or deadlift day, and not the day
  // before a leg day (tired adductors under a heavy squat).
  const candidates = [0, 1, 2, 3, 4, 5, 6].filter(
    (d) => !restDay(d) && !legDay(d) && !deadliftDay(d) && !legDay((d + 1) % 7),
  );
  const cost = (d: number) => info(d).sports * 2 + (info(d).busy ? 0 : 1);
  let best: [number, number] | null = null;
  let bestCost = Infinity;
  for (const a of candidates)
    for (const b of candidates) {
      if (b <= a) continue;
      const gap = Math.min(b - a, 7 - (b - a));
      if (gap < 2) continue;
      const c = cost(a) + cost(b) + (gap === 2 ? 1 : 0);
      if (c < bestCost) {
        bestCost = c;
        best = [a, b];
      }
    }
  const longs = new Set(best ?? candidates.slice(0, 1));

  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const d = info(dow);
    if (d.rest) return { dow, role: "off" as const, why: "Stays your rest day" };
    if (longs.has(dow))
      return {
        dow,
        role: "long" as const,
        why: d.sports > 0 ? "Fewest hockey days of the options" : d.busy ? "No legs or hockey; after your workout" : "A free day",
      };
    if (deadliftDay(dow)) return { dow, role: "middle" as const, why: "Deadlifts worked the hamstrings: no front splits" };
    if (legDay(dow)) return { dow, role: "short" as const, why: "After your legs workout, short holds only" };
    return { dow, role: "short" as const, why: d.busy ? "After your workout" : "Ten minutes on its own" };
  });
}

/** Library sessions for each role. The two long days alternate so each week
 *  has both long sessions. */
export function splitsRotationFor(role: SplitsRole, longIndex: number): string[] {
  if (role === "long") return longIndex % 2 === 0 ? ["lib:splits-long-a", "lib:splits-long-b"] : ["lib:splits-long-b", "lib:splits-long-a"];
  if (role === "middle") return ["lib:splits-middle"];
  if (role === "short") return ["lib:splits-short"];
  return [];
}

/** The role a stored entry plays, from its rotation. */
export function splitsRoleOf(rotation: readonly string[]): SplitsRole {
  if (rotation.some((id) => id.startsWith("lib:splits-long"))) return "long";
  if (rotation.includes("lib:splits-middle")) return "middle";
  if (rotation.includes("lib:splits-short")) return "short";
  return "off";
}

/** Clean roles sent from a form: a role per weekday, unknown ones off. */
export function cleanSplitsRoles(raw: unknown): SplitsRole[] {
  const list = Array.isArray(raw) ? raw : [];
  return [0, 1, 2, 3, 4, 5, 6].map((i) => (SPLITS_ROLES.includes(list[i] as SplitsRole) ? (list[i] as SplitsRole) : "off"));
}

/** Weekly minutes, for the summary line. */
export const splitsWeekMinutes = (roles: readonly SplitsRole[]) => roles.reduce((n, r) => n + SPLITS_ROLE_MINUTES[r], 0);

/** One day of a week (Monday first) for `splitsWithHockey`. */
export type SplitsWeekIn = {
  dow: number;
  role: SplitsRole;
  /** Hockey on the calendar that day, or the next. */
  sport: boolean;
  sportNext: boolean;
  /** A leg or deadlift day, or legs the next day. */
  legs: boolean;
  deadlift: boolean;
  legsNext: boolean;
};
export type SplitsWeekOut = { dow: number; role: SplitsRole; hockey: boolean; from: number | null };

/**
 * A week once hockey is on the calendar (v0.844). A long session on a day
 * with hockey becomes practice that day, and the long one moves to the
 * nearest practice day that week with no hockey that day or the next, no legs
 * or deadlifts that day or legs the next, and not next to the other long day
 * (earlier first, so it's done before the game). No such day: practice only
 * that week. `days` run Monday to Sunday.
 */
export function splitsWithHockey(days: readonly SplitsWeekIn[]): SplitsWeekOut[] {
  const out: SplitsWeekOut[] = days.map((d) => ({ dow: d.dow, role: d.role, hockey: false, from: null }));
  const moved = days.map((d, i) => (d.role === "long" && d.sport ? i : -1)).filter((i) => i >= 0);
  for (const p of moved) {
    out[p] = { ...out[p], role: "short", hockey: true };
    const longs = () => out.map((o, i) => (o.role === "long" ? i : -1)).filter((i) => i >= 0);
    let best = -1;
    for (let q = 0; q < days.length; q++) {
      const d = days[q];
      if (q === p || d.role !== "short" || out[q].from != null) continue;
      if (d.sport || d.sportNext || d.legs || d.deadlift || d.legsNext) continue;
      if (longs().some((r) => Math.abs(r - q) < 2)) continue;
      if (best < 0 || Math.abs(q - p) < Math.abs(best - p) || (Math.abs(q - p) === Math.abs(best - p) && q < best)) best = q;
    }
    if (best >= 0) out[best] = { ...out[best], role: "long", from: days[p].dow };
  }
  return out;
}
