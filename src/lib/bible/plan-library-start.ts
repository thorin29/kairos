import "server-only";
import { importPlanCore } from "@/lib/bible/plan-edit-core";
import { layoutPlan, libraryPlan, planText, type Fit } from "@/lib/bible/plan-library";

/**
 * Start a plan from the library (0.887.0). For the family it's a new draft
 * to publish; for one person it becomes their plan from the start date, the
 * same as importing one. Chapters already read stay read.
 */
export async function startLibraryPlan(
  ownerId: string | null,
  input: { key: string; startISO: string; weekdays: number[]; fit: Fit },
): Promise<{ error: string | null; endISO?: string }> {
  const t = libraryPlan(input.key);
  if (!t) return { error: "That plan isn't in the library." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startISO)) return { error: "Pick a start date." };
  if (input.weekdays.length === 0) return { error: "Pick the days to read." };
  const laid = layoutPlan(t, input.startISO, input.weekdays, input.fit === "stay" ? "stay" : "extend");
  const res = await importPlanCore({ ownerId }, { text: planText(t.name, laid) });
  if (res.error) return { error: res.error };
  return { error: null, endISO: laid.endISO };
}
