import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { generateChores } from "@/lib/chores/generate";
import { generateAnytimeChores } from "@/lib/chores/anytime";
import { generatePoolChores } from "@/lib/chores/pool";
import { loadOpenTasks, loadPersonDay } from "@/lib/queries/overview";
import { loadAlwaysOpenChores } from "@/lib/queries/chores-summary";
import { loadGetAhead } from "@/lib/queries/get-ahead";
import { personRows, splitRows } from "@/lib/queries/person-rows";
import { AreaHeader } from "@/components/area-page";
import { TodayLine } from "@/components/check-list";
import { CHORE_COLOR } from "@/components/chores-card";
import { ChoresIcon } from "@/components/icons";
import { ChoresToday } from "./chores-today";

export const dynamic = "force-dynamic";

/** Chores from the home tile (v0.800; Today's reading's style, v0.840):
 *  today with late chores inside, then always open, up for grabs, get ahead. */
export default async function PersonChoresPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const today = todayISO();
  const person = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!person) notFound();
  await generateChores(today);
  await generatePoolChores(today);
  await generateAnytimeChores(today);
  const [tasks, openTasks, alwaysOpen, getAhead] = await Promise.all([
    loadPersonDay(id, today),
    loadOpenTasks(today, id),
    loadAlwaysOpenChores(today, id),
    loadGetAhead(id, today),
  ]);
  const { late, today: due } = splitRows(personRows(tasks, today), ["CHORE"]);
  const open = [...late, ...due].filter((r) => r.status !== "COMPLETE" && !r.stale);
  const allDone = due.length > 0 && open.length === 0;

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <AreaHeader backHref={`/person/${id}`} icon={<ChoresIcon className="h-5 w-5" />} color={CHORE_COLOR} title="Chores" />
      <TodayLine today={today} allDone={allDone} />
      <ChoresToday
        userId={id}
        todayISO={today}
        color={CHORE_COLOR}
        late={late}
        today={due}
        alwaysOpen={alwaysOpen}
        upForGrabs={openTasks}
        getAhead={getAhead.map((c) => ({ taskId: c.taskId, title: c.title, dueDateISO: c.dueDateISO, bonus: c.bonus }))}
      />
      <p className="mt-4 text-center">
        <Link href="/chores" className="text-sm font-semibold text-accent hover:underline">
          All chores ›
        </Link>
      </p>
    </main>
  );
}
