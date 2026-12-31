import { planWeekday } from "@/lib/workouts/day-swap";
import { checkInfo } from "@/lib/tasks/check-tasks";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { loadPersonDay } from "@/lib/queries/overview";
import { loadUpcomingTasks } from "@/lib/queries/upcoming-tasks";
import { TasksTile } from "@/components/tasks-tile";
import { loadPersonProgress } from "@/lib/queries/progression";
import { getMonthGoalDays } from "@/lib/settings";
import { fmtGrowth } from "@/lib/companions-growth";
import { loadGetAhead } from "@/lib/queries/get-ahead";
import { loadSchoolGetAhead } from "@/lib/queries/school-get-ahead";
import { loadSchoolProgress } from "@/lib/queries/school-card";
import { SchoolTile } from "@/components/school-card";
import { ChoresTile } from "@/components/chores-card";
import { BibleTile } from "@/components/bible-tile";
import {
  loadWorkoutLines,
} from "@/lib/queries/workouts";
import { loadDayPlanProgress, loadOverdueWorkoutDates, workoutBlocksFor, workoutRestFor } from "@/lib/queries/workout-log";
import { loadOpenBooks, loadReadingProgress } from "@/lib/queries/reading";
import { WorkoutTile } from "@/components/workout-tile";
import { syncCoreDays } from "@/lib/workouts/core-run";
import { swapsFor } from "@/lib/workouts/day-swap-run";
import { ProgramCard } from "@/app/exercise/program-card";
import { inviteFor } from "@/lib/workouts/program-run";
import { loadActivePause } from "@/lib/queries/pauses";
import { tilePause } from "@/lib/workouts/pause-run";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/colors";
import {
  addDays,
  formatLong,
  todayISO,
} from "@/lib/dates";

import { generateChores } from "@/lib/chores/generate";
import { generateAnytimeChores } from "@/lib/chores/anytime";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { generatePoolChores } from "@/lib/chores/pool";
import { generateReadingTasks } from "@/lib/bible/generate";
import { loadPersonalPlan } from "@/lib/queries/personal-plan";
import { Card } from "@/components/ui";
import { Companion } from "@/components/companion";
import { HatchControls } from "@/components/hatch-controls";
import { deviceMode } from "@/lib/device";
import { loadOpenTasks } from "@/lib/queries/overview";
import { loadAlwaysOpenChores, loadChoreBadges, loadChoresDoneOn } from "@/lib/queries/chores-summary";
import { loadDaySchedule } from "@/lib/queries/calendar";
import { Suspense } from "react";
import { GreetingCard } from "@/components/greeting-card";
import { greetingForPerson } from "@/lib/holidays";
import { HomeTile } from "@/components/home-tile";
import { ActionItemsTile } from "@/components/action-items";
import { loadActionItemsFor } from "@/lib/queries/action-items";
import { ListTile } from "@/components/list-tile";
import { FamilyGoalTile } from "@/components/family-goal-banner";
import { ScheduleCard } from "@/components/day-schedule";
import { AddTaskFab } from "@/components/add-task-fab";
import { workoutBar, workoutCard } from "@/lib/workouts/day-card";
import { personRows } from "@/lib/queries/person-rows";
import { MoonIcon, FlameIcon, StarIcon, BookIcon } from "@/components/icons";
import {
  ChoresIcon,
  BibleIcon,
  SchoolIcon,
  DumbbellIcon,
  TasksIcon,
  CalendarIcon,
} from "@/components/icons";

// Category headers use the same icons + colors as the side menu, so the home
// sections read consistently with the nav.
const CAT_ICON: Record<string, { Icon: typeof ChoresIcon; color: string }> = {
  BIBLE: { Icon: BibleIcon, color: "#7c3aed" },
  CHORE: { Icon: ChoresIcon, color: "#ea580c" },
  SCHOOL: { Icon: SchoolIcon, color: "#4f46e5" },
  EXERCISE: { Icon: DumbbellIcon, color: "#9f1239" },
  WORK: { Icon: TasksIcon, color: "#334155" },
  APPOINTMENT: { Icon: CalendarIcon, color: "#2563eb" },
  OTHER: { Icon: TasksIcon, color: "#64748b" },
};

export const dynamic = "force-dynamic";

/** Order the day reads in. Chores first because they're the daily habit. */
const ORDER = [
  "CHORE",
  "BIBLE",
  "EXERCISE",
  "SCHOOL",
  "WORK",
  "APPOINTMENT",
  "OTHER",
] as const;

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ week?: string; day?: string }>;
}) {
  const { id } = await params;
  const { day } = await searchParams;
  const today = todayISO();
  // The schedule card's ‹ › (v0.803) move only the schedule.
  const scheduleDay = day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : today;

  // On a personal device the character lives on the Character page, so it comes
  // off the card here.
  const onPersonalDevice = (await deviceMode()) === "personal";

  const person = await prisma.user.findUnique({ where: { id } });
  if (!person) notFound();

  // The "Personal Bible Reading" tracker is on every person's page and logs to
  // that person — the household way (like chores), so on the shared wall tablet
  // anyone can record their own reading from their own card.
  const personalPlan = await loadPersonalPlan(id);
  const personalToday =
    personalPlan?.days.find((d) => d.iso === today) ?? null;

  // Self-healing: if this page is opened before the dashboard, today's
  // chores still get created.
  await generateChores(today);
  await generateWorkoutTasks(today);
  await generatePoolChores(today);
  await generateReadingTasks(today);
  await generateAnytimeChores(today);

  const tasks = await loadPersonDay(id, today);
  const upcomingTasks = await loadUpcomingTasks(id, today);
  // Names and the extras line from one read of the plan (0.878.0).
  const { names: workoutNames, extras: workoutExtrasByDay } = await loadWorkoutLines(id, today);
  const activePause = await loadActivePause(today);
  const [progress, monthTarget] = await Promise.all([loadPersonProgress(id), getMonthGoalDays()]);
  const getAhead = await loadGetAhead(id, today);
  const choreBadges = await loadChoreBadges(id, today);
  // Up-for-grabs + always-open are household pool chores shown on every person's
  // card (one-tap complete for them), so load them regardless of device.
  const choreOpenTasks = await loadOpenTasks(today, id);
  const choreAlwaysOpen = await loadAlwaysOpenChores(today, id);
  const choresDone = await loadChoresDoneOn(id, today);
  const schoolAhead = await loadSchoolGetAhead(id, today);
  const schoolProgress = await loadSchoolProgress(id);

  // Core days move on to the workout now due before the plan's names are read.
  await syncCoreDays(id, today);
  const [swaps, overdueWorkoutDays, readingProgress, openBooks] = await Promise.all([
    swapsFor(id),
    loadOverdueWorkoutDates(id, today),
    loadReadingProgress(id),
    loadOpenBooks(id),
  ]);
  // A rest day (v0.650): the plan's Rest or Rest / skip pressed. The card reads
  // "Rest day!", or "Complete for today!" when a skipped day got something else.
  const restToday = await workoutRestFor(id, today);
  const pausedTile = await tilePause(id, today);
  // Started but not finished (v0.716): what's left, for the workout card.
  const progressToday = restToday.rest ? null : await loadDayPlanProgress(id, today);
  const workoutLeft =
    progressToday && progressToday.logged && !progressToday.done ? progressToday.remaining : [];
  // Two or more workouts today (v0.745): "1 of 2 workouts"; a skipped one counts.
  const blocksToday = restToday.rest === "planned" ? null : await workoutBlocksFor(id, today);
  const dayExtras = blocksToday ? (workoutExtrasByDay.get(planWeekday(swaps, today)) ?? []) : [];
  const restDayToday = !blocksToday && restToday.rest != null && !(restToday.rest === "skipped" && restToday.extraLogged);
  // "Start a workout program?" for someone with no plan and nothing logged lately.
  const showInvite = await inviteFor(id);

  const rows = personRows(
    tasks,
    today,
    (dueISO) => workoutNames.get(planWeekday(swaps, dueISO)),
    await checkInfo(tasks),
    overdueWorkoutDays,
  );

  const overdue = rows.filter((r) => r.isOverdue);
  const todayRows = rows.filter((r) => !r.isOverdue && !r.stale);

  // School gets its own card, so keep it out of the general overdue list and the
  // per-category day sections.
  const schoolOverdue = overdue.filter((r) => r.category === "SCHOOL");
  const schoolToday = todayRows.filter((r) => r.category === "SCHOOL");

  // The greeting card's chips and ring (v0.799; school left out, as before).
  const catBars = ORDER.map((category) => {
        const items = rows.filter(
          (r) =>
            r.category === category &&
            r.status !== "SKIPPED" &&
            !r.stale &&
            r.category !== "SCHOOL",
        );
        const total = items.length;
        const complete = items.filter((r) => r.status === "COMPLETE").length;
        const overdueN = items.filter((r) => r.isOverdue).length;
        return {
          category,
          total,
          complete,
          overdue: overdueN,
          percent: total ? Math.round((complete / total) * 100) : 0,
        };
      }).filter((c) => c.total > 0 || c.overdue > 0);

  // This page is the home on a personal device, so it also carries the
  // up-for-grabs / always-open chores, the reminder lines, and the schedule
  // that otherwise live on the shared dashboard.
  let home: {
    openTasks: Awaited<ReturnType<typeof loadOpenTasks>>;
    alwaysOpen: Awaited<ReturnType<typeof loadAlwaysOpenChores>>;
    roster: { id: string; name: string; color: string }[];
    schedule: Awaited<ReturnType<typeof loadDaySchedule>>;
  } | null = null;
  if (onPersonalDevice) {
    // The same chores loaded above (0.878.0), not read a second time.
    const openTasks = choreOpenTasks;
    const alwaysOpen = choreAlwaysOpen;
    const [roster, schedule] =
      await Promise.all([
        prisma.user.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, name: true, color: true },
        }),
        loadDaySchedule(scheduleDay),
      ]);
    home = { openTasks, alwaysOpen, roster, schedule };
  }
  // What's waiting on this person (v0.838), on any device: the Action items
  // tile, last in the grid (v0.854).
  const actionItems = await loadActionItemsFor(id, today);

  const byDate = (a: (typeof rows)[number], b: (typeof rows)[number]) => a.dueDateISO.localeCompare(b.dueDateISO);
  // Overdue work sits with its own area, oldest first, ahead of today's.
  const catOverdue = (c: string) => overdue.filter((r) => r.category === c).sort(byDate);
  const catToday = (c: string) => todayRows.filter((r) => r.category === c);
  const catRows = (c: string) => [...catOverdue(c), ...catToday(c)];
  const lines = (c: string) =>
    catRows(c).map((r) => ({
      id: r.id,
      title: r.title,
      sub: r.subtitle ?? null,
      done: r.status === "COMPLETE",
      late: r.isOverdue,
      dueISO: r.dueDateISO,
    }));

  const todayEx = catToday("EXERCISE");
  const overdueEx = catOverdue("EXERCISE");
  const exCard = blocksToday ? workoutCard(blocksToday.items, todayEx[0]?.title ?? null, dayExtras) : null;

  // The areas as tiles (v0.799), in the app's order: Bible, Reading, Chores,
  // School, Workouts, then Tasks and the rest.
  const tiles: React.ReactNode[] = [];
  if (catRows("BIBLE").length > 0 || personalToday) {
    // A summary tile (v0.829); Today's reading is where they're ticked.
    const famToday = catToday("BIBLE")[0];
    tiles.push(
      <BibleTile
        key="bible"
        icon={<BibleIcon className="h-[18px] w-[18px]" />}
        color={CATEGORY_COLORS.BIBLE}
        href={`/person/${id}/bible`}
        family={famToday ? { passage: famToday.title, done: famToday.status === "COMPLETE" } : null}
        late={catOverdue("BIBLE").filter((r) => r.status !== "COMPLETE").length}
        personal={personalToday ? { passage: personalToday.passage, read: personalToday.read } : null}
      />,
    );
  }
  // v0.872: books being read without a goal keep the tile, with how far through.
  if (readingProgress.length > 0 || openBooks.length > 0) {
    tiles.push(
      <HomeTile key="reading" icon={<BookIcon className="h-[18px] w-[18px]" />} color="#0891b2" label="Reading" href={`/reading?person=${id}`}>
        {readingProgress.slice(0, 3).map((r) => {
          // This stretch's share read, as the bar and a % (v0.829.2); once a
          // goal date is missed, how far behind, in red. Pages a day is on the
          // Reading page.
          const p = r.pace;
          const late = !!p?.missedDue;
          const color = late ? "#b91c1c" : "#0891b2";
          return (
            <span key={r.bookId} className="block">
              <span className="block truncate text-sm font-medium">{r.title}</span>
              <span className="mt-1 flex items-center gap-2">
                <span className="relative h-1.5 flex-1 rounded-full bg-hairline">
                  <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${p ? p.barPct : Math.max(0, Math.min(100, r.pct))}%`, backgroundColor: color }} />
                </span>
                <span className={`tabular w-16 shrink-0 text-right text-xs ${late ? "font-semibold text-red-700" : "text-muted"}`}>
                  {p ? (late ? `${p.behind} behind` : `${p.barPct}%`) : `${r.pct}%`}
                </span>
              </span>
            </span>
          );
        })}
        {openBooks.slice(0, Math.max(0, 3 - readingProgress.length)).map((b) => (
          <span key={b.bookId} className="block">
            <span className="block truncate text-sm font-medium">{b.title}</span>
            <span className="mt-1 flex items-center gap-2">
              <span className="relative h-1.5 flex-1 rounded-full bg-hairline">
                <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${b.pct}%`, backgroundColor: "#94a3b8" }} />
              </span>
              <span className="tabular w-16 shrink-0 text-right text-xs text-muted">{b.pct}%</span>
            </span>
          </span>
        ))}
      </HomeTile>,
    );
  }
  if (catRows("CHORE").length > 0 || getAhead.length > 0 || choreOpenTasks.length > 0 || choreAlwaysOpen.length > 0 || choresDone > 0) {
    tiles.push(
      <ChoresTile
        key="chore"
        overdue={catOverdue("CHORE")}
        today={catToday("CHORE")}
        openTitles={choreOpenTasks.filter((t) => !(t.isShared && t.furthestBehind)).map((t) => t.title)}
        turnTitles={choreOpenTasks.filter((t) => t.isShared && t.furthestBehind).map((t) => t.title)}
        badges={choreBadges}
        doneToday={choresDone}
        href={`/person/${id}/chores`}
      />,
    );
  }
  if (schoolOverdue.length > 0 || schoolToday.length > 0 || schoolProgress.progress.length > 0 || schoolAhead.length > 0) {
    tiles.push(
      <SchoolTile key="school" overdue={schoolOverdue} today={schoolToday} href={`/person/${id}/school`} />,
    );
  }
  if (todayEx.length > 0 || overdueEx.length > 0 || restToday.rest != null || blocksToday || pausedTile) {
    tiles.push(
      <WorkoutTile
        key="exercise"
        href={`/person/${id}/workouts`}
        names={restToday.rest ? [] : todayEx.filter((r) => r.status !== "COMPLETE").map((r) => r.title)}
        card={exCard}
        blocks={blocksToday}
        remaining={workoutLeft}
        restDay={restDayToday}
        paused={todayEx.length === 0 && !blocksToday ? pausedTile : null}
        overdueCount={overdueWorkoutDays.length}
        // Same rule as the phone's tile: today's workout is complete (or
        // something else logged on a skipped day) and nothing is overdue.
        completeForToday={
          !restDayToday &&
          overdueWorkoutDays.length === 0 &&
          (blocksToday
            ? blocksToday.done === blocksToday.total
            : (restToday.rest === "skipped" && restToday.extraLogged) ||
              (todayEx.length > 0 && todayEx.every((r) => r.status === "COMPLETE")))
        }
      />,
    );
  }
  // Tasks (v0.839): late, today, then upcoming, the same as the app's tile.
  {
    const minuteOf = new Map(tasks.map((t) => [t.id, t.dueMinute ?? null]));
    const toLine = (r: (typeof rows)[number]) => ({
      id: r.id,
      title: r.title,
      dueISO: r.dueDateISO,
      dueMinute: minuteOf.get(r.id) ?? null,
      done: r.status === "COMPLETE",
      late: r.isOverdue,
    });
    const lateLines = catOverdue("OTHER").map(toLine);
    const todayLines = catToday("OTHER").map(toLine);
    if (lateLines.length > 0 || todayLines.length > 0 || upcomingTasks.total > 0) {
      tiles.push(
        <TasksTile
          key="OTHER"
          icon={<TasksIcon className="h-[18px] w-[18px]" />}
          color={CATEGORY_COLORS.OTHER}
          late={lateLines}
          today={todayLines}
          upcoming={upcomingTasks.items.map((u) => ({ ...u, done: false, late: false }))}
          upcomingTotal={upcomingTasks.total}
          todayISO={today}
          href={`/person/${id}/tasks`}
        />,
      );
    }
  }
  for (const c of ["WORK", "APPOINTMENT"] as const) {
    if (catRows(c).length === 0) continue;
    const cfg = CAT_ICON[c];
    tiles.push(
      <ListTile
        key={c}
        icon={<cfg.Icon className="h-[18px] w-[18px]" />}
        color={CATEGORY_COLORS[c]}
        label={c === "WORK" ? "Tasks" : CATEGORY_LABELS[c]}
        href={`/person/${id}/tasks`}
        lines={lines(c)}
      />,
    );
  }
  // Last, and always there (v0.854, as the app): its page also holds Go shopping.
  tiles.push(<ActionItemsTile key="actions" items={actionItems} today={today} personId={id} />);

  const levelChips = progress ? (
    <>
      <span className="tabular inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-xs font-semibold">
        <StarIcon className="h-3.5 w-3.5 text-accent" />
        Level {progress.level.level} &middot; {fmtGrowth(progress.monthlyCredit)}/{monthTarget} days
      </span>
      {progress.currentStreak > 0 && (
        <span
          className="tabular inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-xs font-semibold text-orange-600"
          title={progress.longestStreak > progress.currentStreak ? `Best streak: ${progress.longestStreak} days` : "Days in a row with everything done"}
        >
          <FlameIcon className="h-3.5 w-3.5" />
          {progress.currentStreak}
        </span>
      )}
    </>
  ) : null;


  // A holiday's greeting (v0.897); on their birthday, theirs (0.916.0).
  const holidayGreeting = await greetingForPerson(person.id, today);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-4">
          <GreetingCard
            holiday={holidayGreeting}
            person={{
              id: person.id,
              name: person.displayName ?? person.name,
              color: person.color,
              avatarPath: person.avatarPath,
              avatarPosition: person.avatarPosition,
            }}
            dateLabel={formatLong(today).replace(/, \d{4}$/, "")}
            bars={workoutBar(
              catBars,
              blocksToday ? { done: blocksToday.done, total: blocksToday.total } : null,
              (total, complete, overdue) => ({ category: "EXERCISE" as (typeof ORDER)[number], total, complete, overdue, percent: total ? Math.round((complete / total) * 100) : 0 }),
              ORDER,
            )}
            extra={levelChips}
          />

          {activePause && (
            <div className="flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-4">
              <MoonIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="font-display text-sm font-semibold text-accent">Paused for {activePause.name}</p>
                <p className="mt-0.5 text-sm text-muted">
                  Chores and workouts are off while you&rsquo;re away. They pick back up the day after the break ends.
                </p>
              </div>
            </div>
          )}

          {tiles.length === 0 ? (
            <Card className="p-6 text-sm text-muted">Nothing scheduled today.</Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">{tiles}</div>
          )}

          {showInvite && <ProgramCard userId={id} inviteOnly />}
        </div>

        {/* The right column (v0.803): the character, large; the family goal as
            a small tile; today's schedule on a personal device. */}
        <aside className="min-w-0 space-y-4">
          {progress && !onPersonalDevice && (
            <div className="flex flex-col items-center">
              <Companion companion={progress.companion} colorHex={progress.companionColor} size="lg" />
              {progress.companion.eggReady && <HatchControls userId={person.id} phase={progress.companion.phase} />}
            </div>
          )}
          <Suspense fallback={null}>
            <FamilyGoalTile />
          </Suspense>
          {home && (
            <div className="lg:h-[28rem]">
              <ScheduleCard
                events={[...home.schedule.allDay, ...home.schedule.timed]}
                title={scheduleDay === today ? "Today's schedule" : "Schedule"}
                dateLabel={formatLong(scheduleDay).replace(/, \d{4}$/, "")}
                prevHref={`/person/${id}?day=${addDays(scheduleDay, -1)}`}
                nextHref={`/person/${id}?day=${addDays(scheduleDay, 1)}`}
                todayHref={scheduleDay === today ? undefined : `/person/${id}`}
              />
            </div>
          )}
        </aside>
      </div>
      <AddTaskFab people={[{ id: person.id, name: person.name, color: person.color }]} defaultUserId={person.id} defaultDate={today} />
    </main>
  );
}
