import type { NextRequest } from "next/server";
import { familyWodDay } from "@/lib/workouts/family-wod-run";
import { planDow, swapsFor } from "@/lib/workouts/day-swap-run";
import { swapName } from "@/lib/workouts/day-swap";
import { soreSpotsFor } from "@/lib/workouts/sore-run";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import {
  loadTodayPlannedWorkouts,
  loadOverdueWorkoutDays,
  loadDayLogState,
  programDayTitle,
  loadWeekStrip,
  type TodayPlanned,
  pausedLine, dayProgramBlocks } from "@/lib/queries/workout-log";
import { dayHeadline, dayTitle, daySections } from "@/lib/workouts/blocks";
import { asDayWorkout } from "@/lib/workouts/as-day-workout";
import { dayOfWeek, todayISO } from "@/lib/dates";
import { orderForDay } from "@/lib/workouts/day-order";
import { cardioDay, simplePlansFor } from "@/lib/workouts/cardio-run";
import { conditioningFor } from "@/lib/workouts/conditioning-run";
import { benchmarkFor, conditioningOnDay, pickPlansFor } from "@/lib/workouts/wod-run";
import { hittDay } from "@/lib/workouts/hitt-run";
import { dayProgramInfo } from "@/lib/workouts/program-run";
import { dayLightFactor, daySuggestionFor } from "@/lib/workouts/suggest-run";
import { adjustView } from "@/lib/workouts/adjust-run";
import { sportDayView } from "@/lib/workouts/warmup-run";
import { sportsForDay } from "@/lib/sport/day";
import { workoutTimeFor } from "@/lib/workouts/workout-time";
import { extraSimplePlans } from "@/lib/workouts/day-extras-run";
import { liftMoreFor } from "@/lib/workouts/extra-lifts-run";
import { finishedLateOn, loggedLateOn } from "@/lib/workouts/late-cards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Today's planned workout (e.g. "Legs") with its movements to log. `loggable`
 *  is false when nothing is planned today — the client falls back to the
 *  day-level worked-out/rest actions. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;

  const date = req.nextUrl.searchParams.get("date") ?? todayISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return apiError("validation", "date must be YYYY-MM-DD.");
  }

  const userId = authed.device.person.id;
  const today = todayISO();
  // The day's isometric extras (v0.667) are cards like any plan entry.
  const workouts = await loadTodayPlannedWorkouts(userId, date, { withExtras: true });
  // What today's adjustment drops stays off the phone's day too (v0.658).
  const adjusted = await adjustView(userId, date);
  const gone = new Set(adjusted?.dropped.plans ?? []);
  const kept = <T extends { plannedWorkoutId: string }>(list: T[]) => list.filter((x) => !gone.has(x.plannedWorkoutId));
  const order = await orderForDay(userId, await planDow(userId, date));
  const overdue = date === today ? await loadOverdueWorkoutDays(userId, date) : [];
  // A late workout finished on this day (0.923.0 today; any day since
  // 0.924.0): no longer late, but listed on the day it was done, its page
  // with everything on it, Lift more's lifts included.
  const lateDoneDates = (await finishedLateOn(userId, date)).filter((d) => !overdue.some((o) => o.date === d));
  // This day's own workout, logged late on these days (0.924.0).
  const lateOn = date < today ? await loggedLateOn(userId, date) : [];
  const lateDone = await Promise.all(
    lateDoneDates.map(async (d) => ({
      date: d,
      workouts: (await loadTodayPlannedWorkouts(userId, d, { withExtras: true })).filter((w) => w.exercises.length > 0),
    })),
  );

  // Every-set logging (v0.608): each movement carries its day's sets in a few
  // words and its last time, and the day its title and week strip. All
  // additive, so an older app reads exactly what it did before.
  let dayState: Awaited<ReturnType<typeof loadDayLogState>> | null = null;
  const lateStates = new Map<string, Awaited<ReturnType<typeof loadDayLogState>>>();
  const withSets = async (dayISO: string, list: NonNullable<TodayPlanned>[]) => {
    const st = await loadDayLogState(userId, dayISO, list);
    if (dayISO === date) dayState = st;
    else lateStates.set(dayISO, st);
    return list.map((w) => ({
      ...w,
      exercises: w.exercises.map((e) => {
        // A repeat of an earlier card's movement (v0.736) carries none of its sets.
        if (e.repeatOf) return e;
        const m = e.poolExerciseId ? st.movements[e.poolExerciseId] : undefined;
        // A monthly-test movement's last time is the last test (v0.707).
        const isTest = !!e.poolExerciseId && (w.coreTests ?? []).includes(e.poolExerciseId);
        return m ? { ...e, setCount: m.setCount, summary: m.summary, last: isTest ? m.lastTest : m.last } : e;
      }),
    }));
  };
  const lateWarmups = async (d: string) => (await simplePlansFor(userId, d)).filter((p) => p.category !== "CARDIO");
  // Its day's cardio (0.924.0), done when any cardio covered it.
  const lateCardio = async (d: string) => (await simplePlansFor(userId, d)).filter((p) => p.category === "CARDIO");
  const [dayWorkouts, overdueDays, strip, lateDoneDays] = await Promise.all([
    withSets(date, workouts),
    // A late workout opened today brings its day's warm-up along (0.921.0):
    // that day's Warm-up, Mobility and Stretching, ticked for that day.
    Promise.all(
      overdue.map(async (o) => ({
        ...o,
        workouts: await withSets(o.date, o.workouts),
        warmups: await lateWarmups(o.date),
        cardio: await lateCardio(o.date),
      })),
    ),
    loadWeekStrip(userId, today),
    Promise.all(lateDone.map(async (o) => ({ ...o, workouts: await withSets(o.date, o.workouts), warmups: await lateWarmups(o.date), cardio: await lateCardio(o.date) }))),
  ]);
  // Lift more on each (0.923.0): that day's lifts decide; it adds to that day.
  const withLiftMore = <T extends { date: string }>(list: T[]) =>
    Promise.all(
      list.map(async (o) => {
        const st = lateStates.get(o.date);
        return { ...o, liftMore: st ? await liftMoreFor(userId, o.date, st) : null };
      }),
    );
  const lateDoneOut = await withLiftMore(lateDoneDays);
  // A late day with its lifts done but cardio still open is still late: Lift
  // more shows on it too (0.924.0), the same as on the web.
  const overdueOut = await withLiftMore(overdueDays);
  const program = await dayProgramInfo(userId, date);
  // Two programs that day (v0.749): each its own workout.
  const programBlocks = await dayProgramBlocks(userId, date);
  return apiOk({
    date,
    loggable: dayWorkouts.length > 0,
    // All of the day's planned workouts (Core, Arms, ...).
    workouts: dayWorkouts,
    // Past days whose workout is still pending, each with its own plan.
    overdue: overdueOut,
    // Days this day's own workout was logged late on (0.924.0).
    loggedLateOn: lateOn,
    // Late workouts finished today (0.923.0), each as an overdue day plus
    // `liftMore` (LiftMore or null). Older apps ignore it.
    lateDone: lateDoneOut,
    // On a program day the program and its main lift, as on the home card
    // (v0.626), or on a past day what was logged in it ("5/3/1 · Legs",
    // v0.627); else the kinds of work (v0.625); else what was logged.
    title: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.restPlanned
      ? "Rest day"
      : (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.programTitle ??
      ((program
        ? await programDayTitle(userId, date, program.name)
        : // Its muscle groups ("Arms"), the kind ("Strength") only without one (0.892.1).
          ((sec) => dayTitle(sec) || dayHeadline(sec))(daySections(dayWorkouts.filter((w) => !w.extra).map(asDayWorkout), order))) ||
        ((dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.loggedTitle ?? "")),
    strip: { today, days: strip.days, overdue: strip.overdue },
    // The program and its week on this day (v0.611); null without one.
    program,
    programBlocks,
    // The day's suggestion card and a lighter day, if chosen (v0.612).
    suggestion: await daySuggestionFor(userId, date),
    light: await dayLightFactor(userId, date),
    // v0.675: areas marked sore — Adjust today opens Hurt on the first.
    sore: (await soreSpotsFor(userId)).map((s) => s.area),
    // v0.678: "Workouts paused · Sick through Fri, Nov 14", or null.
    paused: await pausedLine(userId, date),
    // v0.677: the weekday this day traded plans with this week, or null.
    swappedWith: swapName(await swapsFor(userId), date),
    // v0.658: today's adjustment — { mode, label, dropped } — or null.
    adjusted,
    // v0.662: a sport on the calendar — { label, forSport, routine } — or null.
    // Its warm-up is on the sport's own page since v0.744 (forSport is false).
    sportDay: await sportDayView(userId, date),
    // v0.744: the day's sport events, each its own workout (sport/day.ts
    // DaySport), and when the planned workout is done ({ time, usual,
    // changed }, minutes from midnight or null).
    sports: await sportsForDay(userId, date),
    workoutTime: await workoutTimeFor(userId, date),
    // v0.615: the person's section order for this weekday; the day's Warm-up
    // and Cardio plans (no movements, so not in `workouts`); and the day's
    // cardio, Concept2 rows included, each with how it felt.
    order,
    simple: [...kept(await simplePlansFor(userId, date)), ...(await extraSimplePlans(userId, date))],
    cardio: await cardioDay(userId, date),
    // v0.616: the day's planned conditioning workouts, with what the timer
    // needs and the results to beat.
    conditioning: kept(await conditioningFor(userId, date)),
    // v0.679: the day's family WOD — the workout, who's in, the board, and
    // `plan` (a conditioning card, id "fwod_<id>") when the person is in it.
    familyWod: await familyWodDay(userId, date, await conditioningFor(userId, date)),
    // v0.617: Conditioning plans picked on the day (done by any conditioning
    // that day, with what was logged) and the monthly benchmark (OFFER or
    // SUGGEST, or null). Each conditioning plan also carries `about`,
    // `scaled` and the person's starting `version`.
    picks: kept(await pickPlansFor(userId, date)),
    // v0.902: USMC HITT entries, each with its card's title; the session is
    // GET/POST /api/v1/workouts/hitt.
    hitt: await hittDay(userId, date),
    // v0.903: Lift more — once the day's lifting is done, { group, groups:
    // [{ group, label, lifts: [{ id, name, scheme }] }] } (its group first),
    // or null. POST /api/v1/workouts/lift-more adds them to the day.
    liftMore: dayState ? await liftMoreFor(userId, date, dayState as Awaited<ReturnType<typeof loadDayLogState>>) : null,
    // v0.619: every conditioning result that day, for one-offs added to it.
    conditioningDone: await conditioningOnDay(userId, date),
    benchmark: await benchmarkFor(userId, date),
    // v0.623: what was logged that day outside its plans (an older plan, a
    // one-off), so a past day shows what was done; and whether anything was.
    loggedOther: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.loggedOther ?? [],
    // Program lifts done together (v0.894): the app opens them as one screen.
    flows: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.flows ?? [],
    // v0.813: walks, runs, rucks and hikes tracked in the app, listed with the day's workouts.
    tracked: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.tracked ?? [],
    loggedAny: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.loggedAny ?? false,
    // v0.624: the day was marked a rest day.
    rested: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.rested ?? false,
    // v0.646: the plan makes this weekday a rest day; `loggedOther` then lists
    // rows and conditioning too.
    restPlanned: (dayState as Awaited<ReturnType<typeof loadDayLogState>> | null)?.restPlanned ?? false,
  });
}

