import { MUSCLE_GROUP_LABEL, type MuscleGroup } from "@/lib/workouts/catalog";
import { LIBRARY, nameKey } from "@/lib/workouts/library";

const LIB_GROUP = new Map(LIBRARY.map((e) => [nameKey(e.name), e.muscleGroup]));

/** A movement's muscle group (0.908.0): its own, else the library's by name. */
export function groupOfMove(m: { name: string; muscleGroup?: string | null }): MuscleGroup | null {
  return ((m.muscleGroup ?? LIB_GROUP.get(nameKey(m.name)) ?? null) as MuscleGroup | null) || null;
}

export type MoveGroup<T> = { key: string; label: string; items: T[] };

/**
 * Any list of every movement (0.908.0), the way the swap list already reads:
 * by muscle group A–Z, the movements A–Z inside each, "Other" last.
 */
export function groupMoves<T extends { name: string; muscleGroup?: string | null }>(items: readonly T[]): MoveGroup<T>[] {
  const by = new Map<string, T[]>();
  for (const m of items) {
    const g = groupOfMove(m) ?? "_other";
    const list = by.get(g);
    if (list) list.push(m);
    else by.set(g, [m]);
  }
  return [...by.entries()]
    .map(([key, list]) => ({
      key,
      label: key === "_other" ? "Other" : (MUSCLE_GROUP_LABEL[key as MuscleGroup] ?? key),
      items: [...list].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => (a.key === "_other" ? 1 : b.key === "_other" ? -1 : a.label.localeCompare(b.label)));
}
