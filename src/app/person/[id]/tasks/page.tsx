import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { loadPersonDay } from "@/lib/queries/overview";
import { personRows, splitRows } from "@/lib/queries/person-rows";
import { loadUpcomingTasks } from "@/lib/queries/upcoming-tasks";
import { CATEGORY_COLORS } from "@/lib/colors";
import { AreaHeader } from "@/components/area-page";
import { TodayLine } from "@/components/check-list";
import { AddTaskFab } from "@/components/add-task-fab";
import { TasksIcon } from "@/components/icons";
import { TasksToday } from "./tasks-today";
import { checkInfo } from "@/lib/tasks/check-tasks";

export const dynamic = "force-dynamic";

/** Tasks from the home tile (v0.800; Today's reading's style, v0.840):
 *  today with late tasks inside, then what's coming up. */
export default async function PersonTasksPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const today = todayISO();
  const person = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, color: true } });
  if (!person) notFound();
  const tasks = await loadPersonDay(id, today);
  const minuteOf = new Map(tasks.map((t) => [t.id, t.dueMinute ?? null]));
  const { late, today: due } = splitRows(personRows(tasks, today), ["WORK", "APPOINTMENT", "OTHER"]);
  const upcoming = await loadUpcomingTasks(id, today, 50);
  // Check-and-replace tasks (0.918.0): their line, and Replaced.
  const upRows = await prisma.task.findMany({
    where: { id: { in: upcoming.items.map((u) => u.id) } },
    select: { id: true, generatedFrom: true, dueDate: true, status: true },
  });
  const checks = await checkInfo([...tasks, ...upRows]);
  const line = (r: (typeof due)[number]) => ({
    id: r.id,
    title: r.title,
    dueISO: r.dueDateISO,
    dueMinute: minuteOf.get(r.id) ?? null,
    done: r.status === "COMPLETE",
    stale: r.stale,
    check: checks.get(r.id) ?? null,
  });
  const open = [...late, ...due].filter((r) => r.status !== "COMPLETE" && !r.stale);

  return (
    <>
      <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
        <AreaHeader backHref={`/person/${id}`} icon={<TasksIcon className="h-5 w-5" />} color={CATEGORY_COLORS.OTHER} title="Tasks" />
        <TodayLine today={today} allDone={due.length > 0 && open.length === 0} />
        <TasksToday
          color={CATEGORY_COLORS.OTHER}
          todayISO={today}
          late={late.map(line)}
          today={due.map(line)}
          upcoming={upcoming.items.map((u) => ({ ...u, done: false, check: checks.get(u.id) ?? null }))}
        />
        <p className="mt-4 text-center">
          <Link href="/tasks" className="text-sm font-semibold text-accent hover:underline">
            All tasks ›
          </Link>
        </p>
      </main>
      <AddTaskFab people={[person]} defaultUserId={id} defaultDate={today} />
    </>
  );
}
