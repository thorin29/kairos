/**
 * Build my plan (v0.846): goals and a week in, a whole plan out — a lifting
 * program on spread-out days and the parts that go with it, each placed by
 * the same rules as "+ Add a part". Pure; build-run.ts adds the calendar and
 * writes it. Plan doc: claude/build-my-plan.md.
 *
 * What's behind the choices:
 *  - WHO and ACSM: strength work at least 2 days a week for everyone, and
 *    150–300 minutes of moderate cardio. Flexibility work 2–3+ days a week.
 *  - Program by goal and days: getting stronger is 5/3/1 (4 days) or 5/3/1
 *    for Beginners (3); building muscle is Boring But Big (4) or Sets of 10
 *    (3); a sports season is In-season full body (3); staying healthy is
 *    Just get moving (3) or Maintain (2), and Maintain is the floor for
 *    anyone with only 2 days or goals that aren't about lifting.
 *  - Hockey counts as cardio and conditioning; hockey days don't get lifting
 *    when there's another day for it.
 */
import { proposeSplitsWeek, type SplitsRole } from "@/lib/workouts/splits-plan";
import { proposeStretchWeek } from "@/lib/workouts/stretch-plan";
import { PART_LABEL, PART_MINUTES, proposePart, type PartDayInfo, type PartKind } from "@/lib/workouts/parts-plan";
import { CARDIO_PLAN_LABEL, type CardioPlanKey } from "@/lib/workouts/cardio-plans";

export type Goal = "strength" | "muscle" | "endurance" | "flexibility" | "hockey" | "healthy";
export const GOALS: readonly Goal[] = ["strength", "muscle", "endurance", "flexibility", "hockey", "healthy"];
export const GOAL_LABEL: Record<Goal, string> = {
  strength: "Get stronger",
  muscle: "Build muscle",
  endurance: "Endurance",
  flexibility: "Flexibility",
  hockey: "Hockey",
  healthy: "Stay healthy",
};
export const GOAL_SUB: Record<Goal, string> = {
  strength: "Heavier lifts",
  muscle: "Size and shape",
  endurance: "Run, row, ruck longer",
  flexibility: "Stretch deeper, splits",
  hockey: "Skate, shoot, stay healthy",
  healthy: "Move well, keep it simple",
};
export const MINUTE_CHOICES = [20, 30, 45, 60] as const;

/** A program as the builder needs it. */
export type BuildProgram = { key: string; name: string; defaultDays: number[]; groups: string[][]; minutes: number };

export type BuildInput = {
  goals: Goal[];
  goalie: boolean;
  /** Weekdays they can train, 0 = Sunday. */
  days: number[];
  minutes: number;
  /** Hockey per weekday: from the calendar, or picked when it has none. */
  sports: number[];
  /** Changed counts from "What goes in" (kind → days; 0 leaves it out). */
  counts?: Partial<Record<PartKind, number>>;
  /** A program picked instead of the suggestion; "none" for no lifting. */
  program?: string | null;
  /** Rebuilding (v0.851): the running program's own days, kept when the
   *  same program stays. */
  programDays?: number[];
};

/** `plan` (v0.847): the cardio program a Cardio part follows. */
export type BuildPart = { kind: PartKind; label: string; count: number; why: string; roles: string[]; plan?: CardioPlanKey };
export type BuildDay = { dow: number; rest: boolean; items: { kind: string; label: string; minutes: number }[]; why: string; minutes: number };
export type BuildPlan = {
  program: { key: string; name: string; days: number[]; why: string } | null;
  /** Programs that fit the days, for "change". */
  programChoices: { key: string; name: string; days: number }[];
  parts: BuildPart[];
  leftOut: { kind: PartKind | "mobility"; label: string; why: string }[];
  week: BuildDay[];
  restDays: number[];
};

const has = (i: BuildInput, g: Goal) => i.goals.includes(g);

/** The suggested program and why, from goals and how many days. */
export function suggestProgram(input: BuildInput, programs: readonly BuildProgram[]): { key: string; why: string } | null {
  const n = input.days.length;
  const fits = (key: string) => {
    const p = programs.find((x) => x.key === key);
    return !!p && p.defaultDays.length <= n;
  };
  const lifting = has(input, "strength") || has(input, "muscle") || has(input, "hockey") || has(input, "healthy");
  const inSeason = has(input, "hockey") && input.sports.some((s) => s > 0);
  const order: [string, string][] = [];
  if (n >= 2 && !lifting) order.push(["maintain", "Two days of strength work, the minimum for everyone"]);
  if (inSeason && !has(input, "muscle")) order.push(["full-body-3", "Three short days that leave room for hockey"]);
  if (has(input, "muscle")) order.push(["wendler-bbb", "Get stronger and build muscle, 4 days"], ["sets-of-ten", "Muscle on 3 days, sets of 8–12"]);
  if (has(input, "strength")) order.push(["wendler-531", "Steady strength gains, 4 days"], ["wendler-beginners", "Strength on 3 full-body days"]);
  if (has(input, "hockey")) order.push(["full-body-3", "Three short full-body days for a sports season"]);
  if (has(input, "healthy")) order.push(["get-moving", "Short, simple days that are easy to keep"]);
  order.push(["maintain", "Two days a week to keep what you have"]);
  const hit = order.find(([k]) => fits(k));
  return hit ? { key: hit[0], why: hit[1] } : null;
}

/** Program days spread through the days they can train, off hockey days
 *  when possible, close to the program's own days. */
export function placeProgram(defaultDays: readonly number[], days: readonly number[], sports: readonly number[]): number[] {
  const n = defaultDays.length;
  const pool = [...days].sort((a, b) => a - b);
  if (n === 0 || pool.length < n) return pool.slice(0, n);
  if (defaultDays.every((d) => pool.includes(d)) && defaultDays.every((d) => !(sports[d] > 0))) return [...defaultDays];
  let best: number[] = pool.slice(0, n);
  let bestScore = Infinity;
  const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b));
  const combos = (start: number, pick: number[]): void => {
    if (pick.length === n) {
      const minGap = n < 2 ? 7 : Math.min(...pick.flatMap((a, i) => pick.slice(i + 1).map((b) => gap(a, b))));
      const score =
        -minGap * 10 +
        pick.filter((d) => sports[d] > 0).length * 6 +
        pick.filter((d) => !defaultDays.includes(d)).length;
      if (score < bestScore) {
        bestScore = score;
        best = [...pick];
      }
      return;
    }
    for (let i = start; i < pool.length; i++) combos(i + 1, [...pick, pool[i]]);
  };
  combos(0, []);
  return best;
}

/** How many days of each part, with the reason, before any changes. */
function suggestCounts(input: BuildInput, liftDays: number): { kind: PartKind; count: number; why: string }[] {
  const hockey = input.sports.some((s) => s > 0);
  const out: { kind: PartKind; count: number; why: string }[] = [];
  const add = (kind: PartKind, count: number, why: string) => out.push({ kind, count, why });
  if (has(input, "strength") || has(input, "muscle") || has(input, "hockey"))
    add("core", input.days.length >= 5 ? 2 : 1, has(input, "hockey") ? "Hockey: trunk for skating and shots" : "A strong trunk for the big lifts");
  else if (has(input, "healthy")) add("core", 1, "Stay healthy: a strong back and trunk");
  if (has(input, "muscle")) add("arms", 1, "Build muscle: arms get their own day");
  if (has(input, "endurance")) add("cardio", 3, "Endurance: Aerobic base, 8 weeks of easy days and 4 × 4 intervals");
  else if (has(input, "healthy") && !hockey) add("cardio", 2, "Stay healthy: cardio twice a week");
  if (has(input, "endurance") && !hockey) add("conditioning", 1, "Endurance: one harder day");
  if (input.goalie && (has(input, "flexibility") || has(input, "hockey"))) add("splits", 6, "You play goal: middle and front splits most days");
  if (has(input, "flexibility")) add("stretch", input.goalie ? 2 : 3, input.goalie ? "Flexibility: the areas splits skips" : "Flexibility: about 10 minutes per area a week");
  else if (has(input, "hockey") || has(input, "healthy")) add("stretch", 2, "Ten minutes after two workouts a week");
  void liftDays;
  return out;
}

/** Why a part isn't in, for "Left out, and why". */
function leftOutWhy(kind: PartKind | "mobility", input: BuildInput): string {
  const hockey = input.sports.some((s) => s > 0);
  if (kind === "mobility") return "In your warm-ups already";
  if ((kind === "cardio" || kind === "conditioning") && hockey) return "Your hockey covers it";
  if (kind === "splits") return "For goalies, or add it if you want splits";
  if (kind === "iso") return "Optional: holds for joint strength";
  if (kind === "arms") return "Your program works the arms";
  return "Not one of your goals";
}

/** The whole proposal. */
export function buildPlan(input: BuildInput, programs: readonly BuildProgram[]): BuildPlan {
  const days = [...new Set(input.days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
  const train = new Set(days);
  const sports = [0, 1, 2, 3, 4, 5, 6].map((d) => input.sports[d] ?? 0);
  const suggested = suggestProgram({ ...input, days }, programs);
  const key = input.program === "none" ? null : (input.program ?? suggested?.key ?? null);
  const prog = key ? (programs.find((p) => p.key === key && p.defaultDays.length <= days.length) ?? null) : null;
  const keep = input.programDays && prog && input.programDays.length === prog.defaultDays.length ? [...input.programDays].sort((a, b) => a - b) : null;
  const progDays = prog ? (keep ?? placeProgram(prog.defaultDays, days, sports)) : [];

  // Each day as the part rules see it, updated as parts go in.
  const groups = new Map<number, string[]>();
  progDays.forEach((d, i) => groups.set(d, prog?.groups[i] ?? []));
  const load = new Map<number, number>();
  progDays.forEach((d) => load.set(d, prog?.minutes ?? 45));
  const items = new Map<number, { kind: string; label: string; minutes: number }[]>();
  progDays.forEach((d) => items.set(d, [{ kind: "program", label: prog?.name ?? "Lifting", minutes: prog?.minutes ?? 45 }]));
  const info = (): PartDayInfo[] =>
    [0, 1, 2, 3, 4, 5, 6].map((dow) => ({
      dow,
      rest: !train.has(dow),
      groups: groups.get(dow) ?? [],
      sports: sports[dow],
      busy: (items.get(dow) ?? []).length > 0,
    }));
  const put = (dow: number, kind: string, label: string, minutes: number) => {
    items.set(dow, [...(items.get(dow) ?? []), { kind, label, minutes }]);
    load.set(dow, (load.get(dow) ?? 0) + minutes);
  };
  const full = (kind: PartKind) => (dow: number) => (load.get(dow) ?? 0) + PART_MINUTES[kind] > input.minutes;

  const counts = suggestCounts({ ...input, days }, progDays.length);
  for (const [k, n] of Object.entries(input.counts ?? {}) as [PartKind, number][]) {
    const c = Math.max(0, Math.min(k === "splits" ? 6 : 7, Math.round(n)));
    const at = counts.findIndex((x) => x.kind === k);
    if (at >= 0) counts[at] = { ...counts[at], count: c };
    else if (c > 0) counts.push({ kind: k, count: c, why: "Added by you" });
  }
  const order: PartKind[] = ["splits", "stretch", "core", "arms", "iso", "cardio", "conditioning"];
  const parts: BuildPart[] = [];
  let splitsRoles: SplitsRole[] | null = null;
  for (const kind of order) {
    const c = counts.find((x) => x.kind === kind);
    if (!c || c.count === 0) continue;
    let roles: string[];
    if (kind === "splits") {
      splitsRoles = proposeSplitsWeek(info()).map((d) => d.role);
      roles = splitsRoles;
      roles.forEach((r, dow) => {
        if (r !== "off") put(dow, "splits", r === "long" ? "Splits 30" : r === "middle" ? "Middle 8" : "Splits 10", r === "long" ? 30 : r === "middle" ? 8 : 10);
      });
    } else if (kind === "stretch") {
      roles = proposeStretchWeek(info(), splitsRoles, c.count).map((d) => d.role);
      roles.forEach((r, dow) => r === "on" && put(dow, "stretch", "Stretch 10", 10));
    } else {
      roles = proposePart(kind, info(), { want: c.count, full: full(kind) }).map((d) => d.role);
      roles.forEach((r, dow) => r === "on" && put(dow, kind, PART_LABEL[kind], PART_MINUTES[kind]));
    }
    const placed = roles.filter((r) => r !== "off").length;
    // Endurance follows Aerobic base (v0.847); other cardio is any cardio.
    const plan: CardioPlanKey | undefined = kind === "cardio" && has(input, "endurance") ? "base" : undefined;
    parts.push({
      kind,
      label: plan ? `${PART_LABEL[kind]} · ${CARDIO_PLAN_LABEL[plan]}` : PART_LABEL[kind],
      count: placed,
      why: c.why,
      roles,
      ...(plan ? { plan } : {}),
    });
  }

  const inParts = new Set(parts.map((p) => p.kind));
  const leftOut = (["core", "arms", "iso", "cardio", "conditioning", "stretch", "splits", "mobility"] as const)
    .filter((k) => k === "mobility" || !inParts.has(k))
    .map((k) => ({ kind: k, label: k === "mobility" ? "Mobility" : PART_LABEL[k], why: leftOutWhy(k, input) }));

  const week: BuildDay[] = [0, 1, 2, 3, 4, 5, 6].map((dow) => { // Sunday first (0.910.0)
    const list = items.get(dow) ?? [];
    const minutes = load.get(dow) ?? 0;
    const sport = sports[dow] > 0;
    const why = !train.has(dow)
      ? "Your day off"
      : sport && !progDays.includes(dow)
        ? "Hockey day: no lifting"
        : minutes > input.minutes
          ? `About ${minutes} min, over your ${input.minutes}`
          : list.length === 0
            ? "Nothing planned: a free day"
            : `About ${minutes} min`;
    return { dow, rest: !train.has(dow), items: sport ? [{ kind: "sport", label: "Hockey", minutes: 0 }, ...list] : list, why, minutes };
  });

  return {
    program: prog ? { key: prog.key, name: prog.name, days: progDays, why: prog.key === suggested?.key ? suggested.why : "Picked by you" } : null,
    programChoices: programs.filter((p) => p.defaultDays.length <= days.length).map((p) => ({ key: p.key, name: p.name, days: p.defaultDays.length })),
    parts,
    leftOut,
    week,
    restDays: [0, 1, 2, 3, 4, 5, 6].filter((d) => !train.has(d)),
  };
}

export function cleanBuildInput(raw: unknown): BuildInput {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const goals = (Array.isArray(o.goals) ? o.goals : []).filter((g): g is Goal => (GOALS as readonly string[]).includes(g as string)).slice(0, 3);
  const days = (Array.isArray(o.days) ? o.days : []).filter((d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6);
  const minutes = MINUTE_CHOICES.includes(o.minutes as never) ? (o.minutes as number) : 45;
  const sports = [0, 1, 2, 3, 4, 5, 6].map((d) => {
    const v = Array.isArray(o.sports) ? Number(o.sports[d]) : 0;
    return Number.isFinite(v) && v > 0 ? Math.min(9, Math.round(v)) : 0;
  });
  const counts: Partial<Record<PartKind, number>> = {};
  if (o.counts && typeof o.counts === "object") {
    for (const [k, v] of Object.entries(o.counts as Record<string, unknown>)) {
      if (["core", "arms", "iso", "cardio", "conditioning", "splits", "stretch"].includes(k) && typeof v === "number") counts[k as PartKind] = v;
    }
  }
  const programDays = (Array.isArray(o.programDays) ? o.programDays : []).filter(
    (d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6,
  );
  return {
    ...(programDays.length ? { programDays: [...new Set(programDays)] } : {}),
    goals,
    goalie: o.goalie === true,
    days: [...new Set(days)],
    minutes,
    sports,
    counts,
    program: typeof o.program === "string" ? o.program.slice(0, 40) : null,
  };
}
