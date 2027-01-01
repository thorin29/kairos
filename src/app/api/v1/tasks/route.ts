import type { NextRequest } from "next/server";
import { recurLabel } from "@/lib/tasks/recur-rule";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { checkInfo } from "@/lib/tasks/check-tasks";
import { todayISO, fromDateColumn } from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The assigned-task list: a child sees only their own; a parent sees themselves
 * plus every child, grouped by person. Only general tasks (Category.OTHER — the
 * "assign a task" ones), open and complete.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;

  // Parents and admins see (and can assign to) everyone, including each other;
  // a child sees only themselves.
  const privileged = me.kind === "PARENT" || me.role === "ADMIN";
  let visible: string[] = [me.id];
  if (privileged) {
    const all = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true },
    });
    visible = all.map((u) => u.id);
  }
  const canAct = privileged;
  const today = todayISO();

  const [users, tasks, templates] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: visible } },
      select: { id: true, name: true, displayName: true, color: true },
    }),
    prisma.task.findMany({
      where: { userId: { in: visible }, category: Category.OTHER },
      select: { id: true, userId: true, title: true, dueDate: true, status: true, completedAt: true, generatedFrom: true },
      orderBy: [{ dueDate: "asc" }],
    }),
    prisma.recurringTask.findMany({
      where: { userId: { in: visible }, active: true },
      select: { id: true, freq: true, interval: true, byday: true, startDate: true },
    }),
  ]);
  const repeatById = new Map<string, string>(
    (templates as { id: string; freq: string; interval: number; byday: string | null; startDate: Date }[]).map(
      (t) =>
        [
          `rtask:${t.id}`,
          recurLabel({ freq: t.freq, interval: t.interval, byday: t.byday, startISO: fromDateColumn(t.startDate) }),
        ] as const,
    ),
  );
  // Check-and-replace tasks (0.918.0): their line as the repeat, and Replaced.
  const checks = await checkInfo(tasks);
  type UserRow = { id: string; name: string; displayName: string | null; color: string | null };
  const byUser = new Map<string, UserRow>((users as UserRow[]).map((u) => [u.id, u]));

  const groups = visible
    .map((uid) => {
      const u = byUser.get(uid);
      if (!u) return null;
      const mine = tasks.filter((t) => t.userId === uid);
      const isRt = (t: (typeof mine)[number]) => t.generatedFrom?.startsWith("rtask:") ?? false;
      // Recurring tasks collapse to one line each (their repeat schedule plus
      // the next due date); one-off tasks stay individual.
      const seenRt = new Set<string>();
      const recurring = mine
        .filter((t) => isRt(t) && t.status !== TaskStatus.COMPLETE)
        .filter((t) => {
          const gf = t.generatedFrom!;
          if (seenRt.has(gf)) return false;
          seenRt.add(gf);
          return true;
        })
        .map((t) => ({
          id: t.id, // soonest open occurrence — completing ticks off this cycle
          title: t.title,
          // The soonest open occurrence's day: the app shows "next due <date>"
          // (v0.830.1; it was blank).
          dueISO: fromDateColumn(t.dueDate),
          overdue: fromDateColumn(t.dueDate) < today,
          recurring: true,
          repeat: repeatById.get(t.generatedFrom!) ?? "Repeats",
        }));
      const oneOffOpen = mine
        .filter((t) => !isRt(t) && t.status !== TaskStatus.COMPLETE)
        .map((t) => {
          const dueISO = fromDateColumn(t.dueDate);
          const ck = checks.get(t.id);
          return ck
            ? { id: t.id, title: t.title, dueISO, overdue: dueISO < today, recurring: true, repeat: ck.line, check: { last: ck.last, lastReplaced: ck.lastReplaced, replaceBy: ck.replaceBy, early: ck.early ?? false } }
            : { id: t.id, title: t.title, dueISO, overdue: dueISO < today, recurring: false, repeat: "" };
        });
      const open = [...recurring, ...oneOffOpen];
      const done = mine
        .filter((t) => !isRt(t) && t.status === TaskStatus.COMPLETE)
        .map((t) => ({ id: t.id, title: t.title, dueISO: fromDateColumn(t.dueDate), recurring: false, repeat: "" }));
      return {
        userId: uid,
        name: u.displayName ?? u.name,
        color: u.color,
        open,
        done,
      };
    })
    .filter((g) => g != null);

  return apiOk({
    meId: me.id,
    isParent: me.kind === "PARENT",
    canActFor: (canAct ? visible : [me.id])
      .map((uid) => byUser.get(uid))
      .filter((u) => u != null)
      .map((u) => ({ id: u!.id, name: u!.displayName ?? u!.name })),
    groups,
  });
}
