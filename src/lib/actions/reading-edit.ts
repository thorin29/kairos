"use server";

import { startLibraryPlan } from "@/lib/bible/plan-library-start";
import { requireInteractive, requireCanActFor } from "@/lib/gate";
import { isAdmin } from "@/lib/session";
import {
  addReadingsCore,
  exportPlanCore,
  importPlanCore,
  planRef,
  type AddInput,
  type ImportInput,
  type ImportResult,
  type PlanRef,
} from "@/lib/bible/plan-edit-core";
import type { AddResult } from "@/lib/bible/plan-edit";
import { startOver } from "@/lib/bible/tracker-core";
import { deletePersonalPlanCore } from "@/lib/bible/personal-core";

/** A family plan is a parent's to change; a personal plan its owner's. */
async function editablePlan(planId: string): Promise<PlanRef | null> {
  await requireInteractive();
  const plan = await planRef(planId);
  if (!plan) return null;
  if (plan.ownerId === null) return (await isAdmin()) ? plan : null;
  await requireCanActFor(plan.ownerId);
  return plan;
}

export async function addReadingsAction(planId: string, input: AddInput): Promise<AddResult> {
  const plan = await editablePlan(planId);
  if (!plan) return { error: "Only a parent can change this plan.", days: [], oldEndISO: null, endISO: null };
  return addReadingsCore(plan, input);
}

/** Import for the family (a parent: a new draft, or into an existing plan) or
 *  for one person (their own plan). */
export async function importPlanAction(
  target: { scope: "family"; intoPlanId?: string | null } | { scope: "mine"; userId: string },
  input: ImportInput,
): Promise<ImportResult> {
  await requireInteractive();
  const fail = (error: string): ImportResult => ({ error, name: null, dated: false, days: [], skipped: [], saved: false });
  if (target.scope === "family") {
    if (!(await isAdmin())) return fail("Only a parent can import a family plan.");
    const into = target.intoPlanId ? await planRef(target.intoPlanId) : null;
    if (into && into.ownerId !== null) return fail("Pick a family plan.");
    return importPlanCore({ ownerId: null, into }, input);
  }
  await requireCanActFor(target.userId);
  return importPlanCore({ ownerId: target.userId }, input);
}

export async function exportPlanAction(
  planId: string,
): Promise<{ name: string; fileName: string; text: string } | null> {
  const plan = await editablePlan(planId);
  return plan ? exportPlanCore(plan) : null;
}

/** "Start over" on the tracker: the family's (a parent) or one person's. Every
 *  bar goes back to 0%; times read and milestones are kept. */
export async function startOverAction(ownerId: string | null, endPlan = false): Promise<{ error: string | null }> {
  await requireInteractive();
  if (ownerId === null) {
    if (!(await isAdmin())) return { error: "Only a parent can start the family over." };
  } else {
    await requireCanActFor(ownerId);
    // "End this plan and start a new one": the plan goes (it isn't counted as
    // finished), and the page shows the plan builder.
    if (endPlan) await deletePersonalPlanCore(ownerId);
  }
  await startOver(ownerId);
  return { error: null };
}

/** Start a plan from the library (0.887.0): the family's (a parent) or one person's. */
export async function startLibraryPlanAction(
  target: { scope: "family" } | { scope: "mine"; userId: string },
  input: { key: string; startISO: string; weekdays: number[]; fit: "extend" | "stay" },
): Promise<{ error: string | null; endISO?: string }> {
  await requireInteractive();
  if (target.scope === "family") {
    if (!(await isAdmin())) return { error: "Only a parent can start a family plan." };
    return startLibraryPlan(null, input);
  }
  await requireCanActFor(target.userId);
  return startLibraryPlan(target.userId, input);
}
