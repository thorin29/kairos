import "server-only";
import { Category, SchoolWorkType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { toDateColumn } from "@/lib/dates";
import { SCHOOL_TYPES } from "@/lib/school";

const TYPES = SCHOOL_TYPES;

/**
 * "After class" answered (v0.838: shared by the web and the app): attended or
 * not, and any work that was assigned, which becomes a school item linked to
 * the class. Callers check who may answer for whom.
 */
export async function answerClassPromptCore(input: {
  classId: string;
  userId: string;
  dateISO: string;
  attended: boolean;
  work?: { title: string; type: string; dueDate: string } | null;
}): Promise<{ error: string | null }> {
  const { classId, userId, dateISO, attended } = input;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return { error: "Bad date." };

  // Guard: only a member of this class can answer its prompt.
  const member = await prisma.classMember.findFirst({
    where: { classId, userId },
    select: { classId: true },
  });
  if (!member) return { error: "Not in this class." };

  const date = toDateColumn(dateISO);
  await prisma.classCheckin.upsert({
    where: { classId_userId_date: { classId, userId, date } },
    update: { attended },
    create: { classId, userId, date, attended },
  });

  const w = input.work;
  if (w) {
    const title = w.title.trim().slice(0, 120);
    if (title.length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(w.dueDate)) {
      const type: SchoolWorkType = (TYPES as readonly string[]).includes(w.type)
        ? (w.type as SchoolWorkType)
        : "HOMEWORK";
      // A test shows only on its due date; other work runs from the class day
      // (when it was assigned) until done.
      const isTest = type === "TEST";
      await prisma.task.create({
        data: {
          userId,
          title,
          category: Category.SCHOOL,
          dueDate: toDateColumn(w.dueDate),
          schoolWork: {
            create: {
              type,
              classId,
              dateSpecific: isTest,
              startDate: isTest ? null : date,
            },
          },
        },
      });
    }
  }

  return { error: null };
}
