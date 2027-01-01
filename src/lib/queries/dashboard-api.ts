import { tilePause } from "@/lib/workouts/pause-run";
import { checkInfo } from "@/lib/tasks/check-tasks";
import { loadUpcomingTasks, type UpcomingTask } from "@/lib/queries/upcoming-tasks";
import { pendingSportPrompts } from "@/lib/workouts/generate";
import { loadActionItemsFor } from "@/lib/queries/action-items";
import { swapsFor } from "@/lib/workouts/day-swap-run";
import { planWeekday } from "@/lib/workouts/day-swap";
import "server-only";
import { Category, TaskStatus } from "@/generated/prisma/client";
import { loadPersonDay } from "@/lib/queries/overview";
import { loadWorkoutLines } from "@/lib/queries/workouts";
import { sportLabels } from "@/lib/workouts/history-run";
import { workoutBar, workoutCard as buildWorkoutCard, type WorkoutCard } from "@/lib/workouts/day-card";
import { loadDayPlanProgress, loadOverdueWorkoutDates,
  workoutBlocksFor, workoutRestFor } from "@/lib/queries/workout-log";
import { loadOpenBooks, loadReadingProgress, type OpenBook, type ReadingProgress } from "@/lib/queries/reading";
import { SCHOOL_TYPE_LABEL } from "@/lib/school";
import { CATEGORY_LABELS } from "@/lib/colors";
import { dayOfWeek, formatDueShort, fromDateColumn } from "@/lib/dates";
import { generateChores } from "@/lib/chores/generate";
import { generateRecurringTasks } from "@/lib/tasks/recurring";
import { generateAnytimeChores } from "@/lib/chores/anytime";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { generatePoolChores } from "@/lib/chores/pool";
import { generateReadingTasks } from "@/lib/bible/generate";
import { loadPersonalPlan } from "@/lib/queries/personal-plan";
import { loadOpenTasks } from "@/lib/queries/overview";
import { loadAlwaysOpenChores, loadChoreBadges, loadChoresDoneOn } from "@/lib/queries/chores-summary";
import { loadGetAhead } from "@/lib/queries/get-ahead";
import { loadSchoolProgress } from "@/lib/queries/school-card";
import { loadSchoolGetAhead } from "@/lib/queries/school-get-ahead";
import { loadDaySchedule } from "@/lib/queries/calendar";
import { pendingMoneyCount } from "@/lib/queries/money";
import { pendingBibleRewards } from "@/lib/bible-rewards";
import { rollPausedPlans } from "@/lib/school/plan-pause";

/**
 * The `/api/v1/dashboard` payload: the same "my day" the web personal view
 * (src/app/person/[id]/page.tsx) shows on a phone, reduced to a serializable
 * shape for the native client. Every derivation here — the row mapping, the
 * completion percent, the per-category bars, the grouping — mirrors that page so
 * the two clients agree. Scoring rules live on the server (school excluded from
 * the percent and bars, etc.); the client only renders what it's handed.
 *
 * Deliberately phase 1: chores/reading/exercise/school/etc. as a grouped
 * checklist with per-category bars. Workout prompts appear but aren't tappable
 * (they need the multi-step logger, a later increment); the shared-dashboard
 * extras (claimable pool, schedule, reminders, companion, progression) are also
 * later phases.
 */

// Same order the personal page reads the day in.
const ORDER: Category[] = [
  Category.BIBLE,
  Category.CHORE,
  Category.SCHOOL,
  Category.EXERCISE,
  Category.WORK,
  Category.APPOINTMENT,
  Category.OTHER,
];

export type ApiTask = {
  id: string;
  title: string;
  category: Category;
  status: string;
  dueDate: string;
  subtitle: string | null;
  isOverdue: boolean;
  stale: boolean;
  /** The day it was FIRST scheduled for, when it has since been moved. Null
   *  otherwise. Lets a client say "ahead of" rather than just showing a date. */
  originalDue: string | null;
  /** Generated from a chore — a parent removes it from the Chores page. */
  locked: boolean;
  /** A workout prompt: shown, but completed via the workout logger, not a tap. */
  isWorkout: boolean;
  /** Whether the client may complete/uncomplete it with a tap. */
  completable: boolean;
  test: { score: number | null; scoreMax: number } | null;
  /** Due time, minutes after midnight (v0.839); null = any time that day. */
  dueMinute: number | null;
  /** A check-and-replace task (0.918.0): `last` has only Replaced. */
  check?: { last: boolean; lastReplaced?: string; replaceBy?: string; early: boolean };
};

export type ApiCategoryBar = {
  category: Category;
  label: string;
  total: number;
  complete: number;
  overdue: number;
  percent: number;
};

export type ApiDashboard = {
  date: string;
  percent: number | null;
  /** Admin only (else null): household money needing attention, driving the
   *  home banner. `pendingApprovals` = transactions awaiting a mark;
   *  `rewardMonths` = Bible-reward months ready to grant. Review opens Money. */
  money?: { pendingApprovals: number; rewardMonths: number } | null;
  categories: ApiCategoryBar[];
  overdue: ApiTask[];
  /** Count of overdue workouts by the scheduled-workout rule (a scheduled
   *  workout whose exercises weren\u2019t logged) \u2014 matches the log screen, unlike
   *  the task-status overdue above. Drives the home Workouts button. */
  workoutOverdue: number;
  /** v0.650: the day is a rest day — "planned" (the plan's Rest) or "skipped"
   *  (Rest / skip pressed) — and whether anything else was logged. The home
   *  Workouts card then reads "Rest day!" (or "Complete for today!" for a
   *  skipped day with something else logged). */
  workoutRest: "planned" | "skipped" | null;
  workoutExtraLogged: boolean;
  /** Once the day's workout is started and not finished (v0.716): what's left,
   *  by movement or plan name ("EZ bar skull crusher", "Warm-up"). Null before
   *  it starts, when it's done, and on other days. */
  workoutRemaining: string[] | null;
  /** v0.745: with two or more workouts on the day (the planned one and each
   *  sport event), how many are done or skipped. Null otherwise. */
  workoutBlocks: { done: number; total: number } | null;
  /** The home tile (v0.798): each workout by name with its done state, and
   *  the kinds the plan covers ("Core · Cardio · Isometric"). Null with
   *  fewer than two workouts. */
  workoutCard: WorkoutCard | null;
  /** Per-book reading-goal progress for the Book reading home section. */
  reading: ReadingProgress[];
  /** v0.872: books being read with no open goal; the tile shows them too. */
  readingBooks: OpenBook[];
  groups: { category: Category; label: string; items: ApiTask[] }[];
  /** The person's own reading-plan entry for the day, shown in the Bible group
   *  as "Personal bible reading" and toggled via /reading/mark. Null when they
   *  have no personal plan or no reading due today. */
  personalReading: { passage: string; read: boolean } | null;
  /** "Did you do X?" prompts for finished sport events today (this person only). */
  sportPrompts: { eventId: string; title: string; dateISO: string }[];
  /** Action items (v0.838), with sportPrompts and money above: "after class"
   *  questions, a shopping run in progress, a new school term (admins), and
   *  the count the tile shows. */
  classPrompts?: { classId: string; className: string; dateISO: string; whenLabel: string }[];
  shoppingTrips?: { storeId: string; storeName: string; got: number; total: number }[];
  /** v0.856: stores with no trip under way and how many lines are on each list. */
  shoppingStores?: { storeId: string; storeName: string; count: number }[];
  /** v0.858: a parent: the Action items tile always shows its Shopping lists row. */
  shoppingPinned?: boolean;
  /** v0.870: someone else's shopping run under way, for the Action items page. */
  shoppingOthers?: { storeId: string; storeName: string; shopperName: string; got: number; total: number }[];
  rollover?: { fromTermName: string | null } | null;
  /** v0.875: Plan what's next for the person's program ("plan": its last
   *  week, nothing planned; "done": ended, waiting; continuing: raises left). */
  programPlan?: { name: string; endsOn: string; state: "plan" | "done"; continuing: boolean } | null;
  actionCount?: number;
  /** The family reward waiting on a parent (v0.851): open the goal page. */
  familyReward?: import("@/lib/queries/action-items").RewardItem | null;
  /** Tasks due after today (v0.839), for the Tasks tile: a repeating task
   *  once, at its next date. `upcomingTaskCount` counts them all. */
  upcomingTasks?: UpcomingTask[];
  upcomingTaskCount?: number;
  /** A paused workout day (v0.841), for the grey Workouts tile. */
  workoutPause?: { title: string; note: string | null } | null;
  /** Upcoming chores this person is next up for and can do early for a bonus. */
  getAhead: { taskId: string; title: string; dueDateISO: string; bonus: number }[];
  school: {
    targetISO: string | null;
    progress: {
      className: string; subject: string | null; color: string | null;
      finishISO: string | null; remaining: number; onTrack: boolean;
      pace: "ahead" | "behind" | null; catchUpRate: number | null; catchUpDays: number | null;
      paused: boolean; done: number; total: number; // v0.703: a paused class (no schedule)
    }[];
    getAhead: { subject: string; items: { taskId: string; title: string; dueISO: string }[] }[];
  } | null;
  /** Household chores anyone can take today (chores only — never other
   *  categories). Claimed for the enrolled person via /chores/claim. */
  upForGrabs: {
    id: string;
    title: string;
    isShared: boolean;
    releasedByName: string;
    isOverdue: boolean;
    dueDate: string;
    lastDoneISO: string | null;
    intervalDays: number;
    furthestBehind: boolean;
  }[];
  /** Always-open chores, tap-to-complete for the enrolled person via
   *  /chores/always-open. `readyAtMs` set means it's on cooldown until then. */
  alwaysOpen: {
    id: string;
    title: string;
    readyAtMs: number | null;
    myCount: number;
    /** Its badge key (v0.842), so the count circle takes the badge's color. */
    icon: string | null;
  }[];
  /** Glyphs for chores this person completed today (one per icon, count for
   *  always-open repeats), shown after the Chores summary line. */
  choreBadges: { icon: string; count: number }[];
  /** Chores this person finished that day, up-for-grabs included (v0.904.5):
   *  the Chores tile turns green on a day with none assigned once it's > 0. */
  choresDoneToday: number;
  /** The whole household's events today ("Today's schedule"), all-day first then
   *  by start. Empty unless `date` is today. */
  schedule: {
    title: string;
    allDay: boolean;
    timeLabel: string;
    startMin: number;
    color: string;
    ownerName: string;
    location: string | null;
    /** v0.852: a family reward's event (gold trophy). */
    reward?: boolean;
    /** v0.852: covers the whole household (show "Everyone"). */
    everyone?: boolean;
  }[];
};

async function upcomingFor(userId: string, today: string) {
  const u = await loadUpcomingTasks(userId, today, 30);
  return { upcomingTasks: u.items, upcomingTaskCount: u.total };
}

/**
 * Self-heal today's tasks the way the personal page does, so a phone opening
 * before the wall tablet still sees a full day. Only ever runs for `today`.
 */
async function ensureGenerated(dayISO: string, today: string): Promise<void> {
  if (dayISO !== today) return;
  await generateChores(today);
  await generateRecurringTasks(today);
  await generateWorkoutTasks(today);
  await generatePoolChores(today);
  await generateReadingTasks(today);
  await generateAnytimeChores(today);
}

export async function loadApiDashboard(
  userId: string,
  dayISO: string,
  today: string,
  isAdmin = false,
): Promise<ApiDashboard> {
  await rollPausedPlans(); // paused classes never show as late (v0.702)
  await ensureGenerated(dayISO, today);
  const getAhead = dayISO === today ? await loadGetAhead(userId, today) : [];
  const [schoolProg, schoolAhead] = dayISO === today
    ? await Promise.all([loadSchoolProgress(userId), loadSchoolGetAhead(userId, today)])
    : [null, [] as Awaited<ReturnType<typeof loadSchoolGetAhead>>];

  const [tasks, { names: workoutNames, extras: workoutExtras }, daySchedule] = await Promise.all([
    loadPersonDay(userId, dayISO),
    // That day's names as hockey changed Goalie splits (v0.849); other days
    // read the same weekly names as before. Names and extras from one read
    // of the plan (0.878.0).
    loadWorkoutLines(userId, dayISO),
    loadDaySchedule(dayISO),
  ]);
  // The line under the home card's workout (v0.628): what else the day holds
  // besides the program's lifts (conditioning, cardio, a workout of one's own),
  // then a game on the calendar today by its kind and time ("Hockey game 7:30 PM").
  const games = [...daySchedule.allDay, ...daySchedule.timed].filter(
    (e) => e.attendees.some((a) => a.state !== "") && (e.ownerId === userId || e.memberIds.includes(userId)),
  );
  const gameKinds = await sportLabels(games.map((e) => e.eventId));
  const gameLines = games
    .sort((a, b) => a.startMin - b.startMin)
    .map((e) => [gameKinds.get(e.eventId) ?? e.title, e.allDay ? "" : e.timeLabel.split(/\s[–-]\s/)[0]].filter(Boolean).join(" "));
  // A day swapped this week (v0.677) is named after the plan it took.
  const swaps = await swapsFor(userId);
  const workoutLine = (dueISO: string) =>
    [...(workoutExtras.get(planWeekday(swaps, dueISO)) ?? []), ...(dueISO === dayISO ? gameLines : [])].join(" \u00b7 ") || null;

  // Check-and-replace tasks' lines (0.918.0).
  const checks = await checkInfo(tasks);
  // A workout prompt is late only when its day is (0.924.0): the same list
  // Workouts shows, so the chip, the rows and the log screen agree.
  const lateWorkoutDays = new Set(await loadOverdueWorkoutDates(userId, today));
  const rows: ApiTask[] = tasks.map((t) => {
    const dueISO = fromDateColumn(t.dueDate);
    const isWorkout =
      t.category === Category.EXERCISE &&
      (t.generatedFrom ?? "").startsWith("workout:");
    const title = isWorkout
      ? (workoutNames.get(planWeekday(swaps, dueISO)) ?? t.title)
      : t.title;

    const sw = t.schoolWork;
    // Same wording as the web, built from the same two dates, so a lesson pulled
    // forward reads identically on a phone and on the dashboard.
    const originalISO = t.originalDueDate ? fromDateColumn(t.originalDueDate) : null;
    const moved =
      originalISO && originalISO !== dueISO
        ? dueISO < originalISO
          ? `ahead of ${formatDueShort(originalISO)}`
          : `moved from ${formatDueShort(originalISO)}`
        : null;
    const ck = checks.get(t.id);
    const subtitle = ck
      ? ck.line
      : isWorkout
      ? workoutLine(dueISO)
      : t.category === Category.SCHOOL && sw
        ? [
            sw.class?.name ?? sw.subject,
            SCHOOL_TYPE_LABEL[sw.type],
            `due ${formatDueShort(dueISO)}`,
            moved,
          ]
            .filter(Boolean)
            .join(" · ")
        : null;

    const isOverdue = isWorkout
      ? lateWorkoutDays.has(dueISO) && !t.stale
      : (t.lateAfter ? today > fromDateColumn(t.lateAfter) : dueISO < today) &&
        t.status === TaskStatus.PENDING &&
        !t.stale;

    return {
      id: t.id,
      title,
      category: t.category,
      status: t.status as string,
      dueDate: dueISO,
      subtitle,
      isOverdue,
      stale: t.stale,
      originalDue: originalISO,
      locked: Boolean(t.choreId),
      isWorkout,
      completable: !isWorkout && !t.stale,
      dueMinute: t.dueMinute ?? null,
      // Tapping a check task opens its dates (0.931.0), it doesn't tick it.
      ...(ck && t.status !== TaskStatus.COMPLETE
        ? { check: { last: ck.last, lastReplaced: ck.lastReplaced, replaceBy: ck.replaceBy, early: ck.early ?? false } }
        : {}),
      test:
        t.category === Category.SCHOOL && sw?.type === "TEST"
          ? { score: sw.score ?? null, scoreMax: sw.scoreMax ?? 100 }
          : null,
    };
  });

  // Overall percent and per-category bars: skipped/stale excluded — identical
  // to the personal page's header and bars (school counts, per the scoring
  // rework).
  const counted = rows.filter(
    (r) => r.status !== "SKIPPED" && !r.stale,
  );
  const done = counted.filter((r) => r.status === "COMPLETE").length;
  const percent = counted.length
    ? Math.round((done / counted.length) * 100)
    : null;

  let categories: ApiCategoryBar[] = ORDER.map((category) => {
    const items = rows.filter(
      (r) =>
        r.category === category &&
        r.status !== "SKIPPED" &&
        !r.stale,
    );
    const total = items.length;
    const complete = items.filter((r) => r.status === "COMPLETE").length;
    const overdue = items.filter((r) => r.isOverdue).length;
    return {
      category,
      label: CATEGORY_LABELS[category],
      total,
      complete,
      overdue,
      percent: total ? Math.round((complete / total) * 100) : 0,
    };
  }).filter((c) => c.total > 0);

  const overdue = rows.filter((r) => r.isOverdue);
  const todayRows = rows.filter((r) => !r.isOverdue && !r.stale);

  const groups = ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    items: todayRows.filter((r) => r.category === category),
  })).filter((g) => g.items.length > 0);

  const personalPlan = await loadPersonalPlan(userId);
  const personalDay = personalPlan?.days.find((d) => d.iso === dayISO) ?? null;
  const personalReading = personalDay
    ? { passage: personalDay.passage, read: personalDay.read }
    : null;

  // The day's schedule is a property of the DAY, not of "now": it is read-only
  // and already takes the date, so it is built for whatever day was asked for.
  // That matters because the app prefetches tomorrow while the server is up, and
  // a prefetched page with no schedule on it is the one gap a user would notice
  // on a morning when Kairos is down.
  const schedule: ApiDashboard["schedule"] = [...daySchedule.allDay, ...daySchedule.timed]
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.startMin - b.startMin)
    .map((e) => ({
      title: e.title,
      allDay: e.allDay,
      timeLabel: e.timeLabel,
      startMin: e.startMin,
      color: e.color,
      ownerName: e.whoLabel,
      location: e.location,
      notes: e.notes,
      didNotAttend: e.didNotAttend,
      attendees: e.attendees,
      reward: e.reward ?? false,
      everyone: e.everyone ?? false,
    }));

  // These two genuinely only mean something "now": a chore is up for grabs, or
  // an always-open chore is ready, as of today — not on a day that hasn't
  // arrived. They stay on today's board only.
  let upForGrabs: ApiDashboard["upForGrabs"] = [];
  let alwaysOpen: ApiDashboard["alwaysOpen"] = [];
  if (dayISO === today) {
    const [openTasks, alwaysOpenChores] = await Promise.all([
      loadOpenTasks(today, userId),
      loadAlwaysOpenChores(today, userId),
    ]);
    upForGrabs = openTasks
      .filter((t) => t.category === "CHORE")
      .map((t) => ({
        id: t.id,
        title: t.title,
        isShared: t.isShared,
        releasedByName: t.releasedByName,
        isOverdue: t.isOverdue,
        dueDate: t.dueDateISO,
        lastDoneISO: t.lastDoneISO,
        intervalDays: t.intervalDays,
        furthestBehind: t.furthestBehind,
      }));
    alwaysOpen = alwaysOpenChores.map((c) => ({
      id: c.id,
      title: c.title,
      readyAtMs: c.readyAtMs,
      myCount: c.byUser.find((u) => u.id === userId)?.count ?? 0,
      icon: c.icon,
    }));
  }

  const sportP = await pendingSportPrompts(dayISO);
  // Action items (v0.838): the same list as the web's tile.
  const actions = await loadActionItemsFor(userId, today);
  const sportPrompts = sportP
    .filter((p) => p.userId === userId)
    .map((p) => ({ eventId: p.eventId, title: p.title, dateISO: p.dateISO }));

  // Admin devices see the household money queue on their home banner, mirroring
  // the web MoneyReminder. Same counts for every admin, so acting clears it once.
  let money: ApiDashboard["money"] = null;
  if (isAdmin) {
    const [pendingApprovals, rewards] = await Promise.all([
      pendingMoneyCount(),
      // Judged against the REQUESTED day, not the server's today: which months
      // count as ended changes on the 1st, so a page prefetched on the 30th for
      // the 1st would otherwise miss rewards that become due that morning.
      pendingBibleRewards(dayISO),
    ]);
    money = { pendingApprovals, rewardMonths: rewards.count };
  }

  // Built for the requested day, so a prefetched tomorrow is a real page.
  // (`pendingMoneyCount` above has no date at all — a pending approval is a
  // pending approval; it is current state, not a property of a day.)
  const choreBadges = await loadChoreBadges(userId, dayISO);
  const choresDoneToday = await loadChoresDoneOn(userId, dayISO);
  const [reading, readingBooks] = await Promise.all([loadReadingProgress(userId, dayISO), loadOpenBooks(userId)]);
  // "Overdue" is measured against the real today by definition, so asking for a
  // future day must not invent a number for it.
  const workoutOverdue = dayISO === today ? lateWorkoutDays.size : 0;
  const restDay = await workoutRestFor(userId, dayISO);
  let workoutRemaining: string[] | null = null;
  if (dayISO === today && !restDay.rest) {
    const progress = await loadDayPlanProgress(userId, dayISO);
    if (progress.logged && !progress.done && progress.remaining.length > 0) workoutRemaining = progress.remaining;
  }
  const blocks = restDay.rest === "planned" ? null : await workoutBlocksFor(userId, dayISO);
  const workoutBlocks = blocks ? { done: blocks.done, total: blocks.total } : null;
  categories = workoutBar(
    categories,
    workoutBlocks,
    (total, complete, overdue) => ({
      category: "EXERCISE" as Category,
      label: CATEGORY_LABELS.EXERCISE,
      total,
      complete,
      overdue,
      percent: total ? Math.round((complete / total) * 100) : 0,
    }),
    ORDER,
  );
  let workoutCard: ApiDashboard["workoutCard"] = null;
  if (blocks) {
    const title = rows.find((r) => r.isWorkout && r.dueDate === dayISO)?.title ?? null;
    workoutCard = buildWorkoutCard(blocks.items, title, workoutExtras.get(planWeekday(swaps, dayISO)) ?? []);
  }

  return {
    date: dayISO,
    percent,
    money,
    categories,
    overdue,
    workoutOverdue,
    workoutRest: restDay.rest,
    workoutExtraLogged: restDay.extraLogged,
    workoutRemaining,
    workoutBlocks,
    workoutCard,
    reading,
    readingBooks,
    groups,
    personalReading,
    upForGrabs,
    alwaysOpen,
    choreBadges,
    choresDoneToday,
    ...(dayISO === today ? await upcomingFor(userId, today) : {}),
    workoutPause: dayISO === today ? await tilePause(userId, today) : null,
    getAhead: getAhead.map((c) => ({ taskId: c.taskId, title: c.title, dueDateISO: c.dueDateISO, bonus: c.bonus })),
    school: schoolProg
      ? {
          targetISO: schoolProg.targetISO,
          progress: schoolProg.progress.map((c) => ({
            className: c.className, subject: c.subject, color: c.color,
            finishISO: c.finishISO, remaining: c.remaining, onTrack: c.onTrack,
            pace: c.pace, catchUpRate: c.catchUp?.rate ?? null, catchUpDays: c.catchUp?.days ?? null,
            paused: c.paused, done: c.done, total: c.total,
          })),
          getAhead: schoolAhead.map((sub) => ({
            subject: sub.subject,
            items: sub.items.map((it) => ({ taskId: it.taskId, title: it.label, dueISO: it.dueISO })),
          })),
        }
      : null,
    schedule,
    sportPrompts,
    classPrompts: actions.classes.map((c) => ({ classId: c.classId, className: c.className, dateISO: c.dateISO, whenLabel: whenOf(c.dateISO, today) })),
    shoppingTrips: actions.trips.map((t) => ({ storeId: t.storeId, storeName: t.storeName, got: t.got, total: t.total })),
    shoppingStores: actions.stores ?? [],
    shoppingPinned: actions.shoppingPinned ?? false,
    shoppingOthers: actions.othersShopping ?? [],
    rollover: actions.rollover,
    programPlan: actions.program ?? null,
    actionCount: actions.total,
    familyReward: actions.reward,
  };
}

/** "Today", "Yesterday", the weekday this past week, else "Dec 30". */
function whenOf(iso: string, today: string): string {
  const diff = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`)) / 86_400_000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  return formatDueShort(iso);
}
