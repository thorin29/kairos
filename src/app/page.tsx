import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { loadDay, type CategorySummary, type PersonSummary } from "@/lib/queries/overview";
import { workoutBlocksFor, workoutRestFor } from "@/lib/queries/workout-log";
import { workoutBar } from "@/lib/workouts/day-card";
import { addDays, formatLong, todayISO } from "@/lib/dates";
import { PersonCard } from "@/components/person-card";
import { AddTaskFab } from "@/components/add-task-fab";
import { generateChores } from "@/lib/chores/generate";
import { generateAnytimeChores } from "@/lib/chores/anytime";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { generatePoolChores } from "@/lib/chores/pool";
import { generateReadingTasks } from "@/lib/bible/generate";
import { FamilyGoalTile } from "@/components/family-goal-banner";

import { ScheduleCard } from "@/components/day-schedule";
import { loadDaySchedule } from "@/lib/queries/calendar";
import { deviceMode } from "@/lib/device";
import { currentUser } from "@/lib/user-session";
import { clearPausedTasks } from "@/lib/queries/pauses";
import { loadActionItems } from "@/lib/queries/action-items";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const { day } = await searchParams;
  const today = todayISO();

  // The person cards always show today; only the schedule strip moves, so
  // you can look ahead without losing sight of what's outstanding now.
  const scheduleDay =
    day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : today;

  let people;
  try {
    // Idempotent: fills in any chore days not yet materialized. Cheap enough
    // to run on load, which avoids needing a scheduler.
    await generateChores(today);
    await generateWorkoutTasks(today);
    await generatePoolChores(today);
    await generateReadingTasks(today);
    await generateAnytimeChores(today);
    // Sweep any scheduled task that lands on a paused (vacation) day, including
    // days already past within the break that the generators don't revisit.
    await clearPausedTasks(today);
    people = await withWorkoutBlocks(await loadDay(today), today);
  } catch (e) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-xl border border-hairline bg-surface p-6">
          <h1 className="font-display text-xl font-semibold">
            Can&rsquo;t reach the database
          </h1>
          <p className="mt-2 text-sm text-muted">
            Check that DATABASE_URL points at the right host and that this
            container shares a network with Postgres.
          </p>
          <pre className="tabular mt-4 overflow-x-auto rounded bg-ground p-3 text-xs">
            {e instanceof Error ? e.message : "Unknown database error"}
          </pre>
        </div>
      </main>
    );
  }

  if (people.length === 0) redirect("/setup");

  // Personal mode (a phone) shows just the signed-in person; shared mode (the
  // wall tablet, and the default) shows the whole household as before. On a
  // personal device the home IS the person's card contents, so hand off to that
  // page (which carries the bars, reminders, up-for-grabs and schedule too).
  const me = await currentUser();
  const personal = (await deviceMode()) === "personal" && !!me;
  if (personal && me) redirect(`/person/${me.id}`);
  const shown = personal && me ? people.filter((p) => p.id === me.id) : people;

  const roster = await prisma.user.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, color: true },
  });


  const todaySchedule = await loadDaySchedule(scheduleDay);

  // What's waiting on each person (v0.838): a count on their card; their
  // page lists it.
  const actions = await loadActionItems(today);

  return (
    <>
      <main className="mx-auto max-w-7xl px-6 py-6">
        {/* The shared home (v0.801): person cards on the left, all one size;
            the family goal and today's schedule in a column on the right,
            where only the schedule scrolls. v0.814.1: the column ends where
            the cards do (it's as tall as their rows; the schedule scrolls
            inside), so the two bottoms line up. */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0">

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((p) => (
                <PersonCard
                  key={p.id}
                  person={p}
                  actionCount={actions.get(p.id)?.total ?? 0}
                />
              ))}
            </div>

          </div>

          <aside className="relative min-w-0 lg:min-h-[24rem]">
            <div className="flex flex-col gap-4 lg:absolute lg:inset-0">
            {/* Streamed, not awaited: the goal needs the progression query,
                the heaviest read here. */}
            <Suspense fallback={<div className="h-[5.5rem] shrink-0 animate-pulse rounded-[18px] border border-hairline bg-surface" />}>
              <div className="shrink-0">
                <FamilyGoalTile />
              </div>
            </Suspense>
            <div className="min-h-0 flex-1">
              <ScheduleCard
                events={[...todaySchedule.allDay, ...todaySchedule.timed]}
                title={scheduleDay === today ? "Today's schedule" : "Schedule"}
                dateLabel={formatLong(scheduleDay).replace(/, \d{4}$/, "")}
                prevHref={`/?day=${addDays(scheduleDay, -1)}`}
                nextHref={`/?day=${addDays(scheduleDay, 1)}`}
                todayHref={scheduleDay === today ? undefined : "/"}
              />
            </div>
            </div>
          </aside>
        </div>
        {!personal && <AddTaskFab people={roster} defaultDate={today} />}
    </main>
    </>
  );
}

const CARD_ORDER = ["BIBLE", "CHORE", "SCHOOL", "EXERCISE", "WORK", "APPOINTMENT", "OTHER"] as const;

/**
 * Workouts counted the way a person's page and the app count them (0.879.7):
 * each workout of the day, a game from the calendar included, not the one
 * "Workout" task. The home card said 1/1 while the page said 1/2.
 */
async function withWorkoutBlocks(people: PersonSummary[], today: string): Promise<PersonSummary[]> {
  return Promise.all(
    people.map(async (p) => {
      if (p.paused) return p;
      const rest = await workoutRestFor(p.id, today);
      const blocks = rest.rest === "planned" ? null : await workoutBlocksFor(p.id, today);
      if (!blocks) return p;
      const categories = workoutBar(
        p.categories,
        { done: blocks.done, total: blocks.total },
        (total, complete, overdue) => ({
          category: "EXERCISE" as CategorySummary["category"],
          total,
          complete,
          overdue,
          percent: total ? Math.round((complete / total) * 100) : null,
        }),
        CARD_ORDER,
      ).filter((c) => c.total > 0);
      const total = categories.reduce((n, c) => n + c.total, 0);
      const complete = categories.reduce((n, c) => n + c.complete, 0);
      const overdue = categories.reduce((n, c) => n + c.overdue, 0);
      return { ...p, categories, total, complete, overdue, percent: total ? Math.round((complete / total) * 100) : null };
    }),
  );
}
