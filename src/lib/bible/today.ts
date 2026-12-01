import "server-only";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { generateReadingTasks } from "@/lib/bible/generate";
import { loadPersonDay } from "@/lib/queries/overview";
import { loadPersonalPlan } from "@/lib/queries/personal-plan";
import { personRows, splitRows } from "@/lib/queries/person-rows";

/**
 * Today's reading (v0.829): what the Bible home tile opens. The family plan's
 * reading for today and any days missed (each a task to tick), then the
 * person's own plan's reading and its missed days (marked in their record).
 */
export type ReadingToday = {
  family: {
    plan: string | null;
    today: { id: string; passage: string; done: boolean }[];
    late: { id: string; passage: string; dueISO: string }[];
  };
  personal: {
    plan: string;
    today: { passage: string; iso: string; read: boolean } | null;
    late: { passage: string; iso: string }[];
  } | null;
};

export async function readingToday(userId: string, today: string = todayISO()): Promise<ReadingToday> {
  await generateReadingTasks(today);
  const [tasks, plan] = await Promise.all([loadPersonDay(userId, today), loadPersonalPlan(userId)]);
  const rows = personRows(tasks, today);
  const { late, today: due } = splitRows(rows, ["BIBLE"]);

  // The family plan's name, from the plan a reading came from.
  const planIds = new Set(
    tasks
      .filter((t) => t.category === "BIBLE" && (t.generatedFrom ?? "").startsWith("plan:"))
      .map((t) => (t.generatedFrom as string).slice(5)),
  );
  const familyPlan = planIds.size
    ? ((await prisma.readingPlan.findFirst({
        where: { id: { in: [...planIds] }, ownerId: null },
        orderBy: { startDate: "desc" },
        select: { name: true },
      })) as { name: string } | null)
    : null;

  const personal = plan
    ? {
        plan: plan.name,
        today: (() => {
          const d = plan.days.find((x) => x.iso === today);
          return d ? { passage: d.passage, iso: d.iso, read: d.read } : null;
        })(),
        // Missed days of the last week, from the plan's start (oldest first).
        late: plan.days
          .filter((d) => d.iso < today && !d.read && (!plan.startISO || d.iso >= plan.startISO))
          .map((d) => ({ passage: d.passage, iso: d.iso })),
      }
    : null;

  return {
    family: {
      plan: familyPlan?.name ?? null,
      today: due.map((r) => ({ id: r.id, passage: r.title, done: r.status === "COMPLETE" })),
      late: late.filter((r) => r.status !== "COMPLETE").map((r) => ({ id: r.id, passage: r.title, dueISO: r.dueDateISO })),
    },
    personal,
  };
}
