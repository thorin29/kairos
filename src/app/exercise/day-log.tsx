"use client";

import { DayWorkoutsList, LateWorkoutCards, SportPanel, orderBlocks, type DayBlock } from "./day-workouts";
import type { LateWorkoutCard } from "@/lib/workouts/late-cards";
import type { SwapOption } from "@/lib/workouts/day-swap-options";
import type { DaySport } from "@/lib/sport/day";
import { repeatsByPlan } from "@/lib/workouts/day-repeats";
import { useRouter } from "next/navigation";
import { planWeekday } from "@/lib/workouts/day-swap";
import { clockText as clockFromSeconds, secondsFromTyped } from "@/lib/workouts/clock-entry";
import { SidesTimer } from "./sides-timer";
import { PyramidTimer } from "./pyramid-timer";
import { IntervalTimer, type IntervalMove } from "./interval-timer";
import { HittCard, HittScreen } from "./hitt-screen";
import { parseScheme, type Scheme } from "@/lib/workouts/programs";
import { flowFor, flowOrder, type WorkoutFlow } from "@/lib/workouts/core-library";
import { DensityTimer } from "./density-timer";
import { pyramidSide, type PyramidMove } from "@/lib/workouts/pyramid";
import { useTimerSettings } from "./timer-kit";
import { STEP_BACK_EVENT } from "@/components/step-back-link";
import { PRIMARY_BTN, SECONDARY_BTN, SECONDARY_LG, SECONDARY_SM } from "./buttons";
import { LiftMoreCard } from "./lift-more";
import { Modal } from "./plan-file-panel";
import { AdjustTodayModal } from "./adjust-today";
import { SportEditModal } from "./sport-edit";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  loadDayLog,
  loadMovementSets,
  loadWorkoutWeek,
  loadSwapOptions,
  swapTodayAction,
  restDay,
  applyAdjustAction,
  setSportWarmupStateAction,
  saveMovementFeedback,
  answerWorkoutSuggestion,
  saveMovementSets,
  skipMovement,
  checkConcept2,
  undoConcept2Row,
  setWarmup,
  removeDayExtraAction,
  skipProgramDayAction,
  setSeventhWeekAction,
  type LoggedSet,
} from "@/lib/actions/workouts";
import type { DayProgramBlock } from "@/lib/queries/workout-log";
import type { DayExtraView } from "@/lib/workouts/day-extras-run";
import type { Concept2Day } from "@/lib/workouts/concept2-run";
import { AddCardioPage, CardioCard } from "./cardio-card";
import { ConditioningCard } from "./conditioning-card";
import { FamilyWodDayCard, FamilyWodPage } from "./family-wod";
import { DayTools } from "./day-tools";
import type { FamilyWodDay } from "@/lib/workouts/family-wod-run";
import { ConditioningTimer } from "./conditioning-timer";
import { EffortPicker } from "@/components/effort-picker";
import { WarmupSteps, WarmupWindow } from "./warmup-window";
import type { WarmupRoutine } from "@/lib/workouts/warmup-library";
import { rotationKindOf, testCountFor, testTitleFor } from "@/lib/workouts/core-library";
import { BenchmarkCard, PickConditioningCard } from "./conditioning-picker";
import type { BenchmarkState, PickPlan } from "@/lib/workouts/wod-run";
import type { ConditioningPlan } from "@/lib/workouts/conditioning-run";
import type { CardioEntry } from "@/lib/workouts/cardio-run";
import type { AdjustView } from "@/lib/workouts/adjust-run";
import type { SportDayView } from "@/lib/workouts/warmup-run";
import type { DayLogState, LoggedOther, MovementLog, MovementSetRow, WeekStripDay } from "@/lib/queries/workout-log";
import type { PersonWorkout, PlanExercise, PlanWorkout } from "@/lib/queries/workouts";
import {
  CARDIO_CATEGORIES,
  withCardio,
  type SectionKind,
  daySections,
  dayHeadline,
  withSection,
  dayProgress,
  stripState,
  STRIP_PAGES_AHEAD,
  STRIP_PAGES_BACK,
  type DayItem,
  type DayWorkoutIn,
  type StripState,
} from "@/lib/workouts/blocks";
import { fmtNumber, fmtSeconds } from "@/lib/workouts/sets";
import { EFFORT_LABEL, type Effort, type HurtArea, type Metric, type UnitSystem } from "@/lib/workouts/catalog";
import { newBestFlags, recordChips } from "@/lib/workouts/records";
import { bigJump, type Suggestion } from "@/lib/workouts/suggest";
import { addDays, dayOfWeek } from "@/lib/dates";
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  DumbbellIcon,
  TimerIcon,
  MoonIcon,
  PlusIcon,
  SwapIcon,
  XIcon,
} from "@/components/icons";
import { MovementInfo } from "@/components/movement-info";
import { PlanRow, PlanActionTile, SwapPicker, type PoolPick } from "./workout-card";
import { WeightCalculator } from "./weight-calculator";
import { ProgramCard } from "./program-card";

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayLabel(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${WEEKDAY_LONG[dayOfWeek(iso)]}, ${MONTH[m - 1]} ${d}`;
}

/** "Wed Dec 30" (0.924.0). */
function shortDay(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${WEEKDAY_LONG[dayOfWeek(iso)].slice(0, 3)} ${MONTH[m - 1].slice(0, 3)} ${d}`;
}

/** What a Core day's screen can ask of one movement's section (v0.640). */
/** Typed-but-unlogged set values per day and movement, kept while the page is
 *  open (v0.665): Back leaves them here instead of logging them. */
const DRAFTS = new Map<string, Record<number, { w: string; r: string; s: string }>>();
function keepDraft(key: string, rows: readonly { saved: boolean; w: string; r: string; s: string }[]) {
  const d: Record<number, { w: string; r: string; s: string }> = {};
  rows.forEach((r, i) => {
    if (!r.saved && (r.w || r.r || r.s)) d[i] = { w: r.w, r: r.r, s: r.s };
  });
  if (Object.keys(d).length) DRAFTS.set(key, d);
  else DRAFTS.delete(key);
}
function withDraft<T extends { saved: boolean; w: string; r: string; s: string }>(rows: T[], key: string): T[] {
  const d = DRAFTS.get(key);
  if (!d) return rows;
  return rows.map((r, i) => (d[i] && !r.saved ? { ...r, ...d[i] } : r));
}

type SectionHandle = {
  /** Log (`logTyped`) or Back: Back keeps what's typed as a draft (v0.665). */
  save: (logTyped?: boolean) => Promise<void>;
  skip: (want: boolean) => Promise<void>;
  /** Timed sets still open (blank, not ticked); 0 for an untimed or skipped movement. */
  openTimed: () => number;
  /** Done a side at a time: its timer switches sides (v0.642). */
  sides: () => boolean;
  name: () => string;
  /** Timer times into its open timed sets, in order. */
  fillSeconds: (seconds: number[]) => void;
  feel: (effort: Effort | null, hurt: HurtArea | null) => void;
  /** Pyramid holds (v0.888): today's rungs, and the guided timer's reps
   *  into the sets in order (null leaves a set open). */
  rungs: () => number[];
  fillReps: (reps: (number | null)[]) => void;
  /** A density round (v0.894): log the next open set at its target, adding
   *  one like the last when all are done. */
  logNext: () => void;
};

type OpenMovement = {
  workoutId: string;
  exercise: PlanExercise;
  metric: Metric;
};

/**
 * The day page: a week strip, any missed days still open, then the day's
 * sections (Warm-up, Cardio, each muscle group, Conditioning). A movement
 * opens its own page to log every set; warm-up, cardio and HIIT keep the card
 * they had. Any day in the strip can be opened; a past day logs late (it
 * counts for that day, recorded as done today), the same rule as the old
 * Overdue list.
 */
export function DayLog({
  person,
  todayISO,
  unitSystem,
  extra,
  initialDate,
  writeOwn,
  onOpen,
}: {
  person: PersonWorkout;
  todayISO: string;
  unitSystem: UnitSystem;
  /** The log form for "+ Additional → Strength / Sport / Something else"
   *  (v0.686; was its own section under the day). */
  extra?: (dateISO: string, kind?: "strength" | "sport" | "other", onDone?: () => void) => React.ReactNode;
  /** The day it opens on (a home-page prompt carried over from an earlier day). */
  initialDate?: string;
  /** "Write your own" conditioning for the day (the workout builder). */
  writeOwn?: (dateISO: string, onDone: () => void) => React.ReactNode;
  /** "Plan too big?" (v0.676): open the plan editor or the programs. */
  onOpen?: (where: "plan" | "programs") => void;
}) {
  const userId = person.user.id;
  const router = useRouter();
  const [date, setDate] = useState(initialDate && initialDate <= todayISO ? initialDate : todayISO);
  const [data, setData] = useState<{
    state: DayLogState;
    adjusted?: AdjustView | null;
    sportDay?: SportDayView | null;
    loggedByPool: Record<string, LoggedSet>;
    order: SectionKind[];
    cardio: CardioEntry[];
    conditioning: ConditioningPlan[];
    picks: PickPlan[];
    hitt?: import("@/lib/workouts/hitt-run").HittDayEntry[];
    benchmark: BenchmarkState;
    conditioningDone: { name: string; result: string | null }[];
    warmups?: { plannedWorkoutId: string; routine: WarmupRoutine | null }[];
    extras?: DayExtraView[];
    familyWod?: FamilyWodDay | null;
    sports?: DaySport[];
    workoutTime?: { time: number | null; usual: number | null; changed: boolean };
    /** A program day waiting for What's next (v0.748). */
    programWait?: string | null;
    programAsk?: { id: string; name: string } | null;
    /** One per program when two run today (v0.750). */
    programBlocks?: DayProgramBlock[];
    /** Lift more (v0.903): once the day's lifting is done. */
    liftMore?: import("@/lib/workouts/extra-lifts-run").LiftMore | null;
    doneLate?: LateWorkoutCard[];
    loggedLateOn?: string[];
  } | null>(null);
  // Which of the day's workouts is open (v0.744): null lets the day decide,
  // "list" is Today's workouts, "plan" the planned workout, else a sport event.
  const [pick, setPick] = useState<string | null>(null);
  // + Additional → Family WOD (v0.679): set one (a parent) or suggest one.
  // The day's Family WOD tile opens its page (v0.813).
  const [fwodPage, setFwodPage] = useState(false);
  const [week, setWeek] = useState<{ days: WeekStripDay[]; overdue: string[]; today: string; late?: LateWorkoutCard[] } | null>(null);
  // A missed workout opened from today's list (0.882.0): Back returns to today.
  // The day a late workout was opened from (0.924.0; today before): Back returns there.
  const [fromLate, setFromLate] = useState<string | null>(null);
  // Swap day (0.883.0): today's options, and whether the picker is open.
  const [swapOpts, setSwapOpts] = useState<SwapOption[]>([]);
  const [swapping, setSwapping] = useState(false);
  // Other 8-day pages of the strip, fetched as it scrolls (v0.653).
  const [stripPages, setStripPages] = useState<Record<number, WeekStripDay[]>>({});
  const fetchedPages = useRef<Set<number>>(new Set());
  const [resetTick, setResetTick] = useState(0);
  const [adjusting, setAdjusting] = useState(false);
  const [editSport, setEditSport] = useState<LoggedOther | null>(null);
  const [otherOpen, setOtherOpen] = useState<LoggedOther | null>(null);
  // A day still to come only previews its plan (v0.651).
  const future = date > todayISO;
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState<OpenMovement | null>(null);
  // A Core day opens as one screen, every movement in its own section (v0.639).
  const [openCore, setOpenCore] = useState<string | null>(null);
  // Program lifts done together (v0.894): the index of today's flow opened.
  const [openFlow, setOpenFlow] = useState<number | null>(null);
  // A USMC HITT session open (v0.902): its plan entry.
  const [openHitt, setOpenHitt] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [c2, setC2] = useState<Concept2Day | null>(null);
  const [c2Checking, setC2Checking] = useState(false);

  // Concept2: checked when the day opens, every 15 minutes while it's open,
  // and on "Check now". New rows reload the day (the Cardio block counts done).
  const checkC2 = useCallback(
    (force: boolean) => {
      if (force) setC2Checking(true);
      checkConcept2(userId, date, force)
        .then((r) => {
          setC2(r.day);
          setData((cur) => (cur ? { ...cur, cardio: r.cardio } : cur));
          if (r.added > 0) setTick((n) => n + 1);
        })
        .catch(() => undefined)
        .finally(() => force && setC2Checking(false));
    },
    [userId, date],
  );
  // Only while the tab is showing (0.877.2), and once on coming back if the
  // last check is 15 minutes old.
  useEffect(() => {
    let lastAt = Date.now();
    checkC2(false);
    const maybe = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastAt < 15 * 60_000) return;
      lastAt = Date.now();
      checkC2(false);
    };
    const t = setInterval(maybe, 60_000);
    document.addEventListener("visibilitychange", maybe);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", maybe);
    };
  }, [checkC2]);
  const undoC2 = (resultId: string) =>
    startTransition(async () => {
      await undoConcept2Row(userId, resultId).catch(() => undefined);
      checkC2(false);
      setTick((n) => n + 1);
    });

  useEffect(() => setPick(null), [date]);
  // Which day `data` is for (0.927.0): a late workout waits for its own day.
  const [dataFor, setDataFor] = useState<string | null>(null);
  // Reload when the date changes, after a movement closes, and whenever the
  // page's own data refreshes (a card logged or skipped through its action).
  useEffect(() => {
    let live = true;
    setFailed(false);
    loadDayLog(userId, date)
      .then((d) => {
        if (!live) return;
        setData(d);
        setDataFor(date);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [userId, date, tick, person]);
  useEffect(() => {
    let live = true;
    setSwapOpts([]);
    if (date !== todayISO) return;
    loadSwapOptions(userId)
      .then((r) => live && setSwapOpts(r.canSwap ? r.options : []))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [userId, date, todayISO, tick, person]);
  useEffect(() => {
    let live = true;
    fetchedPages.current = new Set();
    loadWorkoutWeek(userId, 0)
      .then((w) => live && setWeek(w))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [userId, tick, person]);
  const needPage = useCallback(
    (p: number) => {
      if (p === 0 || fetchedPages.current.has(p)) return;
      fetchedPages.current.add(p);
      loadWorkoutWeek(userId, p)
        .then((w) => setStripPages((m) => ({ ...m, [p]: w.days })))
        .catch(() => fetchedPages.current.delete(p));
    },
    [userId],
  );

  // A past day shows the plan entries that existed then (v0.623): one made
  // later (a program started since) wasn't that day's plan.
  const planIds = data?.state.planIds;
  // Adjust today (v0.658): what it dropped is off the day.
  const dropped = data?.adjusted?.dropped;
  // Two programs today (v0.750): each is its own workout. The open one
  // narrows the plan to its own entries.
  const progBlocks = useMemo(() => {
    const b = data?.programBlocks ?? [];
    return b.length >= 2 ? b : [];
  }, [data?.programBlocks]);
  const viewProg: DayProgramBlock | null =
    pick?.startsWith("prog:") ? (progBlocks.find((b) => `prog:${b.programId}` === pick) ?? null) : null;
  const viewIds = viewProg?.plannedWorkoutIds;
  const planWorkouts: PlanWorkout[] = useMemo(
    () =>
      (person.plan[planWeekday(person.swaps, date)]?.workouts ?? [])
        .filter((w) => !w.isRest && (date >= todayISO || !planIds || planIds.includes(w.id)))
        .filter((w) => !viewIds || viewIds.includes(w.id))
        .filter((w) => !dropped?.plans.includes(w.id))
        .map((w) =>
          dropped?.movements.length
            ? { ...w, exercises: w.exercises.filter((e) => !dropped.movements.includes(e.poolExerciseId)) }
            : w,
        ),
    [person.plan, date, todayISO, planIds, dropped, viewIds],
  );
  // What was added to this day only (v0.667): shown like plan entries, but
  // never counted toward the day being done.
  const extras = data?.extras;
  const extraIds = useMemo(() => new Set((extras ?? []).map((x) => x.id)), [extras]);
  // A past rotation day shows the workout it logged (v0.672), not this week's.
  const asLogged = data?.state.asLogged;
  const basePlan: PlanWorkout[] = useMemo(() => {
    return planWorkouts.map((w) => {
      const a = asLogged?.find((x) => x.plannedWorkoutId === w.id);
      if (!a) return w;
      return {
        ...w,
        name: a.name,
        core: w.core ? { ...w.core, test: false, withTest: false } : w.core,
        exercises: a.exercises.map((e) => ({
          id: `${w.id}:${e.poolExerciseId}`,
          poolExerciseId: e.poolExerciseId,
          name: e.name,
          muscleGroup: null,
          tracked: true,
          metric: e.metric as PlanWorkout["exercises"][number]["metric"],
          scheme: null,
          unit: e.unit,
        })),
      };
    });
  }, [planWorkouts, asLogged]);
  // A movement on two cards today (v0.736) stays on the first card only.
  const allPlans: PlanWorkout[] = useMemo(
    () => [...basePlan, ...(extras ?? []).map(extraWorkout)],
    [basePlan, extras],
  );
  const repeats = useMemo(() => repeatsByPlan(allPlans), [allPlans]);
  const workouts: PlanWorkout[] = useMemo(
    () =>
      allPlans.map((w) => {
        const r = repeats.get(w.id);
        return r ? { ...w, exercises: w.exercises.filter((e) => !r.has(e.poolExerciseId)) } : w;
      }),
    [allPlans, repeats],
  );
  const planOnly = useMemo(() => workouts.slice(0, basePlan.length), [workouts, basePlan.length]);
  const repeatLine = (w: PlanWorkout): string | null => {
    const r = repeats.get(w.id);
    if (!r) return null;
    const src = allPlans.find((p) => p.id === w.id);
    const names = [...r.keys()].map((id) => src?.exercises.find((e) => e.poolExerciseId === id)?.name ?? "A movement");
    const list = names.length <= 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    return names.length === 1
      ? `${list} was removed because it is in another workout today.`
      : `${list} were removed because they are in another workout today.`;
  };
  const byId = useMemo(() => new Map(workouts.map((w) => [w.id, w])), [workouts]);
  const order = data?.order;
  const cardioCount = data?.cardio.length ?? 0;
  const sectionsOf = useCallback(
    (list: PlanWorkout[]) =>
      withCardio(
        daySections(
          list.map((w): DayWorkoutIn => ({
            id: w.id,
            name: w.name,
            category: w.category,
            muscleGroup: w.muscleGroup,
            isRest: w.isRest,
            hasHiit: !!w.hiit,
            movements: w.exercises.map((e) => ({
              poolExerciseId: e.poolExerciseId,
              name: e.name,
              tracked: e.tracked,
              metric: e.metric,
            })),
          })),
          order,
        ),
        cardioCount > 0,
        order,
      ),
    [order, cardioCount],
  );
  const sections = useMemo(() => sectionsOf(workouts), [sectionsOf, workouts]);
  const planSections = useMemo(() => sectionsOf(planOnly), [sectionsOf, planOnly]);
  const removeExtra = (id: string) =>
    startTransition(async () => {
      await removeDayExtraAction(userId, id);
      setTick((n) => n + 1);
    });

  const state = data?.state ?? null;
  // Marked a rest day, or a rest day in the plan (v0.646): no Rest / skip, no
  // sections, just what was logged.
  const isRestDay = !!state?.rested || !!state?.restPlanned;
  const cardDone = useCallback(
    (workoutId: string) => {
      if (!state) return false;
      const w = byId.get(workoutId);
      if (state.doneWorkouts.includes(workoutId) || state.skippedPlans.includes(`plan:${workoutId}`)) return true;
      // Cardio (and an older Rowing / Running / Rucking plan) is done by any
      // cardio that day.
      if (w?.category && CARDIO_CATEGORIES.includes(w.category)) return state.cardioLogged;
      // Conditioning picked on the day: done by any conditioning (v0.617).
      if (w?.category === "HIIT" && !w.hiit && w.exercises.length === 0) return state.hiitLogged;
      // A plan with nothing to enter (a run, a stretch) is done once its
      // session exists, matched by name as the old card did.
      return !!w && state.sessionNames.some((n) => n.trim().toLowerCase() === w.name.trim().toLowerCase());
    },
    [state, byId],
  );
  const isDone = useCallback(
    (it: DayItem) => {
      if (!state) return false;
      if (it.type === "movement") {
        const m = state.movements[it.poolExerciseId];
        // Sets left to tick and Log not pressed isn't done yet (v0.716).
        return !!m && ((m.setCount > 0 && !m.open) || m.skipped);
      }
      if (it.type === "card") return cardDone(it.workoutId);
      return false;
    },
    [state, cardDone],
  );
  // A Conditioning section is always there, so + Conditioning sits where the
  // person's order puts conditioning, even on a day with none planned (v0.625).
  // A sport on the day (v0.662) always has a Warm-up section, for its
  // optional warm-up when the day's own isn't for it.
  const sportDay = data?.sportDay ?? null;
  // v0.686: Conditioning shows when there's a pick to make or a one-off result;
  // adding moved to the day's one "+ Additional" button at the bottom.
  const oneOffs = useMemo(() => {
    if (!data) return 0;
    const planned = new Set(data.conditioning.map((c) => c.name.slice(0, 40)));
    if (data.familyWod) planned.add(data.familyWod.name.slice(0, 40));
    return data.conditioningDone.filter((c) => !planned.has(c.name.slice(0, 40))).length;
  }, [data]);
  const withConditioning = useMemo(() => {
    const s = (data?.picks.length ?? 0) > 0 || oneOffs > 0 ? withSection(sections, "CONDITIONING", order) : sections;
    return s;
  }, [sections, data, oneOffs]);
  const progress = dayProgress(planSections, isDone);
  const late = date < todayISO;
  const completedOnISO = late ? todayISO : undefined;
  // Missed workouts, each its own entry among today's (0.882.0; was a banner
  // per day). Opened, each is its own day's page, warm-up included (0.921.0).
  const lateCards = date === todayISO ? (week?.late ?? []) : [];
  // Late workouts done on this day (0.924.0), kept for the record, red with
  // Logged; and, on a day of its own, when it was done late.
  const doneLate = data?.doneLate ?? [];
  const allLate = [...lateCards, ...doneLate];
  const lateOn = data?.loggedLateOn ?? [];
  // A late workout opens as that workout (0.927.0, as the app), not its
  // day's list: once its day loads, its planned workout is picked.
  const [lateOpen, setLateOpen] = useState(false);
  const openLate = (d: string) => {
    setFromLate(date);
    setLateOpen(true);
    setDate(d);
  };
  // Logging late only while the day is still open for it (v0.751).
  const lateDay = late && (week?.overdue ?? []).includes(date);


  // The program and its main lift on a program day, else the kinds of work.
  const title = viewProg?.name ?? state?.programTitle ?? state?.program?.name ?? dayHeadline(planSections);

  // The day's workouts (v0.744): the planned one and each sport event, in
  // time order. Two or more and the list shows until only one is still open.
  const sports = data?.sports ?? [];
  const hasPlan = !isRestDay && progress.total > 0;
  const planTime = data?.workoutTime?.time ?? null;
  const blocks: DayBlock[] = orderBlocks([
    ...(progBlocks.length > 0 && !isRestDay
      ? progBlocks.map((b) => ({
          kind: "plan" as const,
          key: `prog:${b.programId}`,
          time: planTime,
          program: { id: b.programId, name: b.name, parts: b.parts, doneCount: b.doneCount, total: b.total, done: b.done, skipped: b.skipped },
        }))
      : hasPlan
        ? [{ kind: "plan" as const, key: "plan", time: planTime }]
        : []),
    ...sports.map((sp) => ({ kind: "sport" as const, key: sp.eventId, time: sp.start, sport: sp })),
    // Walks, runs, rucks and hikes tracked in the app (v0.813), done.
    ...(state?.tracked ?? []).map((t, i) => ({
      kind: "tracked" as const,
      key: `track:${t.sessionId ?? i}`,
      time: t.startAt ? (() => { const d = new Date(t.startAt); return d.getHours() * 60 + d.getMinutes(); })() : null,
      item: t,
    })),
  ]);
  // The day always opens on its workouts (v0.751), even with only one.
  const view: string =
    blocks.length === 0 ? "plan" : pick && blocks.some((b) => b.key === pick && b.kind !== "tracked") ? pick : "list";
  const openSport = view !== "plan" && view !== "list" && !view.startsWith("prog:") ? sports.find((sp) => sp.eventId === view) ?? null : null;
  const reload = () => setTick((n) => n + 1);
  // A workout opened from Today's workouts (v0.836, as the app): the page's
  // Back goes back to the day's list, one screen, and this page is only that
  // workout (no week strip, no other day).
  const openedFromList = blocks.length > 0 && view !== "list";
  const backToToday = fromLate != null && date !== fromLate;
  const planKey = blocks.find((b) => b.kind === "plan")?.key ?? null;
  useEffect(() => {
    if (!lateOpen || pick != null || dataFor !== date) return;
    if (planKey) setPick(planKey);
    setLateOpen(false);
  }, [lateOpen, planKey, pick, dataFor, date]);
  useEffect(() => {
    if (!openedFromList && !backToToday) return;
    const back = (e: Event) => {
      e.preventDefault();
      // From a late workout, Back goes straight back to the day it was opened
      // from (0.927.0), not through the late day's list.
      if (backToToday) {
        setDate(fromLate ?? todayISO);
        setFromLate(null);
      } else if (openedFromList) setPick("list");
    };
    window.addEventListener(STEP_BACK_EVENT, back);
    return () => window.removeEventListener(STEP_BACK_EVENT, back);
  }, [openedFromList, backToToday, todayISO, fromLate]);

  // A movement or a core day opened takes the page. These returns sit after
  // every hook (v0.859.1): above the Back listener they changed the hook
  // count and opening any movement crashed the page.
  if (open) {
    return (
      <MovementLogger
        key={`${date}:${open.workoutId}:${open.exercise.poolExerciseId}`}
        userId={userId}
        dateISO={date}
        late={late}
        workoutId={open.workoutId}
        exercise={open.exercise}
        metric={open.metric}
        completedOnISO={completedOnISO}
        preview={future}
        onBack={() => {
          setOpen(null);
          setTick((n) => n + 1);
        }}
      />
    );
  }

  const flows = data?.state.flows ?? [];
  // Lifts done together (v0.895): the first of each in the list carries the
  // card; the others are left off.
  const flowAnchor = new Map<string, number>();
  const flowHidden = new Set<string>();
  {
    const seen = new Set<number>();
    for (const it of sections.flatMap((x) => x.items)) {
      if (it.type !== "movement") continue;
      const fi = flows.findIndex((f) => f.moves.some((m) => m.slot === it.poolExerciseId));
      if (fi < 0) continue;
      if (seen.has(fi)) flowHidden.add(it.poolExerciseId);
      else {
        seen.add(fi);
        flowAnchor.set(it.poolExerciseId, fi);
      }
    }
  }
  if (openHitt) {
    return (
      <HittScreen
        key={`${date}:hitt:${openHitt}`}
        userId={userId}
        dateISO={date}
        plannedWorkoutId={openHitt}
        onBack={() => {
          setOpenHitt(null);
          setTick((n) => n + 1);
        }}
      />
    );
  }
  if (openFlow != null && flows[openFlow]) {
    const f = flows[openFlow];
    const allItems = sections.flatMap((s) => s.items).filter((it) => it.type === "movement") as {
      type: "movement";
      workoutId: string;
      poolExerciseId: string;
      metric: Metric;
    }[];
    const fmoves = f.moves
      .map((m) => {
        const ex = byId.get(m.workoutId)?.exercises.find((e) => e.poolExerciseId === m.slot);
        const it = allItems.find((x) => x.poolExerciseId === m.slot);
        return ex ? { ex, metric: (it?.metric ?? ex.metric ?? "WEIGHT") as Metric, workoutId: m.workoutId } : null;
      })
      .filter((m): m is { ex: PlanExercise; metric: Metric; workoutId: string } => !!m);
    return (
      <CoreLogger
        key={`${date}:flow:${openFlow}`}
        userId={userId}
        dateISO={date}
        late={late}
        title={flowTitle(f, fmoves.map((m) => m.ex.name))}
        workoutId={fmoves[0]?.workoutId ?? ""}
        flowKind={f.kind}
        moves={fmoves}
        completedOnISO={completedOnISO}
        onBack={() => {
          setOpenFlow(null);
          setTick((n) => n + 1);
        }}
      />
    );
  }

  if (openCore) {
    // "<id>" opens the core workout, "<id>|test" the month's plank test (v0.644).
    const [coreId, part] = openCore.split("|");
    const w = byId.get(coreId);
    const testIds = w ? coreTestIds(w) : [];
    const moves = (sections.flatMap((s) => s.items).filter(
      (it) => it.type === "movement" && it.workoutId === coreId,
    ) as { type: "movement"; workoutId: string; poolExerciseId: string; name: string; metric: Metric }[]).filter(
      (m) => (part === "test" ? testIds.includes(m.poolExerciseId) : !testIds.includes(m.poolExerciseId)),
    );
    if (w) {
      return (
        <CoreLogger
          key={`${date}:${openCore}`}
          userId={userId}
          dateISO={date}
          late={late}
          title={part === "test" ? testTitleFor(rotationKindOf(w.core?.kind)) : w.name}
          test={part === "test"}
          workoutId={w.id}
          moves={moves
            .map((m) => ({ ex: w.exercises.find((e) => e.poolExerciseId === m.poolExerciseId), metric: m.metric }))
            .filter((m): m is { ex: PlanExercise; metric: Metric } => !!m.ex)}
          completedOnISO={completedOnISO}
          onBack={() => {
            setOpenCore(null);
            setTick((n) => n + 1);
          }}
        />
      );
    }
  }

  return (
    <div className="space-y-5">
      {week && !openedFromList && (
        <WeekStrip
          days={week.days}
          overdue={week.overdue}
          today={week.today}
          selected={date}
          onPick={(d) => setDate(d)}
          pages={stripPages}
          onNeedPage={needPage}
          resetTick={resetTick}
          onToday={() => {
            setResetTick((n) => n + 1);
            setDate(todayISO);
          }}
        />
      )}
      {!openedFromList && (
      <label className="flex items-center justify-end gap-2 text-xs text-muted">
        Another day
        <input
          type="date"
          value={date}
          max={todayISO}
          min={addDays(todayISO, -90)}
          onChange={(e) => {
            const v = e.target.value;
            if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= todayISO) setDate(v);
          }}
          className="tabular h-9 rounded-full border border-hairline bg-surface px-3 text-xs text-ink outline-none focus:border-accent"
        />
      </label>
      )}


      {view === "list" ? (
        <>
          <div>
            <p className={`text-xs font-semibold uppercase tracking-widest ${lateDay ? "text-red-700 dark:text-red-400" : "text-muted"}`}>
              {date === todayISO ? "Today" : dayLabel(date)}
              {future && " · planned"}
              {lateDay && " · logging late"}
              {!lateDay && lateOn.length > 0 && ` · logged late ${lateOn.map(shortDay).join(", ")}`}
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold">
              {/* An event you didn't go to stays listed (to change the
                  answer) but isn't counted as a workout (v0.808). */}
              {(() => {
                const n = blocks.filter((b) => !(b.kind === "sport" && b.sport?.state === "skipped")).length + allLate.length;
                return `${n} ${n === 1 ? "workout" : "workouts"}`;
              })()}
            </h3>
          </div>
          <LateWorkoutCards
            cards={allLate}
            onOpen={openLate}
            onSkip={(d) =>
              startTransition(async () => {
                await restDay(userId, d);
                setTick((n) => n + 1);
              })
            }
          />
          <DayWorkoutsList
            userId={userId}
            dateISO={date}
            blocks={blocks}
            plan={{ title: title || "Workout", parts: planSections.map((x) => x.title), done: progress.done, total: progress.total }}
            future={future}
            onOpen={(k) => setPick(k)}
            onChanged={reload}
          />
        </>
      ) : openSport ? (
        <SportPanel
          userId={userId}
          dateISO={date}
          sport={openSport}
          onChanged={reload}
          warmup={
            sportDay ? (
              <SportWarmupRow
                label={sportDay.label}
                routine={sportDay.routine}
                state={sportDay.state ?? null}
                onState={(st) =>
                  startTransition(async () => {
                    await setSportWarmupStateAction(userId, date, st);
                    reload();
                  })
                }
              />
            ) : null
          }
        />
      ) : data?.programWait ? (
        // The program's cycle ended (v0.748): its day waits for What's next.
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">{date === todayISO ? "Today" : dayLabel(date)}</p>
          <ProgramCard userId={userId} onChanged={reload} onEditPlan={() => onOpen?.("plan")} />
        </div>
      ) : (
        <>
      {/* No workout of today's to list them beside (0.882.0). */}
      {blocks.length === 0 && (
        <LateWorkoutCards
          cards={allLate}
          onOpen={openLate}
          onSkip={(d) =>
            startTransition(async () => {
              await restDay(userId, d);
              setTick((n) => n + 1);
            })
          }
        />
      )}
      {/* 5/3/1's 7th week, not picked yet (v0.783). */}
      {data?.programAsk && !future && (
        <div className="rounded-xl border border-hairline bg-surface p-4">
          <p className="font-semibold">{data.programAsk.name} · 7th week</p>
          <div className="mt-3 flex gap-2">
            {(["deload", "test"] as const).map((k) => (
              <button
                key={k}
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await setSeventhWeekAction(userId, data.programAsk!.id, k);
                    reload();
                  })
                }
                className={`${k === "deload" ? SECONDARY_BTN : PRIMARY_BTN} flex-1 justify-center`}
              >
                {k === "deload" ? "Deload" : "TM test"}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className={`text-xs font-semibold uppercase tracking-widest ${lateDay ? "text-red-700 dark:text-red-400" : "text-muted"}`}>
          {date === todayISO ? "Today" : dayLabel(date)}
          {future && " · planned"}
          {lateDay && " · logging late"}
          {!lateDay && lateOn.length > 0 && ` · logged late ${lateOn.map(shortDay).join(", ")}`}
          {state?.program && ` · ${state.program.label}`}
        </p>
        <h3 className="mt-1 font-display text-xl font-semibold">
          {isRestDay
            ? "Rest day"
            : title ||
              (workouts.length === 0
                ? state?.loggedTitle || "Nothing planned"
                : "Workout")}
        </h3>
        {progress.total > 0 && !isRestDay && !future && (
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-hairline" aria-hidden>
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </div>
            <span className="tabular text-xs text-muted">
              {progress.done} of {progress.total} done
            </span>
          </div>
        )}
        {/* Resting or skipping the whole day lives here, with the day (v0.624). */}
        {data && !isRestDay && !future && !state?.loggedAny && (
          <button
            type="button"
            onClick={() =>
              startTransition(async () => {
                await restDay(userId, date);
                setTick((n) => n + 1);
              })
            }
            className={`${SECONDARY_BTN} mt-3`}
          >
            <MoonIcon className="h-4 w-4" />
            Rest / skip day
          </button>
        )}
        {/* One program's workout skipped on its own (v0.750). */}
        {viewProg && !isRestDay && !future && (
          <button
            type="button"
            onClick={() =>
              startTransition(async () => {
                await skipProgramDayAction(userId, date, viewProg.programId, !viewProg.skipped);
                if (!viewProg.skipped) setPick(null);
                setTick((n) => n + 1);
              })
            }
            className={`${SECONDARY_BTN} ml-2 mt-3`}
          >
            {viewProg.skipped ? "Unskip" : "Skip"}
          </button>
        )}
        {/* Swap day (0.883.0): today with a later day this week, rest days included. */}
        {date === todayISO && swapOpts.length > 0 && !state?.swappedWith && (
          <button type="button" onClick={() => setSwapping(true)} className={`${SECONDARY_BTN} ml-2 mt-3`}>
            Swap day
          </button>
        )}
        {/* Adjust today (v0.658; was Go light): today only, until it's chosen. */}
        {data && !isRestDay && date === todayISO && !data.adjusted && (
          <button type="button" onClick={() => setAdjusting(true)} className={`${SECONDARY_BTN} ml-2 mt-3`}>
            Adjust today
          </button>
        )}
      </div>

      {data?.adjusted && !isRestDay && (
        <p className="text-sm font-semibold text-accent">
          {data.adjusted.label} ·{" "}
          <button
            type="button"
            className="underline"
            onClick={() =>
              startTransition(async () => {
                await applyAdjustAction(userId, null);
                setTick((n) => n + 1);
              })
            }
          >
            Undo
          </button>
        </p>
      )}
      {state?.paused && <p className="text-sm font-semibold text-accent">{state.paused}</p>}
      {/* On a rest day too (0.883.0): a workout moved off today leaves it a rest day. */}
      {state?.swappedWith && (
        <p className="text-sm font-semibold text-accent">
          Swapped with {state.swappedWith} this week ·{" "}
          <button
            type="button"
            className="underline"
            onClick={() =>
              startTransition(async () => {
                await answerWorkoutSuggestion({ userId, dateISO: date, key: "swap", answer: "undo" });
                setTick((n) => n + 1);
                router.refresh();
              })
            }
          >
            Undo
          </button>
        </p>
      )}
      {state?.light && !data?.adjusted && !isRestDay && !future && (
        <p className="text-sm font-semibold text-accent">
          Lighter today · {Math.round(state.light * 100)}% of the usual weights
        </p>
      )}
      {swapping && (
        <Modal small title="Swap today with" onClose={() => setSwapping(false)}>
          <div className="space-y-3">
            <p className="text-sm text-muted">This week only. Next week goes back to your plan.</p>
            <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
              {swapOpts.map((o, i) => (
                <button
                  key={o.date}
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      await swapTodayAction(userId, o.dow);
                      setSwapping(false);
                      setTick((n) => n + 1);
                      router.refresh();
                    })
                  }
                  className={`flex min-h-[3.5rem] w-full items-center gap-3 px-4 py-2 text-left hover:bg-accent/5 disabled:opacity-50 ${i > 0 ? "border-t border-hairline" : ""}`}
                >
                  <span className="tabular w-10 shrink-0 text-sm font-semibold text-muted">{o.label}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{o.title}</span>
                  {o.game && <span className="shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-400">Game</span>}
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}
      {adjusting && (
        <AdjustTodayModal
          userId={userId}
          sore={state?.sore ?? []}
          onClose={() => setAdjusting(false)}
          onDone={() => {
            setAdjusting(false);
            setTick((n) => n + 1);
          }}
          onRest={() =>
            startTransition(async () => {
              await restDay(userId, date);
              setAdjusting(false);
              setTick((n) => n + 1);
            })
          }
        />
      )}

      {state?.suggestion && !isRestDay && !future && (
        <SuggestionCard
          s={state.suggestion}
          onAnswer={(answer) => {
            const key = state.suggestion!.key;
            setData((cur) => (cur ? { ...cur, state: { ...cur.state, suggestion: null } } : cur));
            void answerWorkoutSuggestion({ userId, dateISO: date, key, answer })
              .then(() => {
                setTick((n) => n + 1);
                // A swapped day changes the week's plan the page holds.
                if (answer.startsWith("swap:")) router.refresh();
              })
              .catch(() => {});
            if (answer === "editplan") onOpen?.("plan");
            else if (answer === "programs") onOpen?.("programs");
          }}
        />
      )}

      {data?.benchmark && !isRestDay && !future && (
        <BenchmarkCard
          key={`bench:${date}`}
          userId={userId}
          dateISO={date}
          completedOnISO={completedOnISO}
          benchmark={data.benchmark}
          onChanged={() => setTick((n) => n + 1)}
        />
      )}

      {failed && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">Couldn&rsquo;t load this day. Try again.</p>
      )}

      {data?.familyWod && (
        <FamilyWodDayCard
          key={`fwod:${date}`}
          userId={userId}
          dateISO={date}
          todayISO={todayISO}
          wod={data.familyWod}
          onChanged={() => setTick((n) => n + 1)}
        />
      )}

      {!data && !failed ? (
        <p className="rounded-xl bg-ground/50 p-3 text-sm text-muted">Loading&hellip;</p>
      ) : (
        data &&
        // A rest day in the plan shows only what was logged; a skipped day
        // keeps its plan in view, faded, so nothing on it looks open (v0.650).
        !state?.restPlanned && (
          <div
            className={`space-y-5 ${state?.rested ? "opacity-40" : ""} ${future ? "opacity-55 [&_*]:pointer-events-none" : ""}`}
            aria-disabled={future || undefined}
          >
            {withConditioning
              // A section whose lifts all moved to a card with others (v0.895)
              // isn't shown empty.
              .filter((s) => s.kind === "CARDIO" || s.kind === "CONDITIONING" || s.items.length === 0 || s.items.some((it) => it.type !== "movement" || !flowHidden.has(it.poolExerciseId)))
              .map((s) => (
              <section key={s.key}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">{s.title}</h4>
                <div className="space-y-2">
                  {s.kind === "CARDIO" && (
                    <CardioCard
                      key={`cardio:${date}`}
                      userId={userId}
                      dateISO={date}
                      completedOnISO={completedOnISO}
                      unitSystem={unitSystem}
                      entries={data.cardio}
                      onEntries={(cardio) => {
                        setData((cur) => (cur ? { ...cur, cardio } : cur));
                        setTick((n) => n + 1);
                      }}
                      c2={c2}
                      c2Checking={c2Checking}
                      onCheckC2={() => checkC2(true)}
                      onUndoC2={undoC2}
                      name={workouts.find((w) => w.category === "CARDIO")?.name ?? "Cardio"}
                      coveredBy={state?.cardioCoveredBy ?? null}
                      skip={(() => {
                        const plan = workouts.find((w) => w.category === "CARDIO");
                        if (!plan) return undefined;
                        return {
                          skipped: state?.skippedPlans.includes(`plan:${plan.id}`) ?? false,
                          onToggle: (v: boolean) =>
                            startTransition(async () => {
                              await skipMovement({
                                userId,
                                dateISO: date,
                                plannedWorkoutId: plan.id,
                                poolExerciseId: "",
                                skipped: v,
                              });
                              setTick((n) => n + 1);
                            }),
                        };
                      })()}
                    />
                  )}
                  {s.items.map((it) => {
                    if (it.type === "card") {
                      const w = byId.get(it.workoutId);
                      if (!w) return null;
                      // Cardio plans are the card above.
                      if (w.category && CARDIO_CATEGORIES.includes(w.category)) return null;
                      const cond = w.hiit ? data.conditioning.find((c) => c.plannedWorkoutId === w.id) : undefined;
                      if (cond) {
                        return (
                          <ConditioningCard
                            key={`${date}:${w.id}`}
                            userId={userId}
                            dateISO={date}
                            workout={cond}
                            skipped={state?.skippedPlans.includes(`plan:${w.id}`) ?? false}
                            onChanged={() => setTick((n) => n + 1)}
                          />
                        );
                      }
                      const hitt = data.hitt?.find((h) => h.plannedWorkoutId === w.id);
                      if (hitt) return <HittCard key={`${date}:${w.id}`} entry={hitt} onOpen={() => setOpenHitt(w.id)} />;
                      const pick = data.picks.find((p) => p.plannedWorkoutId === w.id);
                      if (pick) {
                        return (
                          <PickConditioningCard
                            key={`${date}:${w.id}`}
                            userId={userId}
                            dateISO={date}
                            completedOnISO={completedOnISO}
                            plan={pick}
                            skipped={state?.skippedPlans.includes(`plan:${w.id}`) ?? false}
                            onChanged={() => setTick((n) => n + 1)}
                            writeOwn={writeOwn}
                          />
                        );
                      }
                      if (
                        w.category === "WARMUP" ||
                        w.category === "MOBILITY" ||
                        (w.category === "STRETCHING" && w.exercises.length === 0)
                      ) {
                        const done = cardDone(w.id);
                        return (
                          <WarmupRow
                            key={`${date}:${w.id}`}
                            dateISO={date}
                            kind={w.category === "WARMUP" ? "warmup" : w.category === "MOBILITY" ? "mobility" : "stretching"}
                            userId={userId}
                            plannedWorkoutId={w.id}
                            name={w.name}
                            routine={data.warmups?.find((x) => x.plannedWorkoutId === w.id)?.routine ?? null}
                            onChanged={() => setTick((n) => n + 1)}
                            onRemove={extraIds.has(w.id) ? () => removeExtra(w.id) : undefined}
                            done={done}
                            skipped={state?.skippedPlans.includes(`plan:${w.id}`) ?? false}
                            onDone={(v) =>
                              startTransition(async () => {
                                await setWarmup({
                                  userId,
                                  dateISO: date,
                                  plannedWorkoutId: w.id,
                                  done: v,
                                  completedOnISO,
                                });
                                setTick((n) => n + 1);
                              })
                            }
                            onSkip={(v) =>
                              startTransition(async () => {
                                await skipMovement({
                                  userId,
                                  dateISO: date,
                                  plannedWorkoutId: w.id,
                                  poolExerciseId: "",
                                  skipped: v,
                                });
                                setTick((n) => n + 1);
                              })
                            }
                          />
                        );
                      }
                      return (
                        <PlanRow
                          key={`${date}:${w.id}`}
                          workout={w}
                          userId={userId}
                          dateISO={date}
                          unitSystem={unitSystem}
                          done={cardDone(w.id)}
                          loggedByPool={data.loggedByPool}
                          completedOnISO={completedOnISO}
                        />
                      );
                    }
                    if (it.type === "untracked") {
                      return (
                        <div
                          key={`${it.workoutId}:${it.poolExerciseId}`}
                          className="flex items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3"
                        >
                          <span className="flex-1 text-sm font-medium">{it.name}</span>
                          <span className="text-xs text-muted">No log needed</span>
                        </div>
                      );
                    }
                    const w = byId.get(it.workoutId);
                    // A Core day is one card for the whole workout (v0.639).
                    if (w?.core) {
                      const testIds = coreTestIds(w);
                      // The month's test is its own card (v0.644; Isometric's
                      // three holds are one card, v0.661).
                      if (testIds.includes(it.poolExerciseId)) {
                        if (testIds[0] !== it.poolExerciseId) return null;
                        const many = testIds.length > 1;
                        const m = data.state.movements[testIds[0]];
                        const doneTests = testIds.filter((id) => (data.state.movements[id]?.setCount ?? 0) > 0).length;
                        const logged = many ? doneTests === testIds.length : !!m && m.setCount > 0;
                        return (
                          <button
                            key={`${it.workoutId}:test`}
                            type="button"
                            onClick={() => setOpenCore(`${w.id}|test`)}
                            className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left transition-colors hover:border-accent"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block line-clamp-2 text-sm font-semibold">
                                {testTitleFor(rotationKindOf(w.core.kind))}
                              </span>
                              <span className="tabular block truncate text-xs text-muted">
                                {many
                                  ? doneTests > 0
                                    ? `${testIds.length} holds · ${doneTests} logged`
                                    : lastTestLine(testIds.map((id) => data.state.movements[id]?.lastTest ?? ""))
                                      ?? `${testIds.length} holds`
                                  : logged
                                    ? m.summary
                                    : m?.lastTest
                                      ? `Last time ${m.lastTest}`
                                      : "Not logged yet"}
                              </span>
                            </span>
                            {logged && (
                              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                Logged
                              </span>
                            )}
                            <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
                          </button>
                        );
                      }
                      const mine = (
                        s.items.filter((x) => x.type === "movement" && x.workoutId === w.id) as {
                          poolExerciseId: string;
                        }[]
                      ).filter((x) => !testIds.includes(x.poolExerciseId));
                      if (mine[0]?.poolExerciseId !== it.poolExerciseId) return null;
                      const done = mine.filter((x) => {
                        const mv = data.state.movements[x.poolExerciseId];
                        return (mv?.setCount ?? 0) > 0 && !mv?.open;
                      }).length;
                      const all = mine.length > 0 && done === mine.length;
                      const card = (
                        <button
                          key={`${it.workoutId}:core`}
                          type="button"
                          onClick={() => setOpenCore(w.id)}
                          className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left transition-colors hover:border-accent"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block line-clamp-2 text-sm font-semibold">{w.name}</span>
                            <span className="tabular block truncate text-xs text-muted">
                              {mine.length} {mine.length === 1 ? "movement" : "movements"}
                              {done > 0 ? ` · ${done} logged` : ""}
                            </span>
                            {repeatLine(w) && <span className="block text-xs text-muted">{repeatLine(w)}</span>}
                          </span>
                          {all && (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              Logged
                            </span>
                          )}
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
                        </button>
                      );
                      if (!extraIds.has(w.id)) return card;
                      return (
                        <div key={`${it.workoutId}:core`} className="flex items-center gap-2">
                          <div className="min-w-0 flex-1">{card}</div>
                          <RemoveExtra name={w.name} onRemove={() => removeExtra(w.id)} />
                        </div>
                      );
                    }
                    // Lifts done together (v0.895): one card where the first
                    // of them sits, named for them; the others aren't listed.
                    if (flowHidden.has(it.poolExerciseId)) return null;
                    const fa = flowAnchor.get(it.poolExerciseId);
                    if (fa != null && flows[fa]) {
                      const f = flows[fa];
                      const parts = f.moves.map((mv) => {
                        const pe = byId.get(mv.workoutId)?.exercises.find((e) => e.poolExerciseId === mv.slot);
                        const st = data.state.movements[mv.slot];
                        const done = !!st && st.setCount > 0;
                        return {
                          name: st?.loggedAs ?? pe?.name ?? "",
                          done: done && !st.open,
                          line: done ? st.summary : st?.last ? `last time ${st.last}` : "not logged yet",
                        };
                      });
                      const allDone = parts.every((x) => x.done);
                      return (
                        <button
                          key={`flow:${fa}`}
                          type="button"
                          // !pointer-events-auto: a day still to come still opens (v0.730).
                          onClick={() => {
                            // A day still to come opens its first lift read-only (v0.730).
                            const ex0 = w?.exercises.find((e) => e.poolExerciseId === it.poolExerciseId);
                            if (future) {
                              if (ex0) setOpen({ workoutId: it.workoutId, exercise: ex0, metric: it.metric });
                            } else setOpenFlow(fa);
                          }}
                          className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left transition-colors hover:border-accent !pointer-events-auto"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block line-clamp-2 text-sm font-semibold">{flowTitle(f, parts.map((x) => x.name))}</span>
                            {parts.map((x, i) => (
                              <span key={i} className="tabular block truncate text-xs text-muted">
                                {x.name} · {x.line}
                              </span>
                            ))}
                          </span>
                          {allDone && (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              Logged
                            </span>
                          )}
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
                        </button>
                      );
                    }
                    const ex = w?.exercises.find((e) => e.poolExerciseId === it.poolExerciseId);
                    if (!ex) return null;
                    const m = data.state.movements[it.poolExerciseId];
                    const logged = !!m && m.setCount > 0;
                    const skipped = !!m?.skipped && !logged;
                    const detail = logged
                      ? `${m.loggedAs ? `${m.loggedAs} · ` : ""}${m.summary}`
                      : skipped
                        ? "Skipped today"
                        : m?.last
                          ? `Last time ${m.last}`
                          : "Not logged yet";
                    return (
                      <button
                        key={`${it.workoutId}:${it.poolExerciseId}`}
                        type="button"
                        onClick={() => setOpen({ workoutId: it.workoutId, exercise: ex, metric: it.metric })}
                        // A day still to come: only a movement opens, read-only (v0.730).
                        className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left transition-colors hover:border-accent !pointer-events-auto"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block line-clamp-2 text-sm font-semibold">{it.name}</span>
                          <span className="tabular block truncate text-xs text-muted">{detail}</span>
                        </span>
                        {logged && !m.open && (
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Logged
                          </span>
                        )}
                        {skipped && (
                          <span className="rounded-full border border-hairline bg-ground px-2.5 py-0.5 text-xs font-semibold text-muted">
                            Skipped
                          </span>
                        )}
                        <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
                      </button>
                    );
                  })}
                  {/* The day's Conditioning section, where the person's order puts
                      it (v0.625): one-offs logged, then + Conditioning. */}
                  {s.kind === "CONDITIONING" && (
                    <>
                      {(() => {
                        // Conditioning done today that no card above shows: a one-off.
                        if (data.picks.length > 0) return null;
                        const planned = new Set(data.conditioning.map((c) => c.name.slice(0, 40)));
                        if (data.familyWod) planned.add(data.familyWod.name.slice(0, 40));
                        const extra = data.conditioningDone.filter((c) => !planned.has(c.name.slice(0, 40)));
                        return extra.length > 0 ? (
                          <ul className="space-y-1 rounded-xl border border-hairline bg-surface px-4 py-3 text-sm">
                            {extra.map((c, i) => (
                              <li key={i}>
                                <span className="font-medium">{c.name}</span>
                                {c.result && <span className="tabular text-muted"> · {c.result}</span>}
                              </li>
                            ))}
                          </ul>
                        ) : null;
                      })()}

                    </>
                  )}
                </div>
              </section>
            ))}
          </div>
        )
      )}

      {/* Lift more (v0.903): after the day's last lift, a few more for it. */}
      {data?.liftMore && (
        <LiftMoreCard
          key={`${date}:${data.liftMore.group}`}
          userId={userId}
          dateISO={date}
          liftMore={data.liftMore}
          onChanged={() => setTick((n) => n + 1)}
        />
      )}

      {(state?.loggedOther?.length ?? 0) > 0 && (
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Additional</p>
          {/* Name only (v0.672); tap for what was done. */}
          {state!.loggedOther.map((g) => (
            <button
              key={g.name}
              type="button"
              onClick={() => (g.sport ? setEditSport(g) : setOtherOpen(g))}
              className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left hover:border-accent"
            >
              <CheckIcon className="h-4 w-4 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block line-clamp-2 text-sm font-semibold">{g.name}</span>
                <span className="block truncate text-xs text-muted">
                  {g.lines.length === 1 && g.lines[0].name === g.name
                    ? g.lines[0].summary
                    : `${g.lines.length} ${g.lines.length === 1 ? "movement" : "movements"}`}
                </span>
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
            </button>
          ))}
        </section>
      )}

      {otherOpen && (
        <Modal small title={otherOpen.name} onClose={() => setOtherOpen(null)}>
          <ul className="divide-y divide-hairline text-sm">
            {otherOpen.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>{l.name}</span>
                <span className="tabular text-right text-muted">{l.summary}</span>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {editSport?.sport && (
        <SportEditModal
          userId={userId}
          title={editSport.label}
          sport={editSport.sport}
          onClose={() => setEditSport(null)}
          onSaved={() => {
            setEditSport(null);
            setTick((n) => n + 1);
          }}
        />
      )}
      {/* The day's buttons (v0.813, like the app's): Train and Tools tiles;
          Log another opens a page of five choices. */}
      {data && (
        <div className="border-t border-hairline pt-5">
          <DayTools
            key={`tools:${date}`}
            userId={userId}
            dateISO={date}
            completedOnISO={completedOnISO}
            onChanged={() => setTick((n) => n + 1)}
            writeOwn={writeOwn}
            logOther={extra ? (kind, done) => extra(date, kind, done) : undefined}
            addCardio={(done, back) => (
              <AddCardioPage
                userId={userId}
                dateISO={date}
                completedOnISO={completedOnISO}
                unitSystem={unitSystem}
                onSaved={done}
                onClose={done}
                onBack={back}
              />
            )}
            onFamilyWod={() => setFwodPage(true)}
            hasFamilyWod={!!data.familyWod}
          />
        </div>
      )}
      {fwodPage && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-ground p-4">
          <div className="mx-auto max-w-2xl">
            <FamilyWodPage userId={userId} todayISO={todayISO} onBack={() => setFwodPage(false)} />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}

/** A Warm-up in the plan: done with a tap (tap again to undo), or skipped. */
function WarmupRow({
  userId,
  dateISO,
  plannedWorkoutId,
  name,
  routine,
  onChanged,
  done,
  skipped,
  onDone,
  onSkip,
  kind = "warmup",
  sport,
  onRemove,
}: {
  /** Added to this day only (v0.667): ✕ takes it off instead of Skip. */
  onRemove?: () => void;
  /** Mobility (v0.659) and Stretching (v0.663) show the same way. */
  kind?: "warmup" | "mobility" | "stretching";
  /** A sport on the day (v0.662): warm up for it or for the planned workout. */
  sport?: { label: string; forSport: boolean; onChange: (forSport: boolean) => void };
  userId: string;
  dateISO: string;
  plannedWorkoutId: string;
  name: string;
  /** Its routine (v0.622): tapping the card opens it; null is a plain check. */
  routine: WarmupRoutine | null;
  onChanged: () => void;
  done: boolean;
  skipped: boolean;
  onDone: (done: boolean) => void;
  onSkip: (skipped: boolean) => void;
}) {
  const finished = done && !skipped;
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-[3.5rem] items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3">
      <button type="button" onClick={() => setOpen(true)} className="min-w-0 flex-1 text-left">
        <span className="block line-clamp-2 text-sm font-semibold">{name}</span>
        {routine && routine.name !== name && <span className="block truncate text-xs text-muted">{routine.name}</span>}
      </button>
      {open && (
        <WarmupWindow
          userId={userId}
          dateISO={dateISO}
          kind={kind}
          sport={sport}
          plannedWorkoutId={plannedWorkoutId}
          routine={routine}
          done={finished}
          onDone={() => {
            onDone(true);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
          onChanged={onChanged}
        />
      )}
      {onRemove && <RemoveExtra name={name} onRemove={onRemove} />}
      {!finished && !onRemove && (
        <button
          type="button"
          aria-pressed={skipped}
          onClick={() => onSkip(!skipped)}
          className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-semibold ${
            skipped ? "border-hairline bg-ground text-muted" : "border-hairline bg-surface text-muted hover:border-accent"
          }`}
        >
          {skipped ? "Skipped" : "Skip"}
        </button>
      )}
      {!skipped && (
        // A hollow check in the accent colour that fills in once done (v0.629);
        // the card itself opens the routine.
        <button
          type="button"
          aria-pressed={finished}
          aria-label={finished ? `${name} done` : `Mark ${name} done`}
          onClick={() => onDone(!finished)}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-accent transition-colors ${
            finished ? "bg-accent text-on-accent" : "bg-surface text-accent hover:bg-accent/10"
          }`}
        >
          <CheckIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

const STRIP_LOOK: Record<StripState, { dot: string; label: string }> = {
  done: { dot: "bg-accent border-accent", label: "done" },
  partial: {
    dot: "border-accent bg-[linear-gradient(90deg,var(--color-accent)_50%,transparent_50%)]",
    label: "partly done",
  },
  // A rest day: a grey dot under its date (v0.650; was a dash).
  rest: { dot: "border-transparent bg-muted/45", label: "rest" },
  planned: { dot: "border-dashed border-muted bg-transparent", label: "planned" },
  open: { dot: "border-amber-500 bg-transparent", label: "not logged yet" },
  expired: { dot: "border-hairline bg-hairline", label: "missed" },
  today: { dot: "border-accent bg-transparent", label: "today" },
  none: { dot: "border-transparent bg-transparent", label: "nothing planned" },
};

/** Days the strip reaches, in 8-day server pages: ~2 months back, ~1 ahead. */
const STRIP_DAYS_BACK = STRIP_PAGES_BACK * 8;
const STRIP_DAYS_AHEAD = STRIP_PAGES_AHEAD * 8;
const pageOfOffset = (off: number) => (off > 0 ? Math.ceil(off / 8) : -Math.floor(-off / 8));

/**
 * The week strip (v0.653): scrolls freely, a day or many at a time; ‹ › jump
 * a week. Every date shows at once; dots fill in as their pages load. The
 * reset button (top right) comes back to today.
 */
function WeekStrip({
  days,
  overdue,
  today,
  selected,
  onPick,
  pages,
  onNeedPage,
  resetTick,
  onToday,
}: {
  days: WeekStripDay[];
  overdue: string[];
  today: string;
  selected: string;
  onPick: (d: string) => void;
  pages: Record<number, WeekStripDay[]>;
  onNeedPage: (p: number) => void;
  resetTick: number;
  onToday: () => void;
}) {
  const open = new Set(overdue);
  const all = useMemo(
    () => Array.from({ length: STRIP_DAYS_BACK + STRIP_DAYS_AHEAD + 1 }, (_, i) => addDays(today, i - STRIP_DAYS_BACK)),
    [today],
  );
  const byDate = useMemo(() => {
    const m = new Map<string, WeekStripDay>();
    for (const list of Object.values(pages)) for (const d of list) m.set(d.date, d);
    for (const d of days) m.set(d.date, d);
    return m;
  }, [pages, days]);
  const box = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(STRIP_DAYS_BACK - 7);
  const cellW = () => (box.current ? box.current.clientWidth / 8 : 40);
  const scrollToFirst = (i: number, smooth = true) => {
    const el = box.current;
    if (!el) return;
    el.scrollTo({ left: Math.max(0, Math.min(all.length - 8, i)) * cellW(), behavior: smooth ? "smooth" : "auto" });
  };
  // Open on the shown day (at the right end, like today), and again on reset.
  useEffect(() => {
    const idx = all.indexOf(selected);
    scrollToFirst((idx >= 0 ? idx : STRIP_DAYS_BACK) - 7, false);
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (resetTick) scrollToFirst(STRIP_DAYS_BACK - 7);
  }, [resetTick]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    onNeedPage(pageOfOffset(first - STRIP_DAYS_BACK));
    onNeedPage(pageOfOffset(first + 7 - STRIP_DAYS_BACK));
  }, [first, onNeedPage]);
  const offToday = first !== STRIP_DAYS_BACK - 7 || selected !== today;
  const arrow = "flex h-9 w-7 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-accent";
  return (
    <div>
      <div className="mb-1 flex h-5 justify-end">
        <button
          type="button"
          onClick={onToday}
          aria-label="Back to today"
          title="Back to today"
          className={`text-accent ${offToday ? "" : "invisible"}`}
          tabIndex={offToday ? 0 : -1}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        </button>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Earlier days" onClick={() => scrollToFirst(first - 7)} className={arrow}>
          ‹
        </button>
        <div
          ref={box}
          onScroll={(e) => setFirst(Math.round(e.currentTarget.scrollLeft / cellW()))}
          className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Days"
        >
          {all.map((iso) => {
            const d = byDate.get(iso) ?? { date: iso, task: null, rested: false, logged: false, restPlanned: false, planned: false };
            const st = stripState(d, today, open);
            const look = STRIP_LOOK[st];
            const on = iso === selected;
            const [, , dd] = iso.split("-").map(Number);
            return (
              <button
                key={iso}
                type="button"
                onClick={() => onPick(iso)}
                aria-pressed={on}
                aria-label={`${WEEKDAY_LONG[dayOfWeek(iso)]} ${dd}, ${look.label}`}
                className={`flex min-h-[3.75rem] shrink-0 basis-[12.5%] snap-start flex-col items-center justify-center gap-1 rounded-xl border text-xs transition-colors ${
                  on ? "border-accent bg-accent/5" : "border-transparent hover:bg-ground"
                }`}
              >
                <span className="text-[0.65rem] font-semibold uppercase text-muted">
                  {iso === today ? "Today" : WEEKDAY[dayOfWeek(iso)]}
                </span>
                <span className={`tabular font-semibold ${st === "rest" ? "text-muted" : ""}`}>{dd}</span>
                <span className={`h-2.5 w-2.5 rounded-full border-2 ${look.dot}`} aria-hidden />
              </button>
            );
          })}
        </div>
        <button type="button" aria-label="Later days" onClick={() => scrollToFirst(first + 7)} className={arrow}>
          ›
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

type Row = {
  key: number;
  /** What's typed; "" shows the hint. */
  w: string;
  r: string;
  s: string;
  /** Last time's (or the set above's) values, shown greyed. */
  hintW: number | null;
  hintR: number | null;
  hintS: number | null;
  /** Ticked and sent to the server. */
  saved: boolean;
  /** Added today, so it has no "last time" of its own. */
  added: boolean;
  /** The program's top set (work up to a top set). */
  top?: boolean;
  /** A 5/3/1 set's share of the training max (v0.619). */
  pct?: number;
  /** A 5/3/1 "+" set: as many good reps as you can (v0.620). */
  plus?: boolean;
  /** A warm-up set before the main sets (v0.621). */
  warmup?: boolean;
  /** A supplemental set after the main sets (BBB, FSL; v0.623). */
  supplemental?: boolean;
  /** A Max test single (0.928.0): made (ticked) or missed. */
  attempt?: boolean;
  /** Tried and not made (0.928.0): saved, never a lift or a best. */
  missed?: boolean;
};

const num = (v: string): number | null => {
  const n = Number(v.trim());
  return v.trim() !== "" && Number.isFinite(n) && n > 0 ? n : null;
};

/**
 * Working up to a bodyweight target (v0.708): for a reps or timed movement
 * with no weight, a target set's hint is last time's value for that set, not
 * the target, so ticking an empty box logs what was done last time. The
 * target stays in the scheme above ("Today 5 × 10"). The first time (no last
 * time for the set) and warm-up sets keep the target.
 */
function workUpHint(
  metric: Metric | undefined,
  t: { reps: number; seconds?: number; warmup?: boolean; weight: number | null } | undefined,
  l: { reps: number | null; seconds: number | null } | undefined,
): { r: number | null; s: number | null } | null {
  if (!t || !l || t.warmup || metric === "WEIGHT" || t.weight != null) return null;
  if (metric === "DURATION") return l.seconds != null ? { r: t.reps, s: l.seconds } : null;
  return l.reps != null ? { r: l.reps, s: t.seconds ?? null } : null;
}

function rowsFrom(log: MovementLog, metric?: Metric): Row[] {
  const last = log.last?.sets ?? [];
  // A program's targets fill the hints in place of last time; a target with no
  // weight yet (no training max) falls back to last time's weight.
  const target = log.target?.sets ?? [];
  let k = 0;
  if (log.sets.length > 0) {
    const done: Row[] = log.sets.map((s, i) => ({
      key: k++,
      w: s.weight != null ? fmtNumber(s.weight) : "",
      r: s.reps != null ? String(s.reps) : "",
      s: s.seconds != null ? String(s.seconds) : "",
      hintW: target[i] ? (target[i].weight ?? last[i]?.weight ?? null) : (last[i]?.weight ?? null),
      hintR: workUpHint(metric, target[i], last[i])?.r ?? (target[i] ? target[i].reps : (last[i]?.reps ?? null)),
      hintS: workUpHint(metric, target[i], last[i])?.s ?? target[i]?.seconds ?? last[i]?.seconds ?? null,
      saved: true,
      added: i >= Math.max(last.length, target.length),
      top: target[i]?.top,
      pct: target[i]?.pct,
      plus: target[i]?.plus,
      warmup: target[i]?.warmup,
      supplemental: target[i]?.supplemental,
      attempt: target[i]?.attempt,
      missed: s.missed,
    }));
    // The sets still to do stay after the ones logged (v0.631): leaving early
    // (or an accidental Log) never takes the rest of the workout with it. A
    // missed single ended the test (0.928.0): nothing heavier comes back.
    const rest = (done.some((d) => d.missed) ? [] : target.slice(done.length)).map((t, j) => {
      const i = done.length + j;
      return {
        key: k++,
        w: "",
        r: "",
        s: "",
        hintW: t.weight ?? last[i]?.weight ?? null,
        hintR: workUpHint(metric, t, last[i])?.r ?? t.reps,
        hintS: workUpHint(metric, t, last[i])?.s ?? t.seconds ?? last[i]?.seconds ?? null,
        saved: false,
        added: false,
        top: t.top,
        pct: t.pct,
        plus: t.plus,
        warmup: t.warmup,
        supplemental: t.supplemental,
        attempt: t.attempt,
      };
    });
    return [...done, ...rest];
  }
  if (target.length > 0) {
    return target.map((t, i) => ({
      key: k++,
      w: "",
      r: "",
      s: "",
      hintW: t.weight ?? last[i]?.weight ?? null,
      hintR: workUpHint(metric, t, last[i])?.r ?? t.reps,
      hintS: workUpHint(metric, t, last[i])?.s ?? t.seconds ?? last[i]?.seconds ?? null,
      saved: false,
      added: false,
      top: t.top,
      pct: t.pct,
      plus: t.plus,
      warmup: t.warmup,
      supplemental: t.supplemental,
      attempt: t.attempt,
    }));
  }
  if (last.length > 0) {
    return last.map((s) => ({
      key: k++,
      w: "",
      r: "",
      s: "",
      hintW: s.weight,
      hintR: s.reps,
      hintS: s.seconds,
      saved: false,
      added: false,
    }));
  }
  return [{ key: 0, w: "", r: "", s: "", hintW: null, hintR: null, hintS: null, saved: false, added: true }];
}

function lastText(s: MovementSetRow | undefined, metric: Metric): string {
  if (!s) return "";
  // A weighted hold (v0.864): "40 · 0:45".
  if (metric === "DURATION")
    return s.seconds != null ? `${s.weight != null && s.weight > 0 ? `${fmtNumber(s.weight)} · ` : ""}${fmtSeconds(s.seconds)}` : "";
  if (metric === "REPS") return s.reps != null ? `${s.reps}` : "";
  if (s.weight == null) return "";
  return s.reps != null ? `${fmtNumber(s.weight)} × ${s.reps}` : fmtNumber(s.weight);
}

/**
 * One movement, every set. Last time's sets fill each box as a greyed hint;
 * typing replaces only that box. ✓ saves the set straight away (the movement
 * is sent whole each time, so it's safe to repeat). Removing a saved set asks
 * first. Log finishes: it saves anything typed but not ticked, then goes
 * back to the day.
 */
/** A card for lifts done together (v0.895): named for them ("push-ups +
 *  pull-ups"); more than three, by the group's name. */
function flowTitle(f: { title: string; kind: string }, names: string[]): string {
  const n = names.filter(Boolean);
  return n.length > 0 && n.length <= 3 ? n.join(" + ") : f.title;
}

/**
 * A Core day on one screen (v0.639): each movement in its own section, the
 * way 5/3/1's warm-up and main sets are, and one Log for the whole workout.
 * Every set saves as it's ticked; Log also saves anything typed.
 */
const clockEntry = (s: string | number) => clockFromSeconds(typeof s === "number" ? s : s);

function CoreLogger({
  userId,
  dateISO,
  late,
  title,
  workoutId,
  moves,
  completedOnISO,
  onBack,
  test = false,
  flowKind,
}: {
  userId: string;
  dateISO: string;
  late: boolean;
  title: string;
  workoutId: string;
  /** A move's own planned workout (v0.894: a program's lifts done together
   *  can sit in different ones); else `workoutId`. */
  moves: { ex: PlanExercise; metric: Metric; workoutId?: string }[];
  /** The order, when the title doesn't give it (a program's lifts, v0.894). */
  flowKind?: WorkoutFlow | "density" | "clock";
  completedOnISO?: string;
  onBack: () => void;
  /** The month's test (v0.707): last time is the last test. */
  test?: boolean;
}) {
  const sections = useRef(new Map<string, SectionHandle>());
  const register = useCallback((slot: string, h: SectionHandle) => {
    sections.current.set(slot, h);
  }, []);
  const ordered = () =>
    moves.map((m) => sections.current.get(m.ex.poolExerciseId)).filter((h): h is SectionHandle => !!h);
  const [leaving, setLeaving] = useState(false);
  const [skipped, setSkipped] = useState(false);
  // The timer works on the next movement with open timed sets, and only that
  // one: a side-at-a-time movement gets Switch (v0.642).
  const [timing, setTiming] = useState<{ h: SectionHandle; sides: boolean; sets: number; name: string } | null>(null);
  const [effort, setEffort] = useState<Effort | null>(null);
  const [hurt, setHurt] = useState<HurtArea | null>(null);
  const timed = moves.some((m) => m.metric === "DURATION");
  // Pairs and circuits (v0.893): every set in the order it's done, not each
  // movement's sets together. Each movement reports its sets; the screen
  // lays out a row slot per set and the movement fills it.
  const flowAny = test ? null : (flowKind ?? flowFor(title));
  // A density pair (v0.894) alternates sets like a pair, against the clock.
  const density = flowAny === "density";
  const flow: WorkoutFlow | null = flowAny === "density" ? "pairs" : flowAny === "clock" ? null : flowAny;
  const densityMinutes = density ? ((s) => (s?.kind === "DENSITY" ? s.minutes : 15))(parseScheme(moves[0]?.ex.scheme)) : 0;
  const [densityOn, setDensityOn] = useState(false);
  const [setsOf, setSetsOf] = useState<Record<string, boolean[]>>({});
  const onRows = useCallback((slot: string, saved: boolean[]) => {
    setSetsOf((cur) => (cur[slot] && cur[slot].join() === saved.join() ? cur : { ...cur, [slot]: saved }));
  }, []);
  const [slotEls, setSlotEls] = useState<Record<string, HTMLElement | null>>({});
  // One callback per slot, kept, so React doesn't detach and re-attach each render.
  const slotRefs = useRef(new Map<string, (el: HTMLElement | null) => void>());
  const slotRef = (key: string) => {
    let f = slotRefs.current.get(key);
    if (!f) {
      f = (el: HTMLElement | null) => setSlotEls((cur) => (cur[key] === el ? cur : { ...cur, [key]: el }));
      slotRefs.current.set(key, f);
    }
    return f;
  };
  const order = flow ? flowOrder(flow, moves.map((m) => setsOf[m.ex.poolExerciseId]?.length ?? 0)) : null;
  const nextStep = order?.steps.find((st) => !setsOf[moves[st.move].ex.poolExerciseId]?.[st.set]);
  // Pyramid holds (v0.888): the McGill Big 3, round by round with its own timer.
  const pyramid = moves
    .map((m) => ({ m, s: parseScheme(m.ex.scheme) }))
    .filter((x): x is { m: (typeof moves)[number]; s: Extract<Scheme, { kind: "PYRAMID" }> } => x.s?.kind === "PYRAMID");
  const [guided, setGuided] = useState<{ handles: SectionHandle[]; moves: PyramidMove[]; hold: number } | null>(null);
  const startGuided = () => {
    const list = pyramid
      .map(({ m, s }) => {
        const h = sections.current.get(m.ex.poolExerciseId);
        const rungs = h?.rungs() ?? [];
        return h ? { h, move: { name: h.name(), rungs: rungs.length ? rungs : s.rungs, side: pyramidSide(h.name()) } } : null;
      })
      .filter((x): x is { h: SectionHandle; move: PyramidMove } => !!x && x.move.rungs.some((r) => r > 0));
    if (list.length) setGuided({ handles: list.map((x) => x.h), moves: list.map((x) => x.move), hold: pyramid[0].s.hold });
  };
  // Sets on a clock (Simple & Sinister, v0.901): swings then get-ups, each set
  // logged as its time runs out.
  const clocked = moves
    .map((m) => ({ m, s: parseScheme(m.ex.scheme) }))
    .filter((x): x is { m: (typeof moves)[number]; s: Extract<Scheme, { kind: "INTERVAL" }> } => x.s?.kind === "INTERVAL");
  const [clockRun, setClockRun] = useState<{ handles: SectionHandle[]; moves: IntervalMove[] } | null>(null);
  const startClock = () => {
    const list = clocked
      .map(({ m, s }) => {
        const h = sections.current.get(m.ex.poolExerciseId);
        const open = (h?.rungs() ?? []).filter((r) => r > 0).length;
        return h && open > 0 ? { h, move: { name: h.name(), sets: open, reps: s.reps, every: s.every } } : null;
      })
      .filter((x): x is { h: SectionHandle; move: IntervalMove } => !!x);
    if (list.length) setClockRun({ handles: list.map((x) => x.h), moves: list.map((x) => x.move) });
  };
  // Log logs what's typed; Back keeps it as a draft (v0.665).
  const finish = async (logTyped: boolean) => {
    setLeaving(true);
    await Promise.all(ordered().map((h) => h.save(logTyped).catch(() => {})));
    onBack();
  };
  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => void finish(false)}
        disabled={leaving}
        className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-sm font-semibold text-accent"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        {late ? dayLabel(dateISO) : "Today"}
      </button>
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {pyramid.length > 0 && !skipped && (
        <section className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm">
          <p className="font-semibold">One exercise at a time</p>
          <p className="mt-1 text-muted">
            Every rep is a {pyramid[0].s.hold}-second hold: 6, then 4, then 2, then the next exercise. Start runs it from
            your first open set.
          </p>
        </section>
      )}
      {order &&
        order.groups.map((g, gi) => {
          const rounds = Math.max(0, ...g.map((mi) => setsOf[moves[mi].ex.poolExerciseId]?.length ?? 0));
          if (rounds === 0) return null;
          return (
            <section key={gi} className="rounded-2xl border border-hairline bg-surface px-3 pb-3 sm:px-4">
              <p className="pb-1 pt-3 text-xs font-semibold uppercase tracking-widest text-muted">
                {density ? `Density pair · ${densityMinutes} min` : flow === "circuit" ? `Circuit · ${rounds} rounds` : "Alternate sets"}
              </p>
              {Array.from({ length: rounds }, (_, set) => (
                <div key={set} className={set > 0 ? "mt-2 border-t-2 border-hairline pt-1" : ""}>
                  {flow === "circuit" && (
                    <p className="pt-2 text-xs font-semibold text-muted">Round {set + 1}</p>
                  )}
                  {g
                    .filter((mi) => set < (setsOf[moves[mi].ex.poolExerciseId]?.length ?? 0))
                    .map((mi) => {
                      const key = `${moves[mi].ex.poolExerciseId}:${set}`;
                      const next = !skipped && nextStep?.move === mi && nextStep.set === set;
                      return (
                        <div
                          key={key}
                          ref={slotRef(key)}
                          className={next ? "-mx-2 rounded-xl bg-accent/[0.06] px-2" : ""}
                          aria-current={next ? "step" : undefined}
                        />
                      );
                    })}
                </div>
              ))}
            </section>
          );
        })}
      {moves.map(({ ex, metric, workoutId: moveWorkout }) => (
        <MovementLogger
          key={ex.poolExerciseId}
          userId={userId}
          dateISO={dateISO}
          late={late}
          workoutId={moveWorkout ?? workoutId}
          exercise={ex}
          metric={metric}
          completedOnISO={completedOnISO}
          onBack={() => {}}
          embedded={register}
          test={test}
          onRows={onRows}
          flowSlots={
            order
              ? (setsOf[ex.poolExerciseId] ?? []).map((_, i) => slotEls[`${ex.poolExerciseId}:${i}`] ?? null)
              : undefined
          }
        />
      ))}
      {!skipped && (
        <section className="rounded-2xl border border-hairline bg-surface px-4 py-3">
          <EffortPicker
            question={`How did ${title.replace(/^Core · /, "").toLowerCase()} feel?`}
            effort={effort}
            hurt={hurt}
            onChange={(e, h) => {
              setEffort(e);
              setHurt(h);
              for (const s of ordered()) s.feel(e, h);
            }}
          />
        </section>
      )}
      <div className="grid grid-cols-3 gap-2">
        <PlanActionTile
          icon={MoonIcon}
          label={skipped ? "Skipped" : "Skip"}
          dim={skipped}
          pressed={skipped}
          onClick={() => {
            const want = !skipped;
            setSkipped(want);
            for (const s of ordered()) void s.skip(want);
          }}
        />
        {density ? (
          <PlanActionTile icon={TimerIcon} label="Start" onClick={() => setDensityOn(true)} disabled={skipped} />
        ) : pyramid.length > 0 ? (
          <PlanActionTile icon={TimerIcon} label="Start" onClick={startGuided} disabled={skipped} />
        ) : clocked.length > 0 ? (
          <PlanActionTile icon={TimerIcon} label="Start" onClick={startClock} disabled={skipped} />
        ) : (
          <PlanActionTile
          icon={TimerIcon}
          label="Timer"
          onClick={() => {
            // In a pair or circuit (v0.893), the next timed set in the
            // workout's order; else the first movement with one open.
            const flowNext = order?.steps.find(
              (st) => moves[st.move].metric === "DURATION" && !setsOf[moves[st.move].ex.poolExerciseId]?.[st.set],
            );
            const h = flowNext
              ? sections.current.get(moves[flowNext.move].ex.poolExerciseId)
              : ordered().find((x) => x.openTimed() > 0);
            // One set at a time (v0.876.12), as in the app: a side-at-a-time
            // hold's pair, or one set; sets aren't run back to back.
            if (h) setTiming({ h, sides: h.sides(), sets: h.sides() ? Math.min(2, h.openTimed()) : 1, name: h.name() });
          }}
          disabled={!timed || skipped}
          />
        )}
        <PlanActionTile
          icon={CheckIcon}
          label={leaving ? "Saving" : "Log"}
          filled
          loading={leaving}
          disabled={leaving}
          onClick={() => void finish(true)}
        />
      </div>
      {/* Every timed hold, set after set with a get-ready and the time to
          switch (v0.835); a side-at-a-time one says Left/Right. */}
      {timing && (
        <SidesTimer
          name={timing.name}
          sets={Math.max(1, timing.sets)}
          sides={timing.sides}
          onDone={(list) => {
            timing.h.fillSeconds(list);
            setTiming(null);
          }}
          onClose={() => setTiming(null)}
        />      )}
      {densityOn && (
        <DensityTimer
          minutes={densityMinutes}
          names={ordered().map((h) => h.name())}
          onRound={() => {
            for (const h of ordered()) h.logNext();
          }}
          onClose={() => setDensityOn(false)}
        />
      )}
      {clockRun && (
        <IntervalTimer
          title={title}
          moves={clockRun.moves}
          onSet={(i) => clockRun.handles[i]?.logNext()}
          onClose={() => setClockRun(null)}
        />
      )}
      {guided && (
        <PyramidTimer
          title={title.replace(/^Core · /, "")}
          moves={guided.moves}
          hold={guided.hold}
          onDone={(done) => guided.handles.forEach((h, i) => h.fillReps(done[i] ?? []))}
          onClose={() => setGuided(null)}
        />
      )}
    </div>
  );
}

function MovementLogger({
  userId,
  dateISO,
  late,
  workoutId,
  exercise,
  metric,
  completedOnISO,
  onBack,
  embedded,
  test = false,
  preview = false,
  flowSlots,
  onRows,
}: {
  userId: string;
  dateISO: string;
  late: boolean;
  workoutId: string;
  exercise: PlanExercise;
  metric: Metric;
  completedOnISO?: string;
  onBack: () => void;
  /** One section of a Core day's screen (v0.639, v0.640): no back, Skip,
   *  Timer, Log or "how did it feel" of its own — the screen's do it through
   *  what's registered here. */
  embedded?: (slot: string, handle: SectionHandle) => void;
  /** Opened from the month's test card (v0.707): hints from the last test. */
  test?: boolean;
  /** A day still to come: shown read-only, nothing saved. */
  preview?: boolean;
  /** A workout done in pairs or a circuit (v0.893): where each set's row
   *  goes, in the order they're done; the movement shows nothing of its own. */
  flowSlots?: (HTMLElement | null)[];
  /** Each set ticked or not, for the day's screen to lay out and mark next. */
  onRows?: (slot: string, saved: boolean[]) => void;
}) {
  const slotId = exercise.poolExerciseId;
  const unit = metric === "WEIGHT" ? exercise.unit || "lb" : metric === "REPS" ? "reps" : "sec";

  const [log, setLog] = useState<MovementLog | null>(null);
  // Which side each set is, for a movement done a side at a time (v0.834):
  // alternating from the timer's first side, as the Sides timer runs it.
  const [timerSettings] = useTimerSettings();
  const [failed, setFailed] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const savedKey = rows.map((r) => (r.saved ? "1" : "0")).join("");
  useEffect(() => {
    onRows?.(exercise.poolExerciseId, savedKey ? savedKey.split("").map((c) => c === "1") : []);
  }, [savedKey, onRows, exercise.poolExerciseId]);
  const [doing, setDoing] = useState<{ id: string; name: string } | null>(null);
  const [picking, setPicking] = useState(false);
  const [confirmKey, setConfirmKey] = useState<number | null>(null);
  const [calcKey, setCalcKey] = useState<number | null>(null);
  // A timed movement's timer, for this set (v0.619): its time fills the set.
  const [timerKey, setTimerKey] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [leaving, setLeaving] = useState(false);
  // Log with sets still to do asks first (v0.631): finishing early keeps them.
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [effort, setEffort] = useState<Effort | null>(null);
  const [hurt, setHurt] = useState<HurtArea | null>(null);
  const [sugg, setSugg] = useState<Suggestion | null>(null);
  const nextKey = useRef(100);
  const latest = useRef<Row[]>([]);
  latest.current = rows;

  useEffect(() => {
    let live = true;
    loadMovementSets(userId, dateISO, slotId, null, test)
      .then((l) => {
        if (!live) return;
        setLog(l);
        setRows(withDraft(rowsFrom(l, metric), `${dateISO}|${slotId}`));
        setSkipped(l.skipped);
        setSugg(l.suggestion ?? null);
        setEffort((l.feedback?.effort as Effort | null) ?? null);
        setHurt((l.feedback?.hurt as HurtArea | null) ?? null);
        if (l.loggedAs) setDoing({ id: l.loggedAs.poolExerciseId, name: l.loggedAs.name });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [userId, dateISO, slotId]);

  const hintW = (r: Row) => r.hintW;
  // A timed hold with a weight in hand (v0.677.1): a weight beside each time.
  const holdUnit = metric === "DURATION" ? (log?.holdUnit ?? null) : null;
  const showW = metric === "WEIGHT" || !!holdUnit;
  const valueOf = (r: Row) => ({
    weight: showW ? (num(r.w) ?? hintW(r)) : null,
    reps: metric === "WEIGHT" || metric === "REPS" ? (num(r.r) ?? r.hintR) : null,
    seconds: metric === "DURATION" ? (num(r.s) ?? r.hintS) : null,
    ...(r.missed ? { missed: true } : {}),
  });
  const complete = (r: Row) => {
    const v = valueOf(r);
    return metric === "WEIGHT" ? v.weight != null : metric === "REPS" ? v.reps != null : v.seconds != null;
  };
  const typed = (r: Row) => r.w !== "" || r.r !== "" || r.s !== "";

  // Every save sends the movement's saved sets, in order.
  const persist = async (next: Row[], final = false) => {
    setStatus("saving");
    try {
      const res = await saveMovementSets({
        userId,
        dateISO,
        plannedWorkoutId: workoutId,
        slotId,
        loggedId: doing?.id ?? slotId,
        metric,
        unit,
        sets: next.filter((r) => r.saved).map(valueOf),
        completedOnISO: completedOnISO ?? null,
        final,
        // Sets still to tick and Log not pressed (v0.716): not done yet.
        open: !final && next.some((r) => !r.saved),
      });
      setStatus(res.ok ? "saved" : "error");
      return res.ok;
    } catch {
      setStatus("error");
      return false;
    }
  };

  const update = (key: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  // Missed (0.928.0): a Max test single tried and not made. It counts as
  // done and ends the test, so the heavier singles left go; again undoes it.
  const miss = (r: Row) => {
    let next: Row[];
    if (r.missed) {
      next = rows.map((x) => (x.key === r.key ? { ...x, missed: false, saved: false } : x));
    } else {
      const v = valueOf(r);
      if (v.weight == null) return;
      const at = rows.findIndex((x) => x.key === r.key);
      next = rows
        .filter((x, i) => i <= at || x.saved)
        .map((x) => (x.key === r.key ? { ...x, missed: true, saved: true, w: fmtNumber(v.weight!) } : x));
    }
    setRows(next);
    void persist(next);
  };

  const tick = (r: Row) => {
    let next: Row[];
    if (r.missed) {
      // Made after all.
      next = rows.map((x) => (x.key === r.key ? { ...x, missed: false } : x));
      setRows(next);
      void persist(next);
      return;
    }
    if (r.saved) {
      next = rows.map((x) => (x.key === r.key ? { ...x, saved: false } : x));
    } else {
      if (!complete(r)) return;
      const v = valueOf(r);
      next = rows.map((x) =>
        x.key === r.key
          ? {
              ...x,
              saved: true,
              w: v.weight != null ? fmtNumber(v.weight) : x.w,
              r: v.reps != null ? String(v.reps) : x.r,
              s: v.seconds != null ? String(v.seconds) : x.s,
            }
          : x,
      );
    }
    setRows(next);
    void persist(next);
  };

  const remove = (r: Row) => {
    const next = rows.filter((x) => x.key !== r.key);
    setRows(next);
    setConfirmKey(null);
    if (r.saved) void persist(next);
  };

  const addSet = () => {
    const prev = rows[rows.length - 1];
    const v = prev ? valueOf(prev) : { weight: null, reps: null, seconds: null };
    setRows([
      ...rows,
      {
        key: nextKey.current++,
        w: "",
        r: "",
        s: "",
        hintW: v.weight ?? null,
        hintR: v.reps,
        hintS: v.seconds,
        saved: false,
        added: true,
      },
    ]);
  };

  const sameAsLast = () => {
    const next = rows.map((r) => {
      if (!complete(r)) return r;
      const v = valueOf(r);
      return {
        ...r,
        saved: true,
        w: v.weight != null ? fmtNumber(v.weight) : "",
        r: v.reps != null ? String(v.reps) : "",
        s: v.seconds != null ? String(v.seconds) : "",
      };
    });
    setRows(next);
    void persist(next);
  };

  // Log saves anything typed (but not ticked) on the way out: the explicit
  // "done with this movement". Back never logs (v0.665): what's typed is kept
  // as a draft and is back, unticked, when the movement is opened again.
  const leave = async (logTyped = false) => {
    setLeaving(true);
    const cur = latest.current;
    const key = `${dateISO}|${slotId}`;
    if (!logTyped) {
      keepDraft(key, cur);
      if (cur.some((r) => r.saved)) await persist(cur, true);
      if (embedded) setLeaving(false);
      else onBack();
      return;
    }
    keepDraft(key, []);
    const next = cur.map((r) => (!r.saved && typed(r) && complete(r) ? { ...r, saved: true } : r));
    const changed = next.some((r, i) => r.saved !== cur[i].saved);
    if (changed || cur.some((r) => r.saved)) await persist(next, true);
    if (embedded) {
      setRows(next);
      setLeaving(false);
    } else onBack();
  };
  // What a Core day's screen can ask of this section (v0.640): save on Log,
  // skip with the rest, take the timer's time in its next open timed set,
  // and the workout's "how did it feel".
  const handleRef = useRef<SectionHandle | null>(null);
  handleRef.current = {
    save: (logTyped?: boolean) => leave(logTyped),
    skip: async (want: boolean) => {
      if (want !== skipped) await toggleSkip();
    },
    openTimed: () => (metric !== "DURATION" || skipped ? 0 : rows.filter((x) => !x.saved && x.s === "").length),
    sides: () => !!log?.sides,
    name: () => (doing ? doing.name : exercise.name),
    // A timer's times are logged and ticked (v0.893): the sets it timed are
    // done; the rest stay open.
    fillSeconds: (list: number[]) => {
      const open = rows.filter((x) => !x.saved && x.s === "");
      const next = rows.map((x) => {
        const i = open.findIndex((o) => o.key === x.key);
        return i >= 0 && i < list.length ? { ...x, s: String(Math.round(list[i])), saved: true } : x;
      });
      setRows(next);
      void persist(next);
    },
    feel: (e: Effort | null, h: HurtArea | null) => saveFeedback(e, h),
    // A set already ticked is 0, so the timer starts at the first open one (v0.890).
    rungs: () => (skipped ? [] : (log?.target?.sets ?? []).map((x, i) => (rows[i]?.saved ? 0 : (x.reps ?? 0)))),
    logNext: () => {
      if (skipped) return;
      const cur = latest.current;
      const open = cur.find((x) => !x.saved);
      const mark = (x: Row): Row => {
        const v = valueOf(x);
        return {
          ...x,
          saved: true,
          w: v.weight != null ? fmtNumber(v.weight) : x.w,
          r: v.reps != null ? String(v.reps) : x.r,
          s: v.seconds != null ? String(v.seconds) : x.s,
        };
      };
      let next: Row[];
      if (open) next = cur.map((x) => (x.key === open.key ? mark(x) : x));
      else {
        const prev = cur[cur.length - 1];
        const v = prev ? valueOf(prev) : { weight: null, reps: 5, seconds: null };
        next = [
          ...cur,
          mark({ key: nextKey.current++, w: "", r: "", s: "", hintW: v.weight ?? null, hintR: v.reps, hintS: v.seconds, saved: false, added: true }),
        ];
      }
      latest.current = next;
      setRows(next);
      void persist(next);
    },
    fillReps: (list: (number | null)[]) => {
      const next = rows.map((x, i) => (i < list.length && list[i] != null && !x.saved ? { ...x, r: String(list[i]), saved: true } : x));
      setRows(next);
      void persist(next);
    },
  };
  useEffect(() => {
    embedded?.(slotId, {
      save: (logTyped?: boolean) => handleRef.current!.save(logTyped),
      skip: (w) => handleRef.current!.skip(w),
      openTimed: () => handleRef.current!.openTimed(),
      sides: () => handleRef.current!.sides(),
      name: () => handleRef.current!.name(),
      fillSeconds: (list) => handleRef.current!.fillSeconds(list),
      feel: (e, h) => handleRef.current!.feel(e, h),
      rungs: () => handleRef.current!.rungs(),
      fillReps: (list) => handleRef.current!.fillReps(list),
      logNext: () => handleRef.current!.logNext(),
    });
  }, [embedded, slotId]);

  const toggleSkip = async () => {
    const want = !skipped;
    setSkipped(want);
    try {
      await skipMovement({ userId, dateISO, plannedWorkoutId: workoutId, poolExerciseId: slotId, skipped: want });
    } catch {
      setSkipped(!want);
    }
  };

  const swapTo = async (p: PoolPick | null) => {
    setPicking(false);
    setDoing(p ? { id: p.id, name: p.name } : null);
    try {
      const l = await loadMovementSets(userId, dateISO, slotId, p?.id ?? slotId, test);
      const last = l.last?.sets ?? [];
      setRows((rs) =>
        rs.map((r, i) =>
          r.saved || typed(r)
            ? r
            : { ...r, hintW: last[i]?.weight ?? null, hintR: last[i]?.reps ?? null, hintS: last[i]?.seconds ?? null },
        ),
      );
      setLog((cur) => (cur ? { ...cur, last: l.last, records: l.records } : l));
    } catch {
      /* keep the old hints */
    }
  };

  // How it felt / what hurt: the whole answer each time.
  const saveFeedback = (e: Effort | null, h: HurtArea | null) => {
    setEffort(e);
    setHurt(h);
    void saveMovementFeedback({ userId, dateISO, slot: slotId, effort: e, hurt: h }).catch(() => {});
  };

  // A suggestion's answer: "use" puts its weight in the top set's hint, "swap"
  // opens the picker, "programs" goes back to the day. Each hides it for today.
  const answerSugg = (answer: string) => {
    const s = sugg;
    if (!s) return;
    setSugg(null);
    void answerWorkoutSuggestion({ userId, dateISO, key: s.key, slot: slotId, answer }).catch(() => {});
    if (answer === "use" && s.weight != null) {
      const open = rows.filter((r) => !r.saved && r.w === "" && r.hintW != null);
      const max = Math.max(...open.map((r) => r.hintW as number));
      setRows((rs) =>
        rs.map((r) => (open.includes(r) && r.hintW === max ? { ...r, hintW: s.weight as number } : r)),
      );
    } else if (answer === "swap") {
      setPicking(true);
    } else if (answer === "programs") {
      void leave();
    }
  };

  const records = log?.records ?? [];
  // Today's heaviest at each exact rep count, from what's saved or typed.
  const todayAt = new Map<number, number>();
  for (const r of rows) {
    if (!r.saved && !typed(r)) continue;
    const v = valueOf(r);
    if (v.weight != null && v.reps != null) todayAt.set(v.reps, Math.max(todayAt.get(v.reps) ?? 0, v.weight));
  }
  // A carry's reps are a distance (v0.640): no best-at-reps chips.
  const repsUnit = log?.repsUnit ?? null;
  const chips = metric === "WEIGHT" && !repsUnit ? recordChips(records) : [];
  // New best only where a set beats history and today's earlier sets
  // (0.926.0), not on every set of a 5 × 10.
  const savedRows = rows.filter((x) => x.saved && !x.missed);
  const bestFlags = newBestFlags(savedRows.map((x) => valueOf(x)), records);
  const newBestKeys = new Set(savedRows.filter((_, i) => bestFlags[i]).map((x) => x.key));
  // A hold's best time (0.929.0): the longest before today; a new best only
  // where a hold beats it and today's earlier holds.
  const holdBest = metric === "DURATION" ? (log?.bestSeconds ?? null) : null;
  const holdBestKeys = new Set<number>();
  let holdTop = holdBest ?? 0;
  for (const x of savedRows) {
    const sec = valueOf(x).seconds;
    if (holdBest != null && sec != null && sec > holdTop) holdBestKeys.add(x.key);
    if (sec != null && sec > holdTop) holdTop = sec;
  }

  const anyEntered = rows.some((r) => r.saved || typed(r));
  const canLog = rows.some((r) => r.saved || (typed(r) && complete(r)));
  const calcRow = rows.find((r) => r.key === calcKey) ?? null;
  const nextUnsaved = rows.find((r) => !r.saved) ?? rows[rows.length - 1];
  const lastSets = log?.last?.sets ?? [];
  const hasHints = rows.some((r) => r.hintW != null || r.hintR != null || r.hintS != null);
  // A program that fixes each set's weight (5/3/1): no removing sets and no
  // moving the remaining weights (v0.619).
  const strict = rows.some((r) => r.pct != null);
  // A lift on a bar offers its plates in place of remove too (v0.791): a set
  // not done just isn't logged, and Log asks about it.
  const plates = strict || (metric === "WEIGHT" && !!log?.bar);
  const groupOf = (r: Row) => (r.warmup ? "warm" : r.supplemental ? "supp" : "main");
  const grouped = rows.some((r) => r.warmup || r.supplemental);
  // "5 × 10" (Boring But Big) or "5 × 5" (First Set Last).
  const suppRows = rows.filter((r) => r.supplemental);
  const suppLabel = suppRows.length ? `${suppRows.length} × ${suppRows[0].hintR ?? ""}` : "";
  // A Max test (0.928.0): a missed circle beside each single's check.
  const attempts = rows.some((r) => r.attempt);
  const cols = attempts
    ? showW
      ? "grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem_2.75rem_2.75rem] sm:grid-cols-[2rem_5.5rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem_2.75rem_2.75rem]"
      : "grid-cols-[2rem_minmax(0,1fr)_2.75rem_2.75rem_2.75rem] sm:grid-cols-[2rem_5.5rem_minmax(0,1fr)_2.75rem_2.75rem_2.75rem]"
    : showW
      ? "grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem_2.75rem] sm:grid-cols-[2rem_5.5rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem_2.75rem]"
      : "grid-cols-[2rem_minmax(0,1fr)_2.75rem_2.75rem] sm:grid-cols-[2rem_5.5rem_minmax(0,1fr)_2.75rem_2.75rem]";

  // One set's row (v0.893): in the movement's own card, or placed in a
  // workout's order (pairs, circuits) by the day's screen.
  const rowEl = (r: Row, i: number) => {
    const hw = hintW(r);
    const grp = groupOf(r);
    const n = i + 1 - rows.slice(0, i).filter((x) => groupOf(x) !== grp).length;
    return (
      <div className={`border-b border-hairline py-2 ${r.saved ? "bg-accent/[0.03]" : ""}`}>
        <div className={`grid ${cols} items-center gap-2`}>
          <span className="tabular pl-1 text-sm font-semibold">
            {grouped ? n : i + 1}
            {log?.sides && !grouped && (
              <span className="block text-[11px] font-semibold leading-none text-muted">
                {(i % 2 === 0) !== timerSettings.rightFirst ? "Left" : "Right"}
              </span>
            )}
            {r.pct != null && (
              <span className="block text-[11px] font-semibold leading-none text-accent">
                {Math.round(r.pct * 100)}%
              </span>
            )}
          </span>
          <span className="tabular hidden text-sm text-muted sm:block">
            {r.added ? "new" : lastText(lastSets[i], metric)}
          </span>
          {showW && (
            <input
              aria-label={`Weight, set ${i + 1}`}
              inputMode="decimal"
              value={r.w}
              placeholder={hw != null ? fmtNumber(hw) : ""}
              onChange={(e) =>
                update(r.key, { w: e.target.value, saved: r.saved && e.target.value === r.w })
              }
              className={`tabular h-11 w-full max-w-[6rem] rounded-lg border bg-surface px-3 text-base outline-none placeholder:text-muted/80 focus:border-accent ${r.w ? "border-accent/60" : "border-hairline bg-surface"}`}
            />
          )}
          {metric === "DURATION" ? (
            <input
              aria-label={`Time, set ${i + 1}`}
              inputMode="numeric"
              value={clockEntry(r.s)}
              placeholder={r.hintS != null ? clockEntry(r.hintS) : "0:00"}
              onChange={(e) => update(r.key, { s: secondsFromTyped(e.target.value), saved: false })}
              className={`tabular h-11 w-full max-w-[5.5rem] rounded-lg border bg-surface px-3 text-base outline-none placeholder:text-muted/80 focus:border-accent ${r.s ? "border-accent/60" : "border-hairline bg-surface"}`}
            />
          ) : (
            <input
              aria-label={`Reps, set ${i + 1}`}
              inputMode="numeric"
              value={r.r}
              placeholder={r.hintR != null ? `${r.hintR}${r.plus ? "+" : ""}` : ""}
              onChange={(e) => update(r.key, { r: e.target.value, saved: false })}
              className={`tabular h-11 w-full max-w-[4.5rem] rounded-lg border bg-surface px-3 text-base outline-none placeholder:text-muted/80 focus:border-accent ${r.r ? "border-accent/60" : "border-hairline bg-surface"}`}
            />
          )}
          {attempts &&
            (r.attempt ? (
              <button
                type="button"
                onClick={() => miss(r)}
                aria-label={r.missed ? `Undo missed: set ${i + 1}` : `Missed: set ${i + 1}`}
                aria-pressed={!!r.missed}
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                  r.missed ? "border-red-700 bg-red-700 text-white" : "border-hairline text-muted hover:border-red-700 hover:text-red-700"
                }`}
              >
                <XIcon className="h-4 w-4" />
              </button>
            ) : (
              <span />
            ))}
          <button
            type="button"
            onClick={() => tick(r)}
            aria-label={r.saved && !r.missed ? `Undo set ${i + 1}` : `Done: set ${i + 1}`}
            aria-pressed={r.saved && !r.missed}
            className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
              r.saved && !r.missed
                ? "border-accent bg-accent text-on-accent"
                : "border-accent/40 text-accent hover:border-accent"
            }`}
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          {plates ? (
            // A set the program fixed, or any set on a bar, isn't
            // removed: one left undone isn't logged. Its plates instead.
            <button
              type="button"
              onClick={() => setCalcKey(r.key)}
              aria-label={`Plates for set ${i + 1}`}
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink"
            >
              <DumbbellIcon className="h-4 w-4" />
            </button>
          ) : log?.pyramid || flowSlots ? (
            // A pyramid's sets are its rungs (v0.890): none removed.
            <span aria-hidden className="h-11 w-11" />
          ) : (
            <button
              type="button"
              onClick={() => (r.saved ? setConfirmKey(r.key) : remove(r))}
              aria-label={`Remove set ${i + 1}`}
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink"
            >
              <XIcon className="h-4 w-4" />
            </button>
          )}
        </div>
        {(() => {
          // Once, on the first set over it, and gone when that
          // set is ticked (v0.860.1: not on every set).
          const jumpOf = (x: Row) =>
            metric !== "WEIGHT" || (!x.saved && !typed(x)) ? null : bigJump(valueOf(x).weight, log?.recentTop ?? null);
          const first = rows.find((x) => jumpOf(x) != null);
          if (!first || first.key !== r.key || r.saved) return null;
          const pct = jumpOf(r);
          return pct != null ? (
            <p className="mt-1 pl-10 text-xs font-semibold text-amber-700">
              {pct}% over your recent top. Make sure it&rsquo;s the weight you meant.
            </p>
          ) : null;
        })()}
        {r.saved && metric === "DURATION" && holdBestKeys.has(r.key) && (
          <p className="mt-1 pl-10 text-xs font-semibold text-emerald-700">New best</p>
        )}
        {r.saved && metric === "WEIGHT" && newBestKeys.has(r.key) && (
          <p className="mt-1 pl-10 text-xs font-semibold text-emerald-700">
            {/* A carry's reps are a distance (0.927.0): "for 40 yd". */}
            New best for {valueOf(r).reps} {repsUnit ?? (valueOf(r).reps === 1 ? "rep" : "reps")}
          </p>
        )}
        {confirmKey === r.key && (
          <div className="mt-2 flex flex-wrap items-center justify-end gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm">
            <span className="mr-auto">
              Remove set {i + 1} ({lastText(valueOf(r) as MovementSetRow, metric)})?
            </span>
            <button
              type="button"
              onClick={() => remove(r)}
              className="inline-flex h-9 items-center rounded-full bg-red-700 px-4 text-xs font-semibold text-white"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmKey(null)}
              className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-4 text-xs font-semibold"
            >
              Keep
            </button>
          </div>
        )}
      </div>
    );
  };

  const view = (
    <div className="space-y-4">
      {!embedded && !preview && (
        <button
          type="button"
          onClick={() => void leave(false)}
          disabled={leaving}
          className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-sm font-semibold text-accent"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {late ? dayLabel(dateISO) : "Today"}
        </button>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h3
          className={
            embedded
              ? "text-xs font-semibold uppercase tracking-widest text-muted"
              : "font-display text-xl font-semibold"
          }
        >
          {doing ? doing.name : exercise.name}
          {doing && <span className="ml-2 text-sm font-normal text-muted">instead of {exercise.name}</span>}
        </h3>
        <MovementInfo
          name={doing ? doing.name : exercise.name}
          about={log && log.name === (doing ? doing.name : exercise.name) ? log.about : null}
          className="-ml-2"
        />
        <button
          type="button"
          onClick={() => (doing ? swapTo(null) : setPicking(true))}
          className={SECONDARY_SM}
        >
          <SwapIcon className="h-3.5 w-3.5" />
          {doing ? "Undo swap" : "Swap"}
        </button>
        <span className="ml-auto text-xs text-muted" aria-live="polite">
          {status === "saving"
            ? "Saving…"
            : status === "saved"
              ? "Saved"
              : status === "error"
                ? "Not saved. Try again."
                : log?.last
                  ? `Last time ${log.last.date.slice(5).replace("-", "/")}${log.last.effort && EFFORT_LABEL[log.last.effort as Effort] ? ` · ${EFFORT_LABEL[log.last.effort as Effort]}` : ""}`
                  : ""}
        </span>
      </div>

      {sugg && !skipped && <SuggestionCard s={sugg} onAnswer={answerSugg} />}

      {/* The program, its week and cycle (v0.783: no "Today <sets>" on a
          program's lift); a lift without a program shows its sets. */}
      {log?.target && (log.target.title || log.target.scheme) && (
        <p className="text-sm">
          <span className="font-semibold">{log.target.title || log.target.scheme}</span>
          {log.target.up && <span className="font-semibold text-emerald-700"> · {log.target.up}</span>}
        </p>
      )}

      {holdBest != null && (
        <div className="flex flex-wrap gap-1.5" aria-label="Best time">
          <span
            className={`tabular inline-flex items-baseline gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
              holdTop > holdBest ? "border-emerald-200 bg-emerald-50" : "border-hairline bg-surface"
            }`}
          >
            <span className="text-muted">Best</span>
            <span className={`font-bold ${holdTop > holdBest ? "text-emerald-700" : "text-ink"}`}>{fmtSeconds(holdTop)}</span>
          </span>
        </div>
      )}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Best weight by reps">
          {chips.map((c) => {
            const now = todayAt.get(c.reps);
            const beat = now != null && now > c.weight;
            return (
              <span
                key={c.reps}
                className={`tabular inline-flex items-baseline gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                  beat ? "border-emerald-200 bg-emerald-50" : "border-hairline bg-surface"
                }`}
              >
                <span className="text-muted">
                  {c.reps} {c.reps === 1 ? "rep" : "reps"}
                </span>
                <span className={`font-bold ${beat ? "text-emerald-700" : "text-ink"}`}>
                  {fmtNumber(beat ? (now as number) : c.weight)}
                </span>
              </span>
            );
          })}
        </div>
      )}

      {picking && <SwapPicker exercise={exercise} onPick={(p) => void swapTo(p)} onClose={() => setPicking(false)} />}

      {failed ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">Couldn&rsquo;t load this movement. Try again.</p>
      ) : !log ? (
        <p className="rounded-xl bg-ground/50 p-3 text-sm text-muted">Loading&hellip;</p>
      ) : (
        <>
          <div className="rounded-2xl border border-hairline bg-surface px-3 pb-3 sm:px-4">
            <div
              className={`grid ${cols} items-center gap-2 border-b border-hairline py-2 text-xs font-semibold text-muted`}
            >
              <span>Set</span>
              <span className="hidden sm:block">Last time</span>
              {showW && <span>Weight ({holdUnit ?? unit})</span>}
              <span>{metric === "DURATION" ? "Time" : repsUnit === "lengths" ? "Lengths" : repsUnit ? `Distance (${repsUnit})` : "Reps"}</span>
              {attempts && <span />}
              <span className="text-center">Done</span>
              <span />
            </div>
            {rows.map((r, i) => {
              // Warm-up, main and supplemental sets each under their own
              // heading, numbered from 1 (v0.623).
              const grp = groupOf(r);
              const startsGroup = grouped && (i === 0 || groupOf(rows[i - 1]) !== grp);
              return (
                <div key={r.key}>
                  {startsGroup && (
                    <p
                      className={`pb-1 text-xs font-semibold uppercase tracking-widest text-muted ${i > 0 ? "pt-4" : "pt-1"}`}
                    >
                      {grp === "warm" ? "Warm-up" : grp === "supp" ? suppLabel : "Main sets"}
                    </p>
                  )}
                  {rowEl(r, i)}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center gap-2 pt-3">
              {/* A pyramid's sets are its rungs (v0.890): none added. */}
              {!log?.pyramid && (
              <button
                type="button"
                onClick={addSet}
                className={SECONDARY_LG}
              >
                <PlusIcon className="h-4 w-4" />
                Add set
              </button>
              )}
              {!anyEntered && hasHints && !embedded && (
                <button
                  type="button"
                  onClick={sameAsLast}
                  className="inline-flex h-11 items-center rounded-full border border-accent/30 bg-accent/5 px-4 text-sm font-semibold text-accent hover:bg-accent/10"
                >
                  Same as last time
                </button>
              )}
            </div>
          </div>

          {rows.some((r) => r.saved) && !skipped && !embedded && (
            <section className="rounded-2xl border border-hairline bg-surface px-4 py-3">
              <EffortPicker
                question={`How did ${(doing?.name ?? exercise.name).toLowerCase()} feel?`}
                effort={effort}
                hurt={hurt}
                onChange={(e, h) => saveFeedback(e, h)}
              />
            </section>
          )}

          {embedded ? null : (
          <div className="grid grid-cols-3 gap-2">
            <PlanActionTile
              icon={MoonIcon}
              label={skipped ? "Skipped" : "Skip"}
              dim={skipped}
              pressed={skipped}
              onClick={() => void toggleSkip()}
            />
            <PlanActionTile
              icon={metric === "DURATION" ? TimerIcon : DumbbellIcon}
              label={metric === "DURATION" ? "Timer" : "Calculator"}
              onClick={() =>
                metric === "DURATION"
                  ? setTimerKey(nextUnsaved?.key ?? rows.at(-1)?.key ?? null)
                  : setCalcKey(nextUnsaved?.key ?? null)
              }
              disabled={metric !== "WEIGHT" && metric !== "DURATION"}
            />
            <PlanActionTile
              icon={CheckIcon}
              label={leaving ? "Saving" : "Log"}
              filled
              loading={leaving}
              disabled={leaving || !canLog}
              onClick={() => {
                const left = rows.filter((r) => !r.saved && !(typed(r) && complete(r))).length;
                if (left > 0) setConfirmLeave(true);
                else void leave(true);
              }}
            />
          </div>
          )}
          {confirmLeave && (
            <Modal small title="Log with missed sets?" onClose={() => setConfirmLeave(false)}>
              <p className="text-sm">
                {(() => {
                  const left = rows.filter((r) => !r.saved && !(typed(r) && complete(r))).length;
                  return `${left} ${left === 1 ? "set isn't" : "sets aren't"} done. ${left === 1 ? "It won't" : "They won't"} be logged, and this movement will be finished.`;
                })()}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button type="button" onClick={() => setConfirmLeave(false)} className={PRIMARY_BTN}>
                  Keep going
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmLeave(false);
                    void leave(true);
                  }}
                  className={SECONDARY_BTN}
                >
                  Log
                </button>
              </div>
            </Modal>
          )}
        </>
      )}

      {timerKey != null && (
        <ConditioningTimer
          userId={userId}
          workout={{
            name: doing?.name ?? exercise.name,
            type: "FOR_TIME",
            capSec: null,
            movements: [],
            resultLabel: "Time",
            today: null,
          }}
          lastText={null}
          logLabel={`Use for set ${rows.findIndex((r) => r.key === timerKey) + 1}`}
          onLog={async (seconds) => {
            // The timed set is logged and ticked (v0.893).
            const next = rows.map((x) => (x.key === timerKey ? { ...x, s: String(Math.round(seconds)), saved: true } : x));
            setRows(next);
            void persist(next);
            setTimerKey(null);
          }}
          onClose={() => setTimerKey(null)}
        />
      )}

      {calcKey != null && (
        <WeightCalculator
          onClose={() => setCalcKey(null)}
          ez={log?.bar === "ez"}
          startTotal={calcRow && unit === "lb" ? (valueOf(calcRow).weight ?? undefined) : undefined}
          useLabel={calcRow ? `Use for set ${rows.indexOf(calcRow) + 1}` : undefined}
          onUse={
            calcRow && unit === "lb"
              ? (total) => {
                  update(calcRow.key, { w: fmtNumber(total), saved: false });
                  setCalcKey(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
  if (flowSlots && !preview) {
    // In a workout's order (v0.893): each set's row where the day's screen
    // put it, under the movement's name; its swap with its first set.
    const name = doing ? doing.name : exercise.name;
    return (
      <>
        {log &&
          !failed &&
          rows.map((r, i) => {
            const el = flowSlots[i];
            return el
              ? createPortal(
                  <div className={skipped ? "opacity-50" : ""}>
                    <div className="flex flex-wrap items-center gap-x-2 pt-2 text-sm">
                      <span className="font-semibold">{name}</span>
                      {i === 0 && log.target?.scheme && <span className="text-muted">{log.target.scheme}</span>}
                      {i === 0 && (
                        <>
                          <MovementInfo name={name} about={log.name === name ? log.about : null} className="-my-2" />
                          <button
                            type="button"
                            onClick={() => (doing ? swapTo(null) : setPicking(true))}
                            className="ml-auto text-xs font-semibold text-accent"
                          >
                            {doing ? "Undo swap" : "Swap"}
                          </button>
                        </>
                      )}
                    </div>
                    {rowEl(r, i)}
                  </div>,
                  el,
                  `${slotId}:${r.key}`,
                )
              : null;
          })}
        {picking && <SwapPicker exercise={exercise} onPick={(p) => void swapTo(p)} onClose={() => setPicking(false)} />}
      </>
    );
  }
  if (!preview) return view;
  // A day still to come (v0.730): the planned sets and weights, read-only.
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-sm font-semibold text-accent"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        {dayLabel(dateISO)}
      </button>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">Preview</p>
      <div className="pointer-events-none opacity-55" aria-disabled>
        {view}
      </div>
    </div>
  );
}

/**
 * One suggestion: what and why, with its choices. Never applied on its own;
 * answering hides it for the day.
 */
function SuggestionCard({ s, onAnswer }: { s: Suggestion; onAnswer: (answer: string) => void }) {
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-l-4 border-accent/40 border-l-accent bg-surface px-4 py-3 shadow-sm">
      <span className="min-w-[14rem] flex-1">
        <span className="block text-sm font-semibold">{s.title}</span>
        <span className="block text-xs text-muted">{s.why}</span>
      </span>
      <span className="flex flex-wrap gap-2">
        {s.actions.map((a, i) => (
          <button
            key={a.answer}
            type="button"
            onClick={() => onAnswer(a.answer)}
            className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold ${
              i === 0 ? "border-accent bg-accent text-on-accent" : "border-hairline bg-surface hover:border-accent"
            }`}
          >
            {a.label}
          </button>
        ))}
      </span>
    </section>
  );
}

/** The plank test's pool id on a core day that has it this month (it's planned first). */
/** The month's test movements on a rotation day (they come first): the
 *  plank on Core, three holds on Isometric (v0.661). */
/** An Isometric test card's line before anything's logged (v0.707): last
 *  test's holds in order, or null when there's no earlier test. */
function lastTestLine(parts: string[]): string | null {
  return parts.every((p) => p) ? `Last time ${parts.join(" \u00b7 ")}` : null;
}

function coreTestIds(w: PlanWorkout): string[] {
  return w.exercises.slice(0, testCountFor(w.core)).map((e) => e.poolExerciseId);
}

/** A sport's warm-up on its day (v0.662): optional, never part of the plan.
 *  A white card like the Warm-up's (v0.671), with Skip and a done check; the
 *  card opens its routine with timers. */
function SportWarmupRow({
  label,
  routine,
  state,
  onState,
}: {
  label: string;
  routine: WarmupRoutine;
  state: "done" | "skip" | null;
  onState: (st: "done" | "skip" | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const title = `${label} warm-up`;
  const done = state === "done";
  const skipped = state === "skip";
  return (
    <div className="flex min-h-[3.5rem] items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3">
      <button type="button" onClick={() => setOpen(true)} className="min-w-0 flex-1 text-left">
        <span className="block text-sm font-semibold leading-snug">{title}</span>
        <span className="block truncate text-xs text-muted">{routine.name}</span>
      </button>
      {!done && (
        <button
          type="button"
          aria-pressed={skipped}
          onClick={() => onState(skipped ? null : "skip")}
          className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-semibold ${
            skipped ? "border-hairline bg-ground text-muted" : "border-hairline bg-surface text-muted hover:border-accent"
          }`}
        >
          {skipped ? "Skipped" : "Skip"}
        </button>
      )}
      {!skipped && (
        <button
          type="button"
          aria-pressed={done}
          aria-label={done ? `${title} done` : `Mark ${title} done`}
          onClick={() => onState(done ? null : "done")}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-accent transition-colors ${
            done ? "bg-accent text-on-accent" : "bg-surface text-accent hover:bg-accent/10"
          }`}
        >
          <CheckIcon className="h-5 w-5" />
        </button>
      )}
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <WarmupSteps steps={routine.steps} storeKey={`sport.${routine.id}`} />
        </Modal>
      )}
    </div>
  );
}

/** A day extra (v0.667) as a plan entry, so the day lays it out like one. */
function extraWorkout(x: DayExtraView): PlanWorkout {
  return {
    id: x.id,
    name: x.name,
    category: x.category,
    muscleGroup: (x.group as PlanWorkout["muscleGroup"]) ?? null,
    isRest: false,
    warmup: x.routine?.id ?? null,
    core: x.kind === "iso" ? { rotation: [x.ref], test: false, at: 0, withTest: false, kind: "iso" } : null,
    hiit: null,
    exercises: x.moves.map((m) => ({
      id: `${x.id}:${m.poolExerciseId}`,
      poolExerciseId: m.poolExerciseId,
      name: m.name,
      muscleGroup: null,
      tracked: true,
      metric: m.metric,
      scheme: m.scheme,
      unit: m.metric === "DURATION" ? "sec" : m.metric === "REPS" ? "reps" : "lb",
    })),
  };
}

/** ✕ on a day extra's card: takes it off the day. */
function RemoveExtra({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Remove ${name}`}
      onClick={onRemove}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink"
    >
      <XIcon className="h-4 w-4" />
    </button>
  );
}
