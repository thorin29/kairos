import "server-only";
import { prisma } from "@/lib/prisma";
import { afterPlanUnitChange } from "@/lib/school/plan-pause";

/**
 * A task was completed or reopened: if it's work from a paused class, bring
 * that class's next item (v0.702). Whether the unit is done is read from the
 * task itself (unit-done.ts, 0.885.0), so nothing else needs updating.
 *
 * A no-op for any task that isn't paused-class schoolwork, which is most of
 * them, so callers can call it unconditionally.
 */
export async function afterSchoolTask(taskId: string): Promise<void> {
  const work = (await prisma.schoolWork.findUnique({
    where: { taskId },
    select: { planUnit: { select: { plan: { select: { id: true, paused: true } } } } },
  })) as { planUnit: { plan: { id: string; paused: boolean } } | null } | null;
  const plan = work?.planUnit?.plan;
  if (plan?.paused) await afterPlanUnitChange(plan.id);
}
