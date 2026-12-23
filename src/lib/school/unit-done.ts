// Whether a curriculum plan unit is finished (0.885.0). Worked out from the
// task behind it rather than kept in a second flag that every completion path
// had to update. `ClassPlanUnit.done` now means only "marked done without a
// task" (ticked on the plan review before publishing). Pure.

/** Select this on a unit to call `unitDone`. */
export const UNIT_DONE_SELECT = { done: true, work: { select: { task: { select: { status: true } } } } } as const;

export type UnitDoneFields = { done: boolean; work?: { task?: { status: string } | null } | null };

export function unitDone(u: UnitDoneFields): boolean {
  return u.done || u.work?.task?.status === "COMPLETE";
}
