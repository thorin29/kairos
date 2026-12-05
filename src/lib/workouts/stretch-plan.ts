/**
 * Where General stretching goes in a week (v0.844). Pure; stretch-run.ts reads
 * the plan and writes the entries.
 *
 * Research behind it (claude/stretching-plan.md): flexibility work two to
 * three or more days a week, about 10 minutes per area a week, and no extra
 * gain past about 4 minutes per area in one session. So:
 *  - 10-minute routines after that day's workout, never on a rest day.
 *  - Three days on its own; two alongside Goalie splits, since splits already
 *    covers the hips most days.
 *  - On a splits day the routines skip what splits works: no hip routines,
 *    and no hamstrings either unless it's a middle-split-only day.
 *  - Not on a long splits day: that's already 30 minutes.
 */
import type { SplitsRole } from "@/lib/workouts/splits-plan";

export type StretchRole = "on" | "off";
export const STRETCH_ROLES: readonly StretchRole[] = ["on", "off"];
export const STRETCH_ROLE_LABEL: Record<StretchRole, string> = { on: "Stretch", off: "Off" };
export const STRETCH_MINUTES = 10;

export type StretchDayInfo = {
  dow: number;
  rest: boolean;
  /** Anything planned that day besides a warm-up. */
  busy: boolean;
  /** Hockey on the calendar that weekday in the coming weeks. */
  sports: number;
};

export type StretchDayPlan = { dow: number; role: StretchRole; why: string };

const ALL = [
  "lib:stretch-upper",
  "lib:stretch-hips",
  "lib:stretch-lower-legs",
  "lib:stretch-hamstrings",
  "lib:stretch-hockey",
  "lib:stretch-desk",
  "lib:stretch-full",
];
/** Routines that leave the hips alone, for a splits day. */
const NO_HIPS = ["lib:stretch-upper", "lib:stretch-lower-legs", "lib:stretch-desk"];
/** A middle-split-only day keeps the front-split hamstrings free. */
const NO_HIPS_MIDDLE = ["lib:stretch-upper", "lib:stretch-hamstrings", "lib:stretch-lower-legs", "lib:stretch-desk"];

/** The routines a day rotates through, given that day's splits role. */
export function stretchRotationFor(splits: SplitsRole | null): string[] {
  if (splits === "middle") return NO_HIPS_MIDDLE;
  if (splits === "short" || splits === "long") return NO_HIPS;
  return ALL;
}

/** The proposal: spread-out training days, after the workout; not on rest
 *  days or long splits days. */
export function proposeStretchWeek(days: readonly StretchDayInfo[], splits: readonly SplitsRole[] | null, wantDays?: number): StretchDayPlan[] {
  const info = (dow: number): StretchDayInfo => days.find((d) => d.dow === dow) ?? { dow, rest: false, busy: false, sports: 0 };
  const role = (dow: number): SplitsRole | null => (splits ? (splits[dow] ?? "off") : null);
  const want = wantDays ?? (splits && splits.some((r) => r !== "off") ? 2 : 3);
  const ok = (d: number) => !info(d).rest && role(d) !== "long";
  // Prefer days with a workout to follow, then middle-split days (room for
  // the hamstrings), then days without hockey.
  const score = (d: number) => (info(d).busy ? 0 : 2) + (role(d) === "middle" ? -1 : 0) + (info(d).sports > 0 ? 1 : 0);
  const picks: number[] = [];
  const candidates = [0, 1, 2, 3, 4, 5, 6].filter(ok).sort((a, b) => score(a) - score(b) || a - b);
  const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b));
  for (const minGap of [2, 1]) {
    for (const d of candidates) {
      if (picks.length >= want) break;
      if (picks.includes(d)) continue;
      if (picks.every((p) => gap(p, d) >= minGap)) picks.push(d);
    }
  }
  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const d = info(dow);
    if (d.rest) return { dow, role: "off" as const, why: "Stays your rest day" };
    if (role(dow) === "long") return { dow, role: "off" as const, why: "Long splits day: already 30 minutes" };
    if (!picks.includes(dow)) return { dow, role: "off" as const, why: "" };
    const why =
      role(dow) === "middle"
        ? "With middle split practice: hamstrings, calves, shoulders"
        : role(dow) === "short"
          ? "After splits practice: shoulders, calves and back"
          : d.busy
            ? "After your workout"
            : "Ten minutes on its own";
    return { dow, role: "on" as const, why };
  });
}

export function cleanStretchRoles(raw: unknown): StretchRole[] {
  const list = Array.isArray(raw) ? raw : [];
  return [0, 1, 2, 3, 4, 5, 6].map((i) => (list[i] === "on" ? "on" : "off"));
}
