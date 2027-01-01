import "server-only";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDueShort, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { resolveReminders } from "@/lib/tasks/reminders";

/**
 * Check-and-replace tasks (0.918.0): something checked at set months after it
 * was last replaced, and replaced by a last one (an HVAC filter: check at 6
 * and 9 months, replace by 12). One open task at a time, `generatedFrom`
 * "check:<id>":
 *
 *   Still good  → done, and the next check is opened.
 *   Replaced    → done, and it starts over from that day.
 *   The last check only has Replaced; ticking it is a replacement.
 *
 * Ticking the task off (any client, any path) is "Still good"; "Replaced" is
 * its own action. Un-ticking puts back what the answer changed.
 */

export const CHECK_PREFIX = "check:";
export const checkFrom = (id: string) => `${CHECK_PREFIX}${id}`;

export type CheckKind = "good" | "replaced";
type HistoryEntry = { taskId: string; kind: CheckKind; step: number; replacedOn: string; nextId: string | null };

/** YYYY-MM-DD `n` months on, the day kept (Aug 31 + 6 → Feb 28). */
export function monthsAfter(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = (t % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

/** The months of each point, checks then the replacement: [6, 9, 12]. */
export function pointsOf(c: { checkMonths: number[]; replaceMonths: number }): number[] {
  return [...c.checkMonths, c.replaceMonths];
}

/** Checks ascending, each 1..120 months and before the replacement. */
export function cleanCheck(input: { checks: unknown; replace: unknown }): { checks: number[]; replace: number } | { error: string } {
  const replace = Math.round(Number(input.replace));
  if (!Number.isFinite(replace) || replace < 1 || replace > 120) return { error: "Pick when to replace it." };
  const raw = Array.isArray(input.checks) ? input.checks : [];
  const checks = [...new Set(raw.map((n) => Math.round(Number(n))).filter((n) => Number.isFinite(n) && n >= 1 && n < replace))].sort(
    (a, b) => a - b,
  );
  if (checks.length > 6) return { error: "Six checks at most." };
  return { checks, replace };
}

/** "Check 1 of 3 · replaced Jun 3" or, at the last, "Replace by Dec 3 · replaced Jun 3". */
export function checkLine(c: { checkMonths: number[]; replaceMonths: number; step: number; lastReplacedOn: Date }, dueISO: string): string {
  const n = pointsOf(c).length;
  const replaced = `replaced ${formatDueShort(fromDateColumn(c.lastReplacedOn))}`;
  return c.step >= n - 1 ? `Replace by ${formatDueShort(dueISO)} · ${replaced}` : `Check ${c.step + 1} of ${n} · ${replaced}`;
}

async function openTask(
  c: { id: string; userId: string; title: string; checkMonths: number[]; replaceMonths: number; dueMinute: number | null; reminders: number[] },
  step: number,
  replacedOn: string,
) {
  const due = monthsAfter(replacedOn, pointsOf(c)[step]);
  // Each check carries the reminders (0.919.0).
  const r = resolveReminders({ dueMinute: c.dueMinute, reminders: c.reminders }, null);
  return prisma.task.create({
    data: {
      userId: c.userId,
      title: c.title,
      category: Category.OTHER,
      dueDate: toDateColumn(due),
      generatedFrom: checkFrom(c.id),
      dueMinute: r.dueMinute,
      reminders: r.reminders,
      notifyMinutes: r.notifyMinutes,
    },
    select: { id: true },
  });
}

export async function createCheckTask(input: {
  userId: string;
  title: string;
  checks: unknown;
  replace: unknown;
  lastReplaced?: string | null;
  createdById?: string | null;
  clientId?: string | null;
  /** 0.919.0: each check's due time and reminders. */
  dueMinute?: number | null;
  reminders?: number[] | null;
}): Promise<{ error: string | null; id?: string }> {
  const title = input.title.trim().slice(0, 120);
  if (!input.userId) return { error: "Pick who this is for." };
  if (title.length < 2) return { error: "Give the task a name." };
  const pts = cleanCheck(input);
  if ("error" in pts) return { error: pts.error };
  const replacedOn = input.lastReplaced && /^\d{4}-\d{2}-\d{2}$/.test(input.lastReplaced) ? input.lastReplaced : todayISO();
  const clientId = (input.clientId ?? "").trim() || null;
  if (clientId) {
    const had = await prisma.checkTask.findFirst({ where: { userId: input.userId, clientId }, select: { id: true } });
    if (had) return { error: null, id: had.id };
  }
  const c = await prisma.checkTask.create({
    data: {
      userId: input.userId,
      title,
      checkMonths: pts.checks,
      replaceMonths: pts.replace,
      lastReplacedOn: toDateColumn(replacedOn),
      createdById: input.createdById ?? null,
      clientId,
      ...(() => {
        const r = resolveReminders({ dueMinute: input.dueMinute ?? null, reminders: input.reminders ?? [] }, null);
        return { dueMinute: r.dueMinute, reminders: r.reminders };
      })(),
    },
  });
  // The first open point: the first one not already past (a filter put in
  // seven months ago opens at the 9-month check).
  const today = todayISO();
  const all = pointsOf(c);
  let step = all.findIndex((m) => monthsAfter(replacedOn, m) >= today);
  if (step < 0) step = all.length - 1;
  if (step) await prisma.checkTask.update({ where: { id: c.id }, data: { step } });
  await openTask(c, step, replacedOn);
  return { error: null, id: c.id };
}

/** The check task a task belongs to, if any. */
export async function checkOfTask(taskId: string) {
  const t = await prisma.task.findUnique({ where: { id: taskId }, select: { id: true, status: true, generatedFrom: true, userId: true, dueDate: true } });
  if (!t?.generatedFrom?.startsWith(CHECK_PREFIX)) return null;
  const c = await prisma.checkTask.findUnique({ where: { id: t.generatedFrom.slice(CHECK_PREFIX.length) } });
  return c ? { task: t, check: c } : null;
}

function historyOf(v: unknown): HistoryEntry[] {
  return Array.isArray(v) ? (v as HistoryEntry[]).filter((h) => h && typeof h.taskId === "string") : [];
}

/**
 * After a task's done state changed (every completion path calls it, like
 * afterSchoolTask). Done and not yet answered: "Still good" (a replacement at
 * the last check). Not done and answered: put back what the answer changed.
 */
export async function afterCheckTask(taskId: string, kind: CheckKind = "good"): Promise<void> {
  const found = await checkOfTask(taskId);
  if (!found) return;
  const { task, check: c } = found;
  const history = historyOf(c.history);
  const answered = history.find((h) => h.taskId === taskId);
  if (task.status === TaskStatus.COMPLETE) {
    if (answered || !c.active) return;
    // Ticked before it's due (0.931.0): a tap isn't a check. Only Replaced
    // counts early; anything else is taken back, so an older app or a widget
    // can't answer April's check in January.
    if (kind === "good" && fromDateColumn(task.dueDate) > todayISO()) {
      await prisma.task.update({ where: { id: taskId }, data: { status: TaskStatus.PENDING, completedAt: null } });
      return;
    }
    const last = c.step >= pointsOf(c).length - 1;
    const replaced = kind === "replaced" || last;
    const replacedOn = replaced ? todayISO() : fromDateColumn(c.lastReplacedOn);
    const step = replaced ? 0 : c.step + 1;
    // Any other open one (an early replacement from a later check's page).
    await prisma.task.deleteMany({ where: { generatedFrom: checkFrom(c.id), status: TaskStatus.PENDING, id: { not: taskId } } });
    const next = await openTask(c, step, replacedOn);
    const entry: HistoryEntry = { taskId, kind: replaced ? "replaced" : "good", step: c.step, replacedOn: fromDateColumn(c.lastReplacedOn), nextId: next.id };
    await prisma.checkTask.update({
      where: { id: c.id },
      data: { step, lastReplacedOn: toDateColumn(replacedOn), history: [...history, entry].slice(-50) as never },
    });
    return;
  }
  // Un-ticked: only the latest answer can be taken back.
  if (!answered || history[history.length - 1]?.taskId !== taskId) return;
  if (answered.nextId) await prisma.task.deleteMany({ where: { id: answered.nextId, status: TaskStatus.PENDING } });
  await prisma.checkTask.update({
    where: { id: c.id },
    data: { step: answered.step, lastReplacedOn: toDateColumn(answered.replacedOn), history: history.slice(0, -1) as never },
  });
}

/** "Replaced": done, and it starts over from today. */
export async function markReplaced(taskId: string): Promise<{ error: string | null }> {
  const found = await checkOfTask(taskId);
  if (!found) return { error: "That isn't a check-and-replace task." };
  if (found.task.status === TaskStatus.COMPLETE) return { error: null };
  await prisma.task.update({ where: { id: taskId }, data: { status: TaskStatus.COMPLETE, completedAt: new Date() } });
  await afterCheckTask(taskId, "replaced");
  return { error: null };
}

/** A check task row's facts (0.918.0; dates and `early` since 0.931.0): tapping
 *  it opens these instead of ticking it. */
export type CheckRowInfo = {
  line: string;
  last: boolean;
  lastReplaced?: string;
  replaceBy?: string;
  /** Its check isn't due yet: "still good" changes nothing. */
  early?: boolean;
};

/** For task rows: each open check task's line and whether it's the last check. */
export async function checkInfo(tasks: readonly { id: string; generatedFrom: string | null; dueDate: Date; status: string }[]) {
  const ids = [...new Set(tasks.filter((t) => t.generatedFrom?.startsWith(CHECK_PREFIX)).map((t) => t.generatedFrom!.slice(CHECK_PREFIX.length)))];
  const out = new Map<string, CheckRowInfo>();
  if (!ids.length) return out;
  const checks = await prisma.checkTask.findMany({ where: { id: { in: ids } } });
  const byId = new Map(checks.map((c) => [c.id, c]));
  for (const t of tasks) {
    if (!t.generatedFrom?.startsWith(CHECK_PREFIX)) continue;
    const c = byId.get(t.generatedFrom.slice(CHECK_PREFIX.length));
    if (!c) continue;
    if (t.status === TaskStatus.COMPLETE) {
      const h = historyOf(c.history).find((x) => x.taskId === t.id);
      out.set(t.id, { line: h?.kind === "replaced" ? "Replaced" : "Still good", last: false });
      continue;
    }
    const last = fromDateColumn(c.lastReplacedOn);
    const due = fromDateColumn(t.dueDate);
    out.set(t.id, {
      line: checkLine(c, due),
      last: c.step >= pointsOf(c).length - 1,
      lastReplaced: last,
      replaceBy: monthsAfter(last, c.replaceMonths),
      early: due > todayISO(),
    });
  }
  return out;
}

/** The edit form's part (0.918.0). */
export async function checkEditData(checkId: string) {
  const c = await prisma.checkTask.findUnique({ where: { id: checkId } });
  return c
    ? { checks: c.checkMonths, replace: c.replaceMonths, lastReplaced: fromDateColumn(c.lastReplacedOn), dueMinute: c.dueMinute, reminders: c.reminders }
    : null;
}

/** Edit in place: title, who, points and when last replaced; the open task
 *  moves to the same step's new date (or the last, if there are fewer now). */
export async function updateCheckTask(
  checkId: string,
  input: { userId: string; title: string; checks: unknown; replace: unknown; lastReplaced?: string | null; dueMinute?: number | null; reminders?: number[] | null },
): Promise<{ error: string | null }> {
  const c = await prisma.checkTask.findUnique({ where: { id: checkId } });
  if (!c) return { error: "No such task." };
  const title = input.title.trim().slice(0, 120);
  if (title.length < 2) return { error: "Give the task a name." };
  const pts = cleanCheck(input);
  if ("error" in pts) return { error: pts.error };
  const replacedOn =
    input.lastReplaced && /^\d{4}-\d{2}-\d{2}$/.test(input.lastReplaced) ? input.lastReplaced : fromDateColumn(c.lastReplacedOn);
  const step = Math.min(c.step, pts.checks.length);
  const updated = await prisma.checkTask.update({
    where: { id: checkId },
    data: {
      userId: input.userId,
      title,
      checkMonths: pts.checks,
      replaceMonths: pts.replace,
      lastReplacedOn: toDateColumn(replacedOn),
      step,
      // Reminders as sent; left out (an older client), as they were.
      ...(input.reminders !== undefined
        ? (() => {
            const r = resolveReminders({ dueMinute: input.dueMinute ?? null, reminders: input.reminders ?? [] }, null);
            return { dueMinute: r.dueMinute, reminders: r.reminders };
          })()
        : {}),
    },
  });
  await prisma.task.deleteMany({ where: { generatedFrom: checkFrom(checkId), status: TaskStatus.PENDING } });
  await openTask(updated, step, replacedOn);
  return { error: null };
}

/** Delete the whole thing: its open task and itself (done ones stay as history). */
export async function deleteCheckTask(checkId: string): Promise<void> {
  await prisma.task.deleteMany({ where: { generatedFrom: checkFrom(checkId), status: TaskStatus.PENDING } });
  await prisma.checkTask.delete({ where: { id: checkId } }).catch(() => {});
}
