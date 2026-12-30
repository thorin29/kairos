"use server";

import { revalidatePath } from "next/cache";
import { afterSchoolTask } from "@/lib/school/plan-unit-sync";
import { requireInteractive, requireCanActFor } from "@/lib/gate";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { addTaskCore, tellAssigned } from "@/lib/task-core";
import { currentUser } from "@/lib/user-session";
import { prisma } from "@/lib/prisma";
import { toDateColumn, todayISO } from "@/lib/dates";
import { claimTaskCore } from "@/lib/chores/dashboard-actions-core";
import { CHECK_PREFIX, afterCheckTask, createCheckTask, deleteCheckTask, markReplaced } from "@/lib/tasks/check-tasks";

export type TaskActionState = { error: string | null };

export async function addTask(
  _prev: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  await requireInteractive();
  const userId = String(formData.get("userId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const rawCategory = String(formData.get("category") ?? "");
  const dueDate = String(formData.get("dueDate") ?? "") || todayISO();

  if (!userId) return { error: "Pick who this is for." };
  await requireCanActFor(userId);
  if (title.length < 2) return { error: "Give the task a name." };

  const category = (Object.values(Category) as string[]).includes(rawCategory)
    ? (rawCategory as Category)
    : Category.OTHER;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return { error: "That date isn't valid." };
  }

  await prisma.task.create({
    data: {
      userId,
      title,
      category,
      dueDate: toDateColumn(dueDate),
    },
  });
  await tellAssigned(userId, (await currentUser())?.id ?? null, title);

  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath(`/person/${userId}`);
  return { error: null };
}

export async function toggleTask(id: string): Promise<void> {
  await requireInteractive();
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return;
  await requireCanActFor(task.userId);

  const nowComplete = task.status !== TaskStatus.COMPLETE;

  await prisma.task.update({
    where: { id },
    data: {
      status: nowComplete ? TaskStatus.COMPLETE : TaskStatus.PENDING,
      completedAt: nowComplete ? new Date() : null,
    },
  });
  // Schoolwork also owns a plan unit, whose done flag is stored rather than
  // derived. No-op for every other kind of task.
  await afterSchoolTask(id);
  // A check-and-replace task opens its next check (0.918.0).
  await afterCheckTask(id);

  revalidatePath("/");
  revalidatePath(`/person/${task.userId}`);
  revalidatePath("/tasks");
  revalidatePath("/admin/school");
}

/**
 * Hand a chore back to the household. It stays due on the same day and keeps
 * its slot, but stops counting toward the original person until claimed.
 */
export async function releaseTask(id: string): Promise<void> {
  await requireInteractive();
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.status === TaskStatus.COMPLETE) return;
  await requireCanActFor(task.userId);

  await prisma.task.update({
    where: { id },
    data: { isOpen: true },
  });

  revalidatePath("/");
  revalidatePath(`/person/${task.userId}`);
}

export type ClaimState = { error: string | null };

export async function claimTask(
  id: string,
  userId: string,
): Promise<ClaimState> {
  await requireInteractive();
  await requireCanActFor(userId);
  return claimTaskCore(id, userId);
}

/**
 * One-click "up for grabs": claim an open task for a person AND mark it done in
 * a single tap. Used on each person's Chores card so grabbing a pool chore and
 * completing it is one action, attributed to whoever's card is open.
 */
export async function claimAndCompleteTask(
  id: string,
  userId: string,
): Promise<ClaimState> {
  await requireInteractive();
  await requireCanActFor(userId);
  const res = await claimTaskCore(id, userId);
  if (res.error) return res;
  await prisma.task.update({
    where: { id },
    data: { status: TaskStatus.COMPLETE, completedAt: new Date() },
  });
  await afterSchoolTask(id);
  await afterCheckTask(id);
  revalidatePath("/");
  revalidatePath(`/person/${userId}`);
  revalidatePath("/tasks");
  revalidatePath("/admin/school");
  return { error: null };
}

export async function deleteTask(id: string): Promise<void> {
  await requireInteractive();
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return;
  await requireCanActFor(task.userId);
  // A check-and-replace task goes as a whole (0.918.0).
  if (task.generatedFrom?.startsWith(CHECK_PREFIX)) await deleteCheckTask(task.generatedFrom.slice(CHECK_PREFIX.length));
  else await prisma.task.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath("/admin/tasks");
  revalidatePath(`/person/${task.userId}`);
}

/** Typed "assign a task" used by the /tasks page (self, or anyone if admin). */
export async function assignTask(input: {
  userId: string;
  title: string;
  dueDate?: string | null;
}): Promise<{ error: string | null }> {
  await requireInteractive();
  await requireCanActFor(input.userId);
  const r = await addTaskCore(input);
  if (!r.error) await tellAssigned(input.userId, (await currentUser())?.id ?? null, input.title);
  revalidatePath("/tasks");
  revalidatePath("/");
  return r;
}

/**
 * Add a task from the web's + button (v0.803): the same choices as the app's
 * Add task — who, a due date, repeating, a reminder time. A repeat makes a
 * recurring template, the same as the device endpoint.
 */
export async function addTaskFull(input: {
  userId: string;
  title: string;
  dueDate: string | null;
  notifyMinutes: number | null;
  dueMinute?: number | null;
  reminders?: number[] | null;
  recur: {
    freq: string;
    interval: number;
    byday: string[];
    endMode: string;
    maxCount: number | null;
    until: string;
  } | null;
  /** Check and replace (0.918.0): months to check, to replace by, and when last replaced. */
  check?: { checks: number[]; replace: number; lastReplaced: string | null; dueMinute?: number | null; reminders?: number[] } | null;
}): Promise<{ error: string | null }> {
  await requireInteractive();
  if (!input.userId) return { error: "Pick who this is for." };
  await requireCanActFor(input.userId);
  const me = (await currentUser())?.id ?? null;
  const title = String(input.title ?? "").trim().slice(0, 120);
  if (input.check) {
    const res = await createCheckTask({ userId: input.userId, title, ...input.check, createdById: me });
    if (res.error) return { error: res.error };
    await tellAssigned(input.userId, me, title);
    revalidatePath("/");
    revalidatePath("/tasks");
    revalidatePath(`/person/${input.userId}`, "layout");
    return { error: null };
  }
  const notify =
    typeof input.notifyMinutes === "number" && input.notifyMinutes >= 0 && input.notifyMinutes < 1440 ? Math.round(input.notifyMinutes) : null;
  if (input.recur) {
    const { createRecurringTask } = await import("@/lib/tasks/recurring");
    const res = await createRecurringTask({
      userId: input.userId,
      title,
      freq: input.recur.freq,
      interval: Number(input.recur.interval) || 1,
      byday: Array.isArray(input.recur.byday) ? input.recur.byday.map(String) : [],
      startDate: input.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : todayISO(),
      endMode: input.recur.endMode,
      maxCount: input.recur.maxCount,
      until: input.recur.until ?? "",
      notifyMinutes: notify,
      dueMinute: input.dueMinute ?? null,
      reminders: input.reminders ?? null,
      createdById: me,
    });
    if (res.error) return res;
  } else {
    const r = await addTaskCore({
      userId: input.userId,
      title,
      dueDate: input.dueDate,
      notifyMinutes: notify,
      dueMinute: input.dueMinute ?? null,
      reminders: input.reminders ?? null,
    });
    if (r.error) return { error: r.error };
  }
  await tellAssigned(input.userId, me, title);
  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath(`/person/${input.userId}`, "layout");
  return { error: null };
}

/** The full form of a task for the web's edit pop-up (v0.839), the same as
 *  the app's Edit task: a repeating task opens as its series. */
export async function loadTaskForEdit(id: string) {
  await requireInteractive();
  const { taskEditData } = await import("@/lib/tasks/edit-core");
  const data = await taskEditData(id);
  if (!data) return null;
  await requireCanActFor(data.userId);
  return data;
}

/**
 * Save the web's edit pop-up (v0.839): everything the app's Edit task saves,
 * due time and reminders included. Rebuilds the task in its new shape; a
 * repeating series keeps its history.
 */
export async function updateTaskFull(
  id: string,
  input: {
    userId: string;
    title: string;
    dueDate: string | null;
    dueMinute: number | null;
    reminders: number[];
    recur: {
      freq: string;
      interval: number;
      byday: string[];
      endMode: string;
      maxCount: number | null;
      until: string;
    } | null;
    check?: { checks: number[]; replace: number; lastReplaced: string | null; dueMinute?: number | null; reminders?: number[] } | null;
  },
): Promise<{ error: string | null }> {
  await requireInteractive();
  const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
  if (!task) return { error: "That task no longer exists." };
  await requireCanActFor(task.userId);
  if (input.userId !== task.userId) await requireCanActFor(input.userId);
  const me = (await currentUser())?.id ?? task.userId;
  const title = String(input.title ?? "").trim().slice(0, 120);
  const due = input.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : null;
  const { updateTask } = await import("@/lib/tasks/edit-core");
  const res = await updateTask(
    id,
    {
      userId: input.userId,
      title,
      dueDate: input.recur ? null : due,
      dueMinute: input.recur ? null : input.dueMinute,
      reminders: input.recur ? null : input.reminders,
      recur: input.recur
        ? {
            freq: input.recur.freq,
            interval: Number(input.recur.interval) || 1,
            byday: input.recur.byday,
            startDate: due ?? todayISO(),
            endMode: input.recur.endMode,
            maxCount: input.recur.maxCount,
            until: input.recur.until ?? "",
            dueMinute: input.dueMinute,
            reminders: input.reminders,
          }
        : null,
      check: input.check ?? null,
    },
    true,
    me,
  );
  if (res.error) return res;
  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath("/admin/tasks");
  revalidatePath(`/person/${task.userId}`, "layout");
  if (input.userId !== task.userId) revalidatePath(`/person/${input.userId}`, "layout");
  return { error: null };
}

/** "Replaced" on a check-and-replace task (0.918.0): done, and its checks
 *  start over from today. */
export async function replacedTask(id: string): Promise<{ error: string | null }> {
  await requireInteractive();
  const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
  if (!task) return { error: "No such task." };
  await requireCanActFor(task.userId);
  const r = await markReplaced(id);
  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath(`/person/${task.userId}`, "layout");
  return r;
}
