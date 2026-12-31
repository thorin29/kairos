/**
 * Lift more (v0.903): a short list of extra lifts per muscle group, kept in
 * Your plan and offered after the day's last lift. One tap adds them to that
 * day only (a day extra of kind "lifts"). The lists belong to the person, not
 * a program, so they carry over when the program changes. Pure.
 */
import { nameKey } from "@/lib/workouts/library";

// DEADLIFT (0.927.0): a deadlift day's own list, the posterior chain.
export const EXTRA_GROUPS = ["CHEST", "BACK", "SHOULDERS", "LEGS", "DEADLIFT", "ARMS"] as const;
export type ExtraGroup = (typeof EXTRA_GROUPS)[number];
export const extraGroupOf = (v: unknown): ExtraGroup | null =>
  typeof v === "string" && (EXTRA_GROUPS as readonly string[]).includes(v) ? (v as ExtraGroup) : null;

export const EXTRA_GROUP_LABEL: Record<ExtraGroup, string> = {
  CHEST: "Chest",
  BACK: "Back",
  SHOULDERS: "Shoulders",
  LEGS: "Legs",
  DEADLIFT: "Posterior chain",
  ARMS: "Arms",
};

/** The day's muscle group as a Lift more group. A deadlift day offers its
 *  own posterior-chain list (0.927.0; legs before). */
export function liftMoreGroup(muscleGroup: string | null | undefined): ExtraGroup | null {
  return extraGroupOf(muscleGroup);
}

/** At most this many lifts in a group's list; the card offers the first three
 *  that aren't already on the day. */
export const MAX_EXTRA_LIFTS = 6;
export const OFFERED = 3;

/** The lists before the person changes them, by name; any not in the pool
 *  are left out and others of the group fill in. */
export const DEFAULT_EXTRA_LIFTS: Record<ExtraGroup, string[]> = {
  CHEST: ["Incline dumbbell press", "Dumbbell fly", "Weighted dip", "Push-up"],
  BACK: ["Pull-up", "One-arm dumbbell row", "Rear delt fly", "TRX row"],
  SHOULDERS: ["Lateral raise", "Upright row", "Face pull", "Arnold press"],
  LEGS: ["Dumbbell lunge", "TRX hamstring curl", "Dumbbell calf raise", "Bulgarian split squat"],
  DEADLIFT: ["Romanian deadlift", "Hip thrust", "Back extension", "Good morning", "Kettlebell swing"],
  ARMS: ["Hammer curl", "EZ bar skull crusher", "Concentration curl", "Triceps kickback"],
};

/** A small muscle's lift (a fly, a raise, a curl) takes higher reps. */
const ISOLATION = /fly|raise|curl|kickback|pushdown|extension|crusher|face pull|pull-apart|calf/i;

/** Its sets: 3 × 12–15 for an isolation lift, else 3 × 8–12. */
export function extraScheme(name: string): string {
  return ISOLATION.test(name) ? "range:3x12-15" : "range:3x8-12";
}

/** The day extra's ref: "CHEST|id|id|id". */
export function liftsRef(group: ExtraGroup, ids: readonly string[]): string {
  return [group, ...ids].join("|");
}
export function parseLiftsRef(ref: string): { group: ExtraGroup; ids: string[] } | null {
  const [g, ...ids] = ref.split("|");
  const group = extraGroupOf(g);
  const clean = ids.filter((x) => /^[a-z0-9]{8,40}$/i.test(x));
  return group && clean.length > 0 ? { group, ids: clean.slice(0, MAX_EXTRA_LIFTS) } : null;
}

export type PoolLift = { id: string; name: string; muscleGroup: string | null };

/**
 * A group's list: the saved one (ids still in the pool, in order), else the
 * defaults found in the pool by name, topped up to three with the group's
 * other movements (`others`, best first).
 */
export function resolveList(
  group: ExtraGroup,
  saved: readonly string[] | null,
  pool: readonly PoolLift[],
  others: readonly PoolLift[] = pool.filter((p) => p.muscleGroup === group),
): PoolLift[] {
  const byId = new Map(pool.map((p) => [p.id, p]));
  if (saved) return saved.map((id) => byId.get(id)).filter((p): p is PoolLift => !!p).slice(0, MAX_EXTRA_LIFTS);
  const byName = new Map(pool.map((p) => [nameKey(p.name), p]));
  const out: PoolLift[] = [];
  for (const n of DEFAULT_EXTRA_LIFTS[group]) {
    const p = byName.get(nameKey(n));
    if (p && !out.some((x) => x.id === p.id)) out.push(p);
  }
  for (const p of others) {
    if (out.length >= OFFERED) break;
    if (!out.some((x) => x.id === p.id)) out.push(p);
  }
  return out.slice(0, MAX_EXTRA_LIFTS);
}

/** What the card offers: the list's first three not already on the day. */
export function offered(list: readonly PoolLift[], onDay: ReadonlySet<string>): PoolLift[] {
  return list.filter((p) => !onDay.has(p.id)).slice(0, OFFERED);
}
