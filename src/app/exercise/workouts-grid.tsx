"use client";

import { Select } from "@/components/select";

import { groupMoves } from "@/lib/workouts/group-moves";

import { ExtraLiftsCard } from "./lift-more";
import { ElevationPanel } from "./elevation-panel";
import { RestSquare } from "./rest-square";
import { CHIP, PRIMARY_BTN, SECONDARY_BTN, SECONDARY_LG, SECTION_CARD, SECTION_LABEL } from "./buttons";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import { PersonAvatar } from "@/components/person-filter";
import {
  CheckIcon,
  DumbbellIcon,
  BookIcon,
  FlameIcon,
  PlusIcon,
  TrashIcon,
  RefreshIcon,
  TrophyIcon,
  ClockIcon,
} from "@/components/icons";
import {
  deleteWorkoutSession,
  logCustomWorkout,
  logHiitWorkout,
  createAndLogHiitWorkout,
  requestShareHiitWorkout,
} from "@/lib/actions/workouts";
import { PlanBuilder } from "./plan-builder";
import { RotationBuilder } from "./rotation-builder";
import { WarmupLibrary } from "./warmup-window";
import { DayLog } from "./day-log";
import { MovementInfo } from "@/components/movement-info";
import { WeeklyTraining } from "./weekly-training";
import { CoreCard, CoreOverview, CorePage, LiftPage, LiftRows } from "./lift-page";
import { SoreSpots, soreRegions } from "./sore-spots";
import { WorkoutPauseButton, WorkoutPausePage } from "./workout-pause";
import { ActionButton, ActionGroup } from "./action-button";
import { FamilyWodButton, FamilyWodPage } from "./family-wod";
import type { SoreSpot } from "@/lib/workouts/sore";
import { OTHER_BLOCK, OTHER_LABEL, blockOf, dayGroupOf } from "@/lib/workouts/day-groups";
import { CARDIO_COLOR, CONDITIONING_COLOR, CardioCard, CardioPage, ConditioningCard, ConditioningPage } from "./endurance-charts";
import { Modal } from "./plan-file-panel";
import type { CoreMove } from "@/lib/workouts/core-moves";
import { ProgramCard, ProgramSection } from "./program-card";
import { SavedPlans } from "./saved-plans";
import { WeightCalculator } from "./weight-calculator";
import type {
  PersonWorkout,
  PoolEntry,
  BoardHiitWorkout,
} from "@/lib/queries/workouts";
import type { WeeklyActivity } from "@/lib/queries/weekly-activity";
import {
  CATEGORY_LABEL,
  MUSCLE_GROUPS,
  MUSCLE_GROUP_LABEL,
  POOL_CATEGORIES,
  WORKOUT_TYPES,
  WORKOUT_TYPE_LABEL,
  formatHiitMovement,
  hiitResult,
  type Metric,
  type UnitSystem,
  type WorkoutCategory,
  type WorkoutType,
} from "@/lib/workouts/catalog";
import BodyMap from "@/components/body-map";
import type { HeatMap } from "@/lib/workouts/heat";
import { focusGroups } from "@/lib/workouts/focus";
import {
  HeatGroupSummary,
  EnduranceHeart,
  TrainDetail,
  TrainKey,
  trainAvailable,
  trainFills,
  PlankBench,
  heatGroupOf,
  rangeOf,
  useHeatPrefs,
} from "./heat-view";
import {
  groupsFor,
  NAV_LABEL,
  navRegionFor,
  type NavRegion,
} from "@/lib/workouts/involvement";

type Step = "menu" | "plan" | "log" | "history" | "browse" | "rotation" | "warmups" | "familywod" | "pause" | "hiit" | "saved";

export function WorkoutsGrid({
  people,
  personal = false,
  weeklyActivity = [],
  unitSystem,
  pool,
  hiitWorkouts,
  todayISO,
  todayDow,
}: {
  people: PersonWorkout[];
  personal?: boolean;
  weeklyActivity?: WeeklyActivity[];
  unitSystem: UnitSystem;
  pool: PoolEntry[];
  hiitWorkouts: BoardHiitWorkout[];
  todayISO: string;
  todayDow: number;
}) {
  const [openId, setOpenId] = useState<string | null>(
    personal ? (people[0]?.user.id ?? null) : null,
  );
  const [step, setStep] = useState<Step>("menu");
  // Two tabs (v0.786): Progress (the charts) and Train (the plan and the buttons).
  const [tab, setTab] = useState<"progress" | "train">("progress");
  const [routineKind, setRoutineKind] = useState<"warmup" | "mobility" | "stretching">("warmup");

  // The overlay is one scrolling container and the steps swap inside it, so
  // scrolling down the menu to reach "Recent workouts" and then opening it
  // left the new screen scrolled to the same offset — which reads as the list
  // opening at its bottom. Every step starts at the top.
  const paneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    paneRef.current?.scrollTo({ top: 0 });
  }, [step]);
  const [calcOpen, setCalcOpen] = useState(false);
  const [browseFilter, setBrowseFilter] = useState<"regular" | "hero">(
    "regular",
  );
  // Which side of the screen the opened card was tapped on, so the pop-out
  // grows outward from roughly where it sat rather than always from centre.
  const [origin, setOrigin] = useState("center top");
  const [editingHistory, setEditingHistory] = useState(false);
  /** The Recent entry whose elevation is open (v0.823). */
  const [elevOpen, setElevOpen] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const openFrom = (id: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const mid = r.left + r.width / 2;
    const third = window.innerWidth / 3;
    const x = mid < third ? "left" : mid > third * 2 ? "right" : "center";
    setOrigin(`${x} top`);
    setOpenId(id);
    setStep("menu");
  };

  const open = people.find((p) => p.user.id === openId) ?? null;
  const hasPlan = open ? open.plan.some((d) => d.workouts.length > 0) : false;
  // Named workouts available to this person: the shared library plus their own.
  const browsable = open
    ? hiitWorkouts.filter(
        (w) => w.ownerId === null || w.ownerId === open.user.id,
      )
    : [];

  const close = () => setOpenId(null);
  // The full-screen pane scrolls itself; lock the page behind it so there's
  // one scroll bar, not two (v0.842.1).
  const overlayOpen = open != null && !personal;
  useEffect(() => {
    if (!overlayOpen) return;
    const html = document.documentElement;
    const before = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = before[0];
      document.body.style.overflow = before[1];
    };
  }, [overlayOpen]);
  return (
    <>
      {!personal && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p) => {
            return (
              <button
                key={p.user.id}
                type="button"
                onClick={(e) => openFrom(p.user.id, e.currentTarget)}
                className="hover-bounce group flex flex-col rounded-xl border border-hairline bg-surface p-5 text-left outline-none transition-colors hover:border-accent"
              >
                <div className="flex items-start justify-between gap-3">
                  <PersonAvatar
                    name={p.user.name}
                    color={p.user.color}
                    avatarPath={p.user.avatarPath}
                    avatarPosition={p.user.avatarPosition}
                  />
                </div>
                <div className="mt-2">
                  <TileStatus person={p} />
                </div>
                {/* Preview of the actions — icons only and softly out of focus at
                    rest; they come sharp (and gain their labels) once the card is
                    tapped open. */}
                <div className="mt-4 grid grid-cols-3 gap-3" aria-hidden>
                  <ActionChip icon={DumbbellIcon} />
                  <ActionChip icon={FlameIcon} />
                  <ActionChip icon={BookIcon} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {open && (
        <div
          ref={paneRef}
          className={
            personal
              ? ""
              : "animate-backdrop-fade fixed inset-0 z-50 overflow-y-auto bg-ground"
          }
          role={personal ? undefined : "dialog"}
          aria-modal={personal ? undefined : "true"}
          aria-label={personal ? undefined : `${open.user.name}'s workouts`}
          onClick={personal ? undefined : close}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={personal ? undefined : { transformOrigin: origin }}
            className={
              // Full screen (v0.683) so the charts get the width; the
              // content keeps a readable column on wide screens.
              personal ? "w-full" : "animate-card-zoom mx-auto w-full max-w-6xl sm:p-4"
            }
          >
            <div className={personal ? "rounded-2xl border border-hairline bg-surface p-6 shadow-xl" : "min-h-screen bg-surface p-4 sm:min-h-0 sm:rounded-2xl sm:border sm:border-hairline sm:p-6"}>
              {!personal && (
                <div className="flex items-start justify-between gap-3">
                  <PersonAvatar
                    name={open.user.name}
                    color={open.user.color}
                    avatarPath={open.user.avatarPath}
                    avatarPosition={open.user.avatarPosition}
                  />
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-black/5 hover:text-ink"
                  >
                    ✕
                  </button>
                </div>
              )}

              {step === "menu" && (
                <div className="mt-5 space-y-5">
                  {personal && (
                    <PersonalTop
                      open={open}
                      todayDow={todayDow}
                      todayISO={todayISO}
                      weekly={weeklyActivity}
                    />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                      Today
                    </p>
                    {open.today.rested ? (
                      <p className="mt-1 text-lg font-semibold">Rest day taken</p>
                    ) : open.todayWorkouts.length > 0 ? (
                      <ul className="mt-2 space-y-1.5">
                        {open.todayWorkouts.map((w) => (
                          <li
                            key={w.id}
                            className="flex items-center gap-2 rounded-xl border border-hairline bg-ground/40 px-3 py-2"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">
                                {w.label}
                              </p>
                              {w.result && (
                                <p className="truncate text-xs text-muted">
                                  {w.result}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${w.label}`}
                              onClick={() =>
                                startTransition(() => deleteWorkoutSession(w.id))
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-black/5 hover:text-red-700"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : open.today.workedOut ? (
                      <p className="mt-1 text-lg font-semibold text-accent">
                        Worked out
                      </p>
                    ) : open.today.paused ? (
                      <p className="mt-1 text-lg font-semibold">
                        Paused for {open.today.paused}
                      </p>
                    ) : open.todayPlanned.length > 0 ? (
                      // The body map below highlights today's muscle groups,
                      // so naming them here said the same word three times.
                      null
                    ) : hasPlan ? (
                      <p className="mt-1 text-lg font-semibold">Rest day</p>
                    ) : (
                      <p className="mt-1 text-sm text-muted">No plan yet.</p>
                    )}
                  </div>

                  <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-ground p-1">
                    {(
                      [
                        ["progress", "Progress"],
                        ["train", "Train"],
                      ] as const
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        role="tab"
                        aria-selected={tab === k}
                        onClick={() => setTab(k)}
                        className={`h-9 rounded-full text-sm font-semibold ${tab === k ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {tab === "progress" && !personal && open.weightSeries.length > 0 && (
                    <div>
                      <LiftBlocks
                        userId={open.user.id}
                        todayISO={todayISO}
                        series={open.trackedSeries}
                        heat={open.heat}
                        todayGroups={focusGroups(open.planDays, todayDow)}
                      />
                    </div>
                  )}

                  {/* Workout days and Weekly training side by side (v0.670);
                      stacked on a phone. */}
                  {tab === "progress" && !personal && (
                    <div className="grid items-start gap-3 sm:grid-cols-2">
                      {open.weightSeries.length > 0 && (
                        <LiftDetailPanel
                          all={open.trackedSeries}
                          planDays={open.planDays}
                          extraDays={open.heat.days}
                          restDays={open.heat.restDays}
                        />
                      )}
                      <WeeklyTraining userId={open.user.id} />
                    </div>
                  )}

                  {tab === "train" && (
                    <>
                  {/* The plan card (v0.747): the program or your own plan, with
                      Edit / Change / End. It replaces the Edit plan button. */}
                  <ProgramCard
                    userId={open.user.id}
                    onEditPlan={() => setStep("plan")}
                    onOpenRotation={() => setStep("rotation")}
                    hasRotation={!!open.rotation}
                    onSaved={() => setStep("saved")}
                  />

                      {/* The buttons in three groups (v0.786), built like the
                          program tile. Go for a… is the phone's (GPS). Saved
                          plans is on the plan card (v0.781). */}
                      <ActionGroup kind="Train" title="Today">
                        <ActionButton icon={DumbbellIcon} label="Log workout" onClick={() => setStep("log")} primary={hasPlan} />
                        <FamilyWodButton userId={open.user.id} todayISO={todayISO} onOpen={() => setStep("familywod")} />
                      </ActionGroup>
                      <ActionGroup kind="Workouts" title="Find & build">
                        <ActionButton icon={BookIcon} label="Browse workouts" onClick={() => setStep("browse")} />
                        <ActionButton icon={FlameIcon} label="Routines" onClick={() => setStep("warmups")} />
                        <ActionButton icon={PlusIcon} label="HIIT / CrossFit" sub="Create / edit" onClick={() => setStep("hiit")} />
                      </ActionGroup>
                      <ActionGroup kind="Tools" title="">
                        <ActionButton icon={DumbbellIcon} label="Calculator" onClick={() => setCalcOpen(true)} />
                        <ActionButton icon={ClockIcon} label="Recent" onClick={() => setStep("history")} />
                        <WorkoutPauseButton userId={open.user.id} todayISO={todayISO} onOpen={() => setStep("pause")} />
                      </ActionGroup>
                    </>
                  )}
                </div>
              )}

              {step === "plan" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">Your plan</h3>
                  <div className="mb-4">
                    <ProgramSection userId={open.user.id} />
                  </div>
                  <PlanBuilder
                    onDone={() => setStep("menu")}
                    userId={open.user.id}
                    plan={open.plan}
                    todayDow={todayDow}
                    pool={pool}
                    weeklyStart={open.weeklyStart}
                    weeklyEnd={open.weeklyEnd}
                    weeklyActive={open.weeklyActive}
                    sectionOrder={open.sectionOrder}
                    hiitWorkouts={hiitWorkouts.filter(
                      (w) => w.ownerId === null || w.ownerId === open.user.id,
                    )}
                  />
                  {/* Lift more's lists (v0.903). */}
                  <div className="mt-4">
                    <ExtraLiftsCard userId={open.user.id} />
                  </div>
                </div>
              )}

              {/* A rotation is another way to plan, chosen with the
                  programs (v0.624), not a tab of the weekly plan. */}
              {step === "warmups" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">Routines</h3>
                  {/* Warm-ups and Mobility (v0.659) are both routines. */}
                  <div className="mb-4 grid grid-cols-3 overflow-hidden rounded-xl border border-accent text-sm font-semibold">
                    {(["warmup", "mobility", "stretching"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={routineKind === k}
                        onClick={() => setRoutineKind(k)}
                        className={`min-h-[40px] ${routineKind === k ? "bg-accent text-on-accent" : "text-accent"}`}
                      >
                        {k === "warmup" ? "Warm-ups" : k === "mobility" ? "Mobility" : "Stretching"}
                      </button>
                    ))}
                  </div>
                  <WarmupLibrary key={routineKind} userId={open.user.id} kind={routineKind} />
                </div>
              )}

              {step === "saved" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">Saved plans</h3>
                  <SavedPlans userId={open.user.id} onUsed={() => setStep("menu")} />
                </div>
              )}

              {step === "rotation" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">Rolling plan</h3>
                  <RotationBuilder userId={open.user.id} rotation={open.rotation} />
                </div>
              )}

              {step === "hiit" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">HIIT / CrossFit</h3>
                  <HiitBuilder
                    pool={pool}
                    workouts={hiitWorkouts.filter((w) => w.ownerId === null || w.ownerId === open.user.id)}
                    userId={open.user.id}
                    dateISO={todayISO}
                    onDone={() => setStep("menu")}
                  />
                </div>
              )}

              {step === "familywod" && (
                <div className="mt-4">
                  <FamilyWodPage userId={open.user.id} todayISO={todayISO} onBack={() => setStep("menu")} />
                </div>
              )}

              {step === "pause" && (
                <div className="mt-4">
                  <WorkoutPausePage userId={open.user.id} todayISO={todayISO} onBack={() => setStep("menu")} />
                </div>
              )}

              {step === "log" && (
                <div className="mt-4 space-y-6">
                  <BackLink onClick={() => setStep("menu")} />
                  <DayLog
                    person={open}
                    todayISO={todayISO}
                    unitSystem={unitSystem}
                    onOpen={(where) => setStep(where === "plan" ? "plan" : "menu")}
                    writeOwn={(d, done) => (
                      <HiitBuilder
                        pool={pool}
                        workouts={hiitWorkouts.filter((w) => w.ownerId === null || w.ownerId === open.user.id)}
                        userId={open.user.id}
                        dateISO={d}
                        onDone={done}
                      />
                    )}
                    extra={(d, kind, done) => (
                      <CustomWorkoutForm
                        userId={open.user.id}
                        unitSystem={unitSystem}
                        pool={pool}
                        hiitWorkouts={hiitWorkouts}
                        dateISO={d}
                        initialCategory={kind === "sport" ? "SPORT" : "WEIGHTS"}
                        onDone={done ?? (() => setStep("menu"))}
                      />
                    )}
                  />
                </div>
              )}

              {step === "browse" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <h3 className="mb-3 font-display text-lg font-semibold">
                    Browse workouts
                  </h3>

                  <div className="mb-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setBrowseFilter("regular")}
                      aria-pressed={browseFilter === "regular"}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
                        browseFilter === "regular"
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-hairline bg-surface text-muted hover:border-accent"
                      }`}
                    >
                      <DumbbellIcon className="h-4 w-4" />
                      Workouts
                    </button>
                    <button
                      type="button"
                      onClick={() => setBrowseFilter("hero")}
                      aria-pressed={browseFilter === "hero"}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
                        browseFilter === "hero"
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-hairline bg-surface text-muted hover:border-accent"
                      }`}
                    >
                      <TrophyIcon className="h-4 w-4" />
                      Hero WODs
                    </button>
                  </div>

                  {(() => {
                    const list = browsable.filter((w) =>
                      browseFilter === "hero" ? w.heroWod : !w.heroWod,
                    );
                    if (list.length === 0) {
                      return (
                        <p className="text-sm text-muted">
                          {browseFilter === "hero"
                            ? "No Hero WODs yet."
                            : "No named workouts yet. Build one in the Workouts admin."}
                        </p>
                      );
                    }
                    return (
                      <ul className="space-y-2">
                        {list.map((w) => (
                          <li
                            key={w.id}
                            className="rounded-xl border border-hairline bg-ground/30 p-3"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">
                                {w.name}
                              </span>
                              <span className="rounded-full bg-ground px-2 py-0.5 text-xs font-medium text-muted">
                                {WORKOUT_TYPE_LABEL[w.type]}
                              </span>
                              {w.ownerId && (
                                <span className="text-xs text-muted">
                                  Personal
                                </span>
                              )}
                            </div>
                            <p className="mt-1 whitespace-pre-line text-xs text-muted">
                              {w.instructions?.trim()
                                ? w.instructions
                                : w.movements.length > 0
                                  ? w.movements
                                      .map((m) => formatHiitMovement(m))
                                      .join(", ")
                                  : "No details yet."}
                            </p>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              )}

              {step === "history" && (
                <div className="mt-4">
                  <BackLink onClick={() => setStep("menu")} />
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold">
                      Recent workouts
                    </h3>
                    {open.history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHistory((e) => !e);
                          setConfirmDeleteId(null);
                        }}
                        className="text-sm font-semibold text-accent"
                      >
                        {editingHistory ? "Done" : "Edit"}
                      </button>
                    )}
                  </div>
                  {open.history.length === 0 ? (
                    <p className="text-sm text-muted">No past workouts.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {open.history.map((h) => (
                        <li key={h.id} className="space-y-1.5">
                        <div
                          className="flex items-center gap-2 rounded-xl border border-hairline bg-ground/40 px-3 py-2"
                        >
                          {/* Weekday over the date, both hard left. Matching
                              the app, which already said 10/7 while the web
                              said Oct 7 for the same workout. */}
                          <span className="w-14 shrink-0 text-xs leading-tight text-muted">
                            <span className="block font-medium">
                              {weekdayAbbr(h.dateISO)}
                            </span>
                            <span className="tabular block">
                              {fmtHistoryDate(h.dateISO)}
                            </span>
                          </span>
                          {/* A tracked outing or trip day opens its
                              elevation (v0.823). */}
                          <button
                            type="button"
                            disabled={!h.elevId || editingHistory}
                            onClick={() => setElevOpen(elevOpen === h.elevId ? null : (h.elevId ?? null))}
                            aria-expanded={h.elevId ? elevOpen === h.elevId : undefined}
                            className="min-w-0 flex-1 text-left disabled:cursor-default"
                          >
                            <p className="truncate text-sm font-semibold">
                              {h.label}
                            </p>
                            {h.result && (
                              <p className="truncate text-xs text-muted">
                                {h.result}
                              </p>
                            )}
                          </button>
                          {h.elevId && !editingHistory && (
                            <span className="shrink-0 text-xs text-muted" aria-hidden>
                              {elevOpen === h.elevId ? "▴" : "▾"}
                            </span>
                          )}
                          {editingHistory &&
                            (confirmDeleteId === h.id ? (
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-full px-2 py-1 text-xs font-medium text-muted hover:bg-black/5"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteId(null);
                                    // The entry is the whole day: delete each of its sessions.
                                    startTransition(async () => {
                                      for (const id of h.ids?.length ? h.ids : [h.id]) await deleteWorkoutSession(id);
                                    });
                                  }}
                                  className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700"
                                >
                                  Delete
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete ${h.label} on ${h.dateISO}`}
                                onClick={() => setConfirmDeleteId(h.id)}
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-black/5 hover:text-red-700"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            ))}
                        </div>
                        {h.elevId && elevOpen === h.elevId && !editingHistory && <ElevationPanel sessionId={h.elevId} />}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {calcOpen && <WeightCalculator onClose={() => setCalcOpen(false)} />}
    </>
  );
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type GraphChoice =
  | { kind: "none" }
  | { kind: "chart"; label: string; series: PersonWorkout["weightSeries"] };

/**
 * Which weight movements to graph, and the caption for them. If today has a
 * weights workout the series is already today's (scoped server-side); otherwise
 * we look ahead to the next day that has one and scope to its movements. With no
 * logged weight numbers at all there's nothing to graph — the weekly list stands
 * in instead.
 */
function chooseGraph(open: PersonWorkout, todayDow: number): GraphChoice {
  const hasData = open.weightSeries.some((s) => s.points.length > 0);
  if (!hasData) return { kind: "none" };

  const weightsOn = (d: number) =>
    (open.plan[d]?.workouts ?? []).filter(
      (w) => w.category === "WEIGHTS" && !w.isRest,
    );

  if (weightsOn(todayDow).length > 0) {
    return { kind: "chart", label: "Today", series: open.weightSeries };
  }

  for (let i = 1; i <= 7; i++) {
    const d = (todayDow + i) % 7;
    const workouts = weightsOn(d);
    if (workouts.length === 0) continue;
    const poolIds = new Set(
      workouts.flatMap((w) =>
        w.exercises.filter((e) => e.tracked).map((e) => e.poolExerciseId),
      ),
    );
    const series = open.weightSeries.filter((s) => poolIds.has(s.exerciseId));
    if (series.some((s) => s.points.length > 0)) {
      const names = workouts.map((w) => w.name).join(", ");
      return { kind: "chart", label: `${DAY_NAMES[d]} · ${names}`, series };
    }
  }

  return { kind: "chart", label: "Recent lifts", series: open.weightSeries };
}

/**
 * The three numbers that tell a lifter where they are, all from real logged
 * sets: how much the best set moved in the last 30 days, how long since that
 * best was set (a stall is information), and the recent sessions in order.
 */


/**
 * The headline for a set of lifts: the record first, then whether it is still
 * moving. These are the numbers people check; the chart underneath is for the
 * long view. Nothing is compared across lifts, because a deadlift and an
 * overhead press share no scale, and every figure is a real logged set.
 */
/** Validated categorical steps; identity, never a ramp. */
/**
 * One fixed colour per muscle group, so the body map and the heading above its
 * charts always agree. GRID_COLORS is positional — a group's colour there
 * depends on which other groups happen to be present — which is fine for an
 * ad-hoc legend and useless for "the pink on the body means Core".
 *
 * The hues echo the source artwork's own key, so the map reads like the
 * reference illustration rather than like a recolour of it.
 */
const MG_COLOR: Record<string, string> = {
  CHEST: "#e34948",
  BACK: "#1baf7a",
  LEGS: "#2a78d6",
  SHOULDERS: "#eb6834",
  ARMS: "#8a5cd6",
  CORE: "#eda100",
  GLUTES: "#d6568f",
  CALVES: "#2f9bb5",
  FOREARMS: "#7a6ad8",
  UPPER_BACK: "#139c86",
  FULL_BODY: "#e87ba4",
  DEADLIFT: "#9c6b3c",
  // Lower-back moves (v0.672): beside the deadlifts, a lighter brown.
  LOWER_BACK: "#c99a5b",
};

/** The same colour, faded, for a muscle a movement only assists with. */
function faded(hex: string): string {
  return `color-mix(in srgb, ${hex} 32%, var(--color-figure-fade))`;
}

const GRID_COLORS = [
  "#2a78d6", "#eb6834", "#1baf7a", "#eda100",
  "#e87ba4", "#008300", "#4a3aa7", "#e34948",
];

const MG_LABEL: Record<string, string> = {
  CHEST: "Chest", BACK: "Back", LEGS: "Legs", SHOULDERS: "Shoulders",
  ARMS: "Arms", CORE: "Core", GLUTES: "Glutes", CALVES: "Calves",
  FOREARMS: "Forearms", UPPER_BACK: "Upper back", FULL_BODY: "Full body", DEADLIFT: "Deadlift", LOWER_BACK: "Lower back",
};

/** One block per key (v0.889): the body's and the unreachable movements'
 *  blocks can share one (Other training, Back); Other training stays last. */
function mergeBlocks(list: { key: string; label: string; items: LiftSeries[] }[]) {
  const out: { key: string; label: string; items: LiftSeries[] }[] = [];
  for (const b of list) {
    const cur = out.find((x) => x.key === b.key);
    if (cur) cur.items = [...cur.items, ...b.items].sort((a, c) => a.name.localeCompare(c.name));
    else out.push({ ...b, items: [...b.items] });
  }
  return [...out.filter((b) => b.key !== OTHER_BLOCK), ...out.filter((b) => b.key === OTHER_BLOCK)];
}

/** Series grouped by the muscle group they are planned under, alphabetically. */
/**
 * One block per muscle group — plus one block per movement that has no group.
 *
 * A deadlift is not a back lift or a leg lift, and filing it as either puts a
 * 300 lb hinge in the same chart as a lat pulldown or a leg extension. A
 * movement with no group is therefore its own block, titled with its own name,
 * and it sorts alphabetically among the groups rather than being swept into an
 * "Other" bucket: it is a peer, not a leftover.
 */
function byMuscleGroup(series: LiftSeries[]): { key: string; label: string; items: LiftSeries[] }[] {
  // v0.889 (owner): the lift groups, Lower back under Back, and everything
  // with no group — weighted holds, slams, club swings — in one Other
  // training block after them, instead of a block each.
  const map = new Map<string, { label: string; items: LiftSeries[] }>();
  for (const s of series) {
    const key = blockOf(s.muscleGroup);
    const label = key === OTHER_BLOCK ? OTHER_LABEL : (MG_LABEL[key] ?? key);
    const cur = map.get(key);
    map.set(key, { label, items: [...(cur?.items ?? []), s] });
  }
  return [...map.entries()]
    .map(([key, { label, items }]) => ({
      key,
      label,
      items: items.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => (a.key === OTHER_BLOCK ? 1 : 0) - (b.key === OTHER_BLOCK ? 1 : 0) || a.label.localeCompare(b.label));
}

/**
 * One progress block per muscle group: its headline numbers and its own plot,
 * stacked. A day with Core and Legs reads as two blocks you scroll, which is
 * why there is no movement picker any more — a picker hid everything but one.
 */
function LiftBlocks({
  userId,
  todayISO,
  series,
  todayGroups = [],
  heat,
}: {
  userId: string;
  todayISO: string;
  series: LiftSeries[];
  /** Muscle groups today's plan asks for. The map opens on these. */
  todayGroups?: string[];
  /** The heat view's data (v0.635). No toggle without it. */
  heat?: HeatMap;
}) {
  const heatPrefs = useHeatPrefs();
  const heatOn = !!heat && heatPrefs.on;
  // A lift's page (v0.670), opened from its row.
  const [liftOpen, setLiftOpen] = useState<{ s: LiftSeries; key: string; label: string } | null>(null);
  const [coreOpen, setCoreOpen] = useState<CoreMove | null>(null);
  const [plankOpen, setPlankOpen] = useState(false);
  const [coreAll, setCoreAll] = useState(false);
  const [cardioOpen, setCardioOpen] = useState(false);
  // Sore spots (v0.675): marked here or by "Something hurt?", kept until Better.
  const [sore, setSore] = useState<SoreSpot[]>(heat?.sore ?? []);
  useEffect(() => setSore(heat?.sore ?? []), [heat?.sore]);
  const [condOpen, setCondOpen] = useState(false);
  // The training heat map (v0.664): one picture, no ranges.
  const training = heat?.training;
  const heatShade = useMemo(() => trainFills(training), [training]);
  const [heatPicked, setHeatPicked] = useState<NavRegion | "ENDURANCE" | null>(null);
  const withBest = useMemo(() => series.filter((s) => s.best), [series]);

  // Which region selects each movement, and which groups it lights up. These
  // are different questions: a deadlift is selected from the lower back and
  // glutes, and lights Legs, Back and Core.
  const meta = useMemo(
    () =>
      withBest.map((s) => ({
        s,
        // "LOWER_BACK" is a listing, not a muscle group: the rules know the move.
        nav: navRegionFor(s.name, s.muscleGroup === "LOWER_BACK" ? "DEADLIFT" : (s.muscleGroup ?? null)),
        ...groupsFor(s.name, s.muscleGroup === "LOWER_BACK" ? "DEADLIFT" : (s.muscleGroup ?? null)),
      })),
    [withBest],
  );

  // Muscles with no weight charts — a core of planks and crunches — still get
  // a place on the map when they're planned or have been trained, and show
  // their hard sets and bests instead of charts (v0.638).
  const summaryGroups = useMemo(() => {
    const charted = new Set<string>(meta.map((m) => m.primary).filter((x): x is NonNullable<typeof x> => !!x));
    const trained = new Set(
      (rangeOf(heat, "12w")?.groups ?? []).filter((g) => g.perWeek > 0 || g.bests.length > 0).map((g) => g.group),
    );
    return ON_BODY.filter((g) => !charted.has(g) && (trained.has(g) || todayGroups.includes(g)));
  }, [meta, heat, todayGroups]);
  const navOfGroup = (g: string) => (g === "DEADLIFT" ? "POSTERIOR_HIP" : g) as NavRegion;

  // Only regions you actually train are live. A Chest you have never pressed
  // is drawn, but inert — a target that selects nothing is a dead end.
  const available = useMemo(
    () =>
      [...new Set([...meta.map((m) => m.nav), ...summaryGroups.map(navOfGroup)].filter(Boolean))] as NavRegion[],
    [meta, summaryGroups],
  );

  // What the map opens on: everything today asks for. A day that trains Core
  // and Legs lights both, because that is what the day is.
  const todayNavs = useMemo(() => {
    const want = new Set(todayGroups);
    const navs = meta
      .filter((m) => m.primary && want.has(m.primary))
      .map((m) => m.nav)
      .filter(Boolean) as NavRegion[];
    for (const g of summaryGroups) if (want.has(g)) navs.push(navOfGroup(g));
    return [...new Set(navs)];
  }, [meta, todayGroups, summaryGroups]);

  // Nothing planned today — fall back to whatever was trained most recently,
  // which is what someone on a rotation or no plan at all still has.
  const latestNav = useMemo(() => {
    let best: { nav: NavRegion; date: string } | null = null;
    for (const m of meta) {
      if (!m.nav) continue;
      const last = m.s.points.at(-1)?.date;
      if (!last) continue;
      if (!best || last > best.date) best = { nav: m.nav, date: last };
    }
    return best?.nav ?? available[0] ?? null;
  }, [meta, available]);

  // null means "today". Picking a region narrows to it; the button comes back.
  const [picked, setPicked] = useState<NavRegion | null>(null);
  const openOn = todayNavs.length > 0 ? todayNavs : latestNav ? [latestNav] : [];
  const active = picked ? [picked] : openOn;
  const activeSet = useMemo(() => new Set(active), [active]);

  const shown = meta.filter((m) => m.nav && activeSet.has(m.nav));
  // Nothing on the body selects an ungrouped movement or a full-body lift, so
  // those keep their own blocks below rather than becoming unreachable.
  const orphans = meta.filter((m) => !m.nav);

  // Primary wins over secondary: a muscle a movement trains should not be
  // dimmed because some other shown movement merely assists with it.
  // Per figure, because both are always drawn now. A movement's `view` decides
  // which figure it paints: a deadlift lights the back and leaves the front
  // grey, a squat lights both. That is what separates them on the body without
  // ever taking a figure away from the reader.
  const [fillsFront, fillsBack] = useMemo(() => {
    const front: Record<string, string> = {};
    const back: Record<string, string> = {};
    const targets = (v: string) =>
      v === "front" ? [front] : v === "back" ? [back] : [front, back];
    for (const m of shown) {
      for (const t of targets(m.view)) {
        for (const g of m.secondary) {
          if (!t[g] && MG_COLOR[g]) t[g] = faded(MG_COLOR[g]);
        }
      }
    }
    // Lower-back moves paint the deadlift's place in their own colour, and a
    // real deadlift shown with them wins (v0.672).
    const lowerFirst = [...shown].sort((a, b) => (a.s.muscleGroup === "LOWER_BACK" ? -1 : 0) - (b.s.muscleGroup === "LOWER_BACK" ? -1 : 0));
    for (const m of lowerFirst) {
      const key = m.s.muscleGroup === "LOWER_BACK" ? "LOWER_BACK" : m.primary;
      for (const t of targets(m.view)) {
        if (m.primary && key && MG_COLOR[key]) t[m.primary] = MG_COLOR[key];
      }
    }
    for (const g of summaryGroups) {
      if (activeSet.has(navOfGroup(g)) && MG_COLOR[g]) {
        front[g] = MG_COLOR[g];
        back[g] = MG_COLOR[g];
      }
    }
    return [front, back];
  }, [shown, summaryGroups, activeSet]);

  // Today's groups first, in the plan's order (a program's main lift leads),
  // then the rest A–Z (v0.621).
  const rank = (k: string) => {
    const i = todayGroups.indexOf(k);
    return i < 0 ? todayGroups.length : i;
  };
  const groups = byMuscleGroup(shown.map((m) => m.s)).sort((a, b) => rank(a.key) - rank(b.key));
  const orphanGroups = byMuscleGroup(orphans.map((m) => m.s));
  const summaries = summaryGroups.filter((g) => activeSet.has(navOfGroup(g))).sort((a, b) => rank(a) - rank(b));
  const summaryOf = (g: string) => rangeOf(heat, "12w")?.groups.find((x) => x.group === g);

  if (meta.length === 0 && summaryGroups.length === 0) return null;

  return (
    <div className="space-y-4">
      {available.length > 0 && (
        <div className="relative">
          {heat && (
            <button
              type="button"
              onClick={() => heatPrefs.setOn(!heatOn)}
              className={`absolute left-0 top-0 z-10 flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                heatOn ? "border-accent bg-accent text-white" : "border-accent text-accent hover:bg-accent/10"
              }`}
              aria-label="Heat map"
              aria-pressed={heatOn}
              title="Heat map"
            >
              <FlameIcon className="h-4 w-4" />
            </button>
          )}
          {heatOn ? (
            <div className="space-y-3">
              {/* The same size as the muscle map (v0.672): the heart sits between
                  the two heads, so nothing moves when the view switches. */}
              <div className="relative">
                <BodyMap
                  selected={[]}
                  onSelect={setHeatPicked}
                  available={trainAvailable(training)}
                  fillsFront={heatShade}
                  fillsBack={heatShade}
                  sore={soreRegions(sore)}
                />
                <div className="absolute left-1/2 top-0 -translate-x-1/2">
                  <EnduranceHeart data={training?.endurance ?? null} onOpen={() => setHeatPicked("ENDURANCE")} />
                </div>
              </div>
              <TrainKey />
              {heatPicked && (
                <TrainDetail
                  title={heatPicked === "ENDURANCE" ? "Endurance" : NAV_LABEL[heatPicked]}
                  data={
                    heatPicked === "ENDURANCE"
                      ? training?.endurance
                      : training?.groups.find((g) => g.group === heatGroupOf(heatPicked))
                  }
                  onOpenRow={
                    heatPicked === "ENDURANCE"
                      ? (row) => {
                          if (row === "Cardio" && heat?.cardioCharts) {
                            setHeatPicked(null);
                            setCardioOpen(true);
                          } else if (row === "Conditioning" && heat?.conditioningCharts) {
                            setHeatPicked(null);
                            setCondOpen(true);
                          }
                        }
                      : undefined
                  }
                  onClose={() => setHeatPicked(null)}
                />
              )}
            </div>
          ) : (
          <>
          {picked && (
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
              aria-label="Back to today's workout"
              title="Back to today's workout"
            >
              <RefreshIcon className="h-4 w-4" />
            </button>
          )}
          <BodyMap
            selected={active}
            onSelect={setPicked}
            available={available}
            fillsFront={fillsFront}
            fillsBack={fillsBack}
            sore={soreRegions(sore)}
          />
          </>
          )}
        </div>
      )}
      {heat && <SoreSpots userId={userId} spots={sore} onChange={setSore} />}
      {summaries.map((g) => (
        <div key={`sum-${g}`}>
          <p className="text-sm font-semibold" style={{ color: MG_COLOR[g] ?? "var(--color-accent)" }}>
            {MG_LABEL[g] ?? g}
          </p>
          {g === "CORE" && heat?.coreSummary ? (
            <CoreCard summary={heat.coreSummary} color={MG_COLOR.CORE} onOpen={() => setCoreAll(true)} />
          ) : (
            <>
              {g === "CORE" && <PlankBench tests={heat?.plank ?? []} />}
              <HeatGroupSummary data={summaryOf(g)} unit={heat?.unit ?? ""} />
            </>
          )}
        </div>
      ))}
      {mergeBlocks([...groups, ...orphanGroups]).map((g) => (
        <div key={g.key}>
          <p
            className="text-sm font-semibold"
            style={{ color: MG_COLOR[g.key] ?? "var(--color-accent)" }}
          >
            {g.label}
          </p>
          {g.key === "CORE" && !heat?.coreSummary && <PlankBench tests={heat?.plank ?? []} />}
          {/* Core in one card (v0.673), opening the Core page. */}
          {g.key === "CORE" && heat?.coreSummary ? (
            <CoreCard summary={heat.coreSummary} color={MG_COLOR.CORE} onOpen={() => setCoreAll(true)} />
          ) : (
          <LiftRows
            series={g.items}
            color={MG_COLOR[g.key] ?? g.items[0]?.color ?? "var(--color-accent)"}
            todayISO={todayISO}
            onOpen={(x) => setLiftOpen({ s: x, key: g.key, label: g.label })}
          />
          )}
        </div>
      ))}
      {/* Cardio and conditioning (v0.674), after the muscle groups. */}
      {heat?.cardioCharts && (
        <div>
          <p className="text-sm font-semibold" style={{ color: CARDIO_COLOR }}>
            Cardio
          </p>
          <CardioCard data={heat.cardioCharts} onOpen={() => setCardioOpen(true)} />
        </div>
      )}
      {heat?.conditioningCharts && (
        <div>
          <p className="text-sm font-semibold" style={{ color: CONDITIONING_COLOR }}>
            Conditioning
          </p>
          <ConditioningCard data={heat.conditioningCharts} onOpen={() => setCondOpen(true)} />
        </div>
      )}
      {cardioOpen && heat?.cardioCharts && <CardioPage data={heat.cardioCharts} onClose={() => setCardioOpen(false)} />}
      {condOpen && heat?.conditioningCharts && <ConditioningPage data={heat.conditioningCharts} onClose={() => setCondOpen(false)} />}
      {coreAll && heat?.coreSummary && (
        <CoreOverview
          summary={heat.coreSummary}
          moves={heat.coreMoves ?? []}
          color={MG_COLOR.CORE}
          unit={heat.unit ?? ""}
          onOpenMove={setCoreOpen}
          onOpenPlank={() => setPlankOpen(true)}
          onClose={() => setCoreAll(false)}
        />
      )}
      {plankOpen && (
        <Modal title="Plank test" onClose={() => setPlankOpen(false)}>
          <PlankBench tests={heat?.plank ?? []} />
        </Modal>
      )}
      {coreOpen && (
        <CorePage
          move={coreOpen}
          color={MG_COLOR.CORE}
          unit={heat?.unit ?? ""}
          marks={heat?.marks ?? []}
          todayISO={todayISO}
          onClose={() => setCoreOpen(null)}
        />
      )}
      {liftOpen && (
        <LiftPage
          userId={userId}
          series={liftOpen.s}
          color={MG_COLOR[liftOpen.key] ?? liftOpen.s.color}
          groupLabel={liftOpen.label}
          marks={heat?.marks ?? []}
          todayISO={todayISO}
          onClose={() => setLiftOpen(null)}
        />
      )}
    </div>
  );
}

/** Groups with a place on the body (Deadlift is the lower back and glutes). */
const ON_BODY = ["CHEST", "BACK", "SHOULDERS", "ARMS", "LEGS", "CORE", "DEADLIFT"];

type LiftSeries = PersonWorkout["weightSeries"][number];

const DOW_ABBR = ["S", "M", "T", "W", "T", "F", "S"];

const MONTH_ABBR = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/**
 * Workout days: whether you have been turning up, a square per day over 16
 * weeks, coloured by muscle group. (Lift progress moved onto each lift's row
 * and page, v0.670.)
 */
function LiftDetailPanel({
  all,
  planDays,
  chart,
  extraDays = [],
  restDays = [],
}: {
  all: LiftSeries[];
  /** Days a group was trained without weights (a core day of planks), v0.636. */
  extraDays?: { date: string; groups: string[] }[];
  /** Days rested on purpose (v0.753): the moon. A planned rest day has no row. */
  restDays?: string[];
  /** Weekdays the plan uses, so the grid only draws rows that mean something. */
  planDays?: { day: number; groups: string[] }[];
  /** The session plot, shown last. The numbers lead; the chart is the long
   *  view and does not need to be the first thing on the page. */
  chart?: React.ReactNode;
}) {
  // Tap a day (v0.680): what each colour was that day.
  const [dayOpen, setDayOpen] = useState<string | null>(null);
  // Workout days fills the card's width (v0.684): 18px squares, as many weeks
  // as fit, from 16 up to a year. Measured, so a wide screen shows more.
  const [gridW, setGridW] = useState(0);
  const roRef = useRef<ResizeObserver | null>(null);
  const gridRef = useCallback((el: HTMLDivElement | null) => {
    roRef.current?.disconnect();
    roRef.current = null;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setGridW(e.contentRect.width));
    ro.observe(el);
    roRef.current = ro;
  }, []);
  const CELL = 18;
  const GAP = 4;
  const nWeeks = Math.max(16, Math.min(52, Math.floor((gridW - 24 + GAP) / (CELL + GAP)) || 16));

  // Did you train? Built from the days that carry a logged set, so it says
  // "sessions logged" and not "sessions" — a rested day leaves no mark here.
  // Workout days: one square per day, coloured by MUSCLE GROUP rather than by
  // movement — the question is which day you trained, not which bar you held.
  // Matches byMuscleGroup: an ungrouped movement is its own series on the
  // attendance grid too, so it gets its own colour rather than sharing one.
  // v0.889 (owner): only the lift groups; Lower back counts as Back, and a
  // movement with no group stays off the grid (it's under Other training).
  const groupOf = (s: LiftSeries): string | null => dayGroupOf(s.muscleGroup);
  // One label resolver for the sort, the tooltips and the legend, so an
  // ungrouped movement reads as its own name everywhere instead of its key.
  const gLabels = new Map<string, string>();
  const groupsSeen: string[] = [];
  for (const s of all) {
    if (s.points.length === 0) continue;
    const g = groupOf(s);
    if (!g) continue;
    if (!gLabels.has(g)) gLabels.set(g, MG_LABEL[g] ?? g);
    if (!groupsSeen.includes(g)) groupsSeen.push(g);
  }
  for (const d of extraDays) {
    for (const g0 of d.groups) {
      const g = dayGroupOf(g0);
      if (!g) continue;
      if (!gLabels.has(g)) gLabels.set(g, MG_LABEL[g] ?? g);
      if (!groupsSeen.includes(g)) groupsSeen.push(g);
    }
  }
  const labelOf = (g: string) => gLabels.get(g) ?? MG_LABEL[g] ?? g;
  groupsSeen.sort((a, b) => labelOf(a).localeCompare(labelOf(b)));
  // Muscle groups keep their fixed colour so the legend, the body map and the
  // heading above each chart all say the same thing. Only ungrouped movements,
  // which have no fixed colour of their own, fall back to the positional list.
  const groupColor = new Map<string, string>(
    groupsSeen.map((g, i) => [g, MG_COLOR[g] ?? GRID_COLORS[i % GRID_COLORS.length]]),
  );

  const byDate = new Map<string, string[]>();
  // date -> group -> the movements done in it, for the tap-a-day pop-up.
  const movesByDate = new Map<string, Map<string, string[]>>();
  for (const s of all) {
    const g = groupOf(s);
    if (!g) continue;
    for (const p of s.points) {
      const list = byDate.get(p.date) ?? [];
      if (!list.includes(g)) list.push(g);
      byDate.set(p.date, list);
      const day = movesByDate.get(p.date) ?? new Map<string, string[]>();
      const moves = day.get(g) ?? [];
      if (!moves.includes(s.name)) moves.push(s.name);
      day.set(g, moves);
      movesByDate.set(p.date, day);
    }
  }
  for (const d of extraDays) {
    const list = byDate.get(d.date) ?? [];
    for (const g0 of d.groups) {
      const g = dayGroupOf(g0);
      if (g && !list.includes(g)) list.push(g);
    }
    if (list.length) byDate.set(d.date, list);
  }
  const trained = byDate;
  const restSet = new Set(restDays);

  // A row for each weekday the plan uses AND each weekday something was
  // logged on in the last 16 weeks (v0.619), so switching to a plan with
  // fewer days keeps the old days on the grid until they scroll off. A row
  // for a day never trained and not planned is noise.
  const gridSince = new Date(Date.now() - 16 * 7 * 86400000).toISOString().slice(0, 10);
  const loggedDays = [...byDate.keys()]
    .filter((d) => d >= gridSince)
    .map((d) => new Date(`${d}T12:00:00Z`).getUTCDay());
  const rowSet = new Set<number>([...(planDays ?? []).map((d) => d.day), ...loggedDays]);
  const rows = rowSet.size > 0 ? [...rowSet].sort((a, b) => a - b) : [0, 1, 2, 3, 4, 5, 6];

  type Cell = { date: string; groups: string[] };
  const weeks: Cell[][] = [];
  {
    const end = new Date();
    end.setHours(12, 0, 0, 0);
    // Anchor to THIS week and count back, so the last column is the week in
    // progress. Going back 111 days and then snapping to Sunday moved the
    // window's start earlier without moving its end, so it finished at
    // today minus the weekday — on a Wednesday the current week was missing
    // and today never appeared at all.
    const start = new Date(end);
    start.setDate(start.getDate() - start.getDay() - (nWeeks - 1) * 7);
    for (let w = 0; w < nWeeks; w++) {
      const col: Cell[] = [];
      for (const dow of rows) {
        const day = new Date(start.getTime() + (w * 7 + dow) * 86400000);
        const iso = day.toISOString().slice(0, 10);
        col.push({ date: iso, groups: byDate.get(iso) ?? [] });
      }
      weeks.push(col);
    }
  }

  /** Up to two colours per square; three slices at this size is mud. */
  const cellStyle = (groups: string[]): React.CSSProperties => {
    if (groups.length === 0) return {};
    const cs = groups.map((g) => groupColor.get(g) ?? "var(--color-accent)");
    if (cs.length === 1) return { background: cs[0] };
    // Two reads best as a diagonal split.
    if (cs.length === 2) {
      return {
        background: `linear-gradient(135deg, ${cs[0]} 0 50%, ${cs[1]} 50% 100%)`,
      };
    }
    // Three or more (v0.683): pie slices from the centre, one per group,
    // however many. At seven and up the colours blur; tapping the day lists them.
    const n = cs.length;
    const wedges = cs.map((c, i) => `${c} ${(i / n) * 360}deg ${((i + 1) / n) * 360}deg`).join(", ");
    return { background: `conic-gradient(from 0deg, ${wedges})` };
  };

  if (trained.size === 0) {
    return null;
  }

  return (
    // Always visible. These two describe the WHOLE plan, and hiding them behind
    // a phrase that got lost on the page is exactly what buried them. The only
    // disclosure left is per movement, under its own six tiles.
    <div className="min-w-0">
      <div className="space-y-2">
          <div className="rounded-xl border border-hairline bg-ground/40 px-3 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Workout days
            </p>
            <div ref={gridRef} className="mt-2 flex gap-2 overflow-x-auto">
              <div className="flex shrink-0 flex-col gap-[4px] pt-[18px]">
                {rows.map((d) => (
                  <span key={d} className="h-[18px] text-[11px] leading-[18px] text-muted">
                    {DOW_ABBR[d]}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex gap-[4px]">
                  {weeks.map((col, wi) => {
                    const m = col[0]?.date.slice(5, 7) ?? "";
                    const prev = wi > 0 ? weeks[wi - 1][0]?.date.slice(5, 7) : "";
                    return (
                      <span key={wi} className="w-[18px] shrink-0 overflow-visible whitespace-nowrap text-[11px] leading-4 text-muted">
                        {m && m !== prev ? MONTH_ABBR[Number(m) - 1] : ""}
                      </span>
                    );
                  })}
                </div>
                <div className="flex gap-[4px]">
                  {weeks.map((col, wi) => (
                    <div key={wi} className="flex flex-col gap-[4px]">
                      {col.map((cell) =>
                        cell.groups.length ? (
                          <button
                            key={cell.date}
                            type="button"
                            aria-label={`${cell.date}: ${cell.groups.map((g) => labelOf(g)).join(", ")}`}
                            title={`${cell.date} \u2014 ${cell.groups.map((g) => labelOf(g)).join(", ")}`}
                            onClick={() => setDayOpen(cell.date)}
                            style={cellStyle(cell.groups)}
                            className="block h-[18px] w-[18px] rounded-[4px]"
                          />
                        ) : restSet.has(cell.date) ? (
                          <RestSquare key={cell.date} title={`${cell.date}: Rest`} className="h-[18px] w-[18px] rounded-[4px]" />
                        ) : (
                          <span key={cell.date} title={cell.date} className="h-[18px] w-[18px] rounded-[4px] bg-surface" />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {dayOpen && (
              <Modal
                small
                title={new Date(`${dayOpen}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}
                onClose={() => setDayOpen(null)}
              >
                <ul className="space-y-3">
                  {(byDate.get(dayOpen) ?? []).map((g) => (
                    <li key={g} className="flex items-start gap-2.5">
                      <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-[3px]" style={{ background: groupColor.get(g) }} />
                      <span className="flex flex-col">
                        <span className="text-sm font-semibold">{labelOf(g)}</span>
                        {(movesByDate.get(dayOpen)?.get(g) ?? []).length > 0 && (
                          <span className="text-xs text-muted">{movesByDate.get(dayOpen)!.get(g)!.join(" \u00b7 ")}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </Modal>
            )}
            <div className="mt-2 grid grid-cols-[repeat(4,auto)] justify-start gap-x-3.5 gap-y-1 text-[11px] text-muted">
              {groupsSeen.map((g) => (
                <span key={g} className="flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-[3px]"
                    style={{ background: groupColor.get(g) }}
                  />
                  {labelOf(g)}
                </span>
              ))}
            </div>
          </div>

          {chart && (
            <div className="rounded-xl border border-hairline bg-ground/40 px-3 py-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Every session
              </p>
              <p className="mt-0.5 text-xs text-muted">
                One point per logged set
              </p>
              <div className="mt-2">{chart}</div>
            </div>
          )}
      </div>
    </div>
  );
}


function PersonalTop({
  open,
  todayDow,
  todayISO,
  weekly,
}: {
  open: PersonWorkout;
  todayDow: number;
  todayISO: string;
  weekly: WeeklyActivity[];
}) {
  const graph = useMemo(() => chooseGraph(open, todayDow), [open, todayDow]);

  return (
    <div className="space-y-5">
      {graph.kind === "chart" && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
            {graph.label}
          </p>
          <LiftBlocks
            userId={open.user.id}
            todayISO={todayISO}
            series={open.trackedSeries}
            heat={open.heat}
            todayGroups={focusGroups(open.planDays, todayDow)}
          />
          <div className="mt-3">
            <LiftDetailPanel
              all={open.trackedSeries}
              planDays={open.planDays}
              extraDays={open.heat.days}
              restDays={open.heat.restDays}
            />
          </div>
        </div>
      )}

      {weekly.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
            This week
          </p>
          <ul className="space-y-1.5">
            {weekly.map((w) => (
              <li
                key={w.label}
                className="flex items-center justify-between rounded-xl border border-hairline bg-ground/40 px-3 py-2 text-sm"
              >
                <span className="font-medium">{w.label}</span>
                <span className="tabular text-muted">
                  {w.count}×{w.detail ? ` · ${w.detail}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        graph.kind === "none" && (
          <p className="rounded-xl border border-hairline bg-ground/30 p-6 text-center text-sm text-muted">
            Nothing logged this week yet.
          </p>
        )
      )}
    </div>
  );
}

function TileStatus({ person }: { person: PersonWorkout }) {
  if (person.today.rested) {
    return <span className="text-xs text-muted">Rest day taken</span>;
  }
  if (person.today.workedOut) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
        <CheckIcon className="h-3.5 w-3.5" />
        Worked out today
      </span>
    );
  }
  if (person.today.paused) {
    return (
      <span className="text-xs text-muted">Paused &mdash; {person.today.paused}</span>
    );
  }
  if (person.todayPlanned.length > 0) {
    return (
      <span className="flex flex-wrap gap-1">
        {person.todayPlanned.map((w) => (
          <span
            key={w.id}
            className="rounded-full bg-ground px-2.5 py-0.5 text-xs font-medium"
          >
            {w.name}
          </span>
        ))}
      </span>
    );
  }
  const hasPlan = person.plan.some((d) => d.workouts.length > 0);
  return (
    <span className="text-xs text-muted">
      {hasPlan ? "Rest day" : "No plan yet"}
    </span>
  );
}

type IconType = ({ className }: { className?: string }) => React.ReactElement;

// Decorative on the card (not clickable until the card is opened). Icons only,
// held a touch out of focus at rest so the tap-to-open zoom reads as pulling
// them sharp; they crisp up on hover as a "you can open this" cue.
function ActionChip({ icon: Icon }: { icon: IconType }) {
  return (
    <span className="flex flex-1 items-center justify-center rounded-xl border border-hairline/70 py-2.5 text-muted opacity-60 blur-[1px] transition duration-200 group-hover:opacity-100 group-hover:blur-0">
      <Icon className="h-5 w-5" />
    </span>
  );
}

// Clickable in the opened (larger) card.

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 text-sm font-medium text-accent hover:underline"
    >
      &lsaquo; Back
    </button>
  );
}

// What each workout type records, and whether it carries a load. Running,
// rowing, rucking and weights imply their metric; the rest let you choose
// between time and reps/rounds.
type CatCfg = { locked?: Metric; choices?: Metric[]; load?: boolean };
const CATEGORY_CFG: Record<WorkoutCategory, CatCfg> = {
  RUNNING: { choices: ["DISTANCE", "METERS"] },
  ROWING: { locked: "METERS" },
  RUCKING: { locked: "DISTANCE", load: true },
  WEIGHTS: { locked: "WEIGHT" },
  HIIT: { choices: ["DURATION", "REPS"] },
  SPORT: { choices: ["DURATION", "REPS"] },
  STRETCHING: { choices: ["DURATION", "REPS"] },
  ISOMETRIC: { choices: ["DURATION", "REPS"] },
  CARDIO: { locked: "DURATION" },
  WARMUP: { locked: "DURATION" },
  MOBILITY: { locked: "DURATION" },
};

const METRIC_LABEL: Record<Metric, string> = {
  DURATION: "Time",
  REPS: "Reps / rounds",
  DISTANCE: "Distance",
  METERS: "Meters",
  WEIGHT: "Weight",
};

function defaultMetric(cfg: CatCfg): Metric {
  return cfg.locked ?? cfg.choices?.[0] ?? "REPS";
}

function unitFor(metric: Metric, system: UnitSystem): string {
  switch (metric) {
    case "WEIGHT":
      return system === "metric" ? "kg" : "lb";
    case "DISTANCE":
      return system === "metric" ? "km" : "mi";
    case "METERS":
      return "m";
    case "REPS":
      return "reps";
    case "DURATION":
      return "";
  }
}

const CAPTION = "mb-1 block text-xs font-semibold uppercase tracking-widest text-muted";
const FIELD =
  "h-9 w-full rounded-full border border-hairline bg-surface px-3 text-sm outline-none focus:border-accent";
/** FIELD without the full width, for boxes that share a row. */
const FIELD_BOX =
  "h-9 rounded-full border border-hairline bg-surface px-3 text-sm outline-none focus:border-accent";

/** YYYY-MM-DD → "Jul 21", parsed locally to avoid an off-by-one. */
/** "Mon". Parsed as a local date, not `new Date(iso)`, which reads a bare
 *  YYYY-MM-DD as UTC midnight and lands on the previous day west of Greenwich. */
function weekdayAbbr(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short" });
}

/** "10/5" — the same numeric form the app uses, so one workout reads the same
 *  way on both. Built from the parts rather than a locale format, because a
 *  locale that prints 5/10 would silently disagree with the phone. */
function fmtHistoryDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}/${d}`;
}

// Order shown in the log picker. Pool categories get an exercise dropdown;
// running/rowing/rucking are metric-only.
const LOG_CATEGORIES: WorkoutCategory[] = [
  "WEIGHTS",
  "HIIT",
  "RUNNING",
  "ROWING",
  "RUCKING",
  "SPORT",
  "STRETCHING",
  "ISOMETRIC",
];

export function CustomWorkoutForm({
  userId,
  unitSystem,
  pool,
  hiitWorkouts,
  dateISO,
  onDone,
  initialCategory = "WEIGHTS",
}: {
  userId: string;
  unitSystem: UnitSystem;
  pool: PoolEntry[];
  hiitWorkouts: BoardHiitWorkout[];
  dateISO: string;
  onDone: () => void;
  /** Where it opens (v0.686): Strength from + Additional, Sport, or any. */
  initialCategory?: WorkoutCategory;
}) {
  const [category, setCategory] = useState<WorkoutCategory>(initialCategory);
  const [conflict, setConflict] = useState<{ name: string; summary: string } | null>(
    null,
  );
  const [poolId, setPoolId] = useState(
    () => pool.find((p) => p.category === initialCategory && p.isActive)?.id ?? "",
  );
  const [metric, setMetric] = useState<Metric>(() => defaultMetric(CATEGORY_CFG[initialCategory]));
  const [amount, setAmount] = useState(""); // reps / distance / meters / weight
  const [min, setMin] = useState("");
  const [sec, setSec] = useState("");
  const [hours, setHours] = useState(""); // sport
  const [load, setLoad] = useState(""); // ruck load
  const [reps, setReps] = useState(""); // reps for a weight, optional
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();

  const cfg = CATEGORY_CFG[category];
  const isPoolCat = POOL_CATEGORIES.includes(category);
  const isSport = category === "SPORT";
  const isHiit = category === "HIIT";
  const options = pool.filter((p) => p.category === category && p.isActive);
  const poolMissing = isPoolCat && options.length === 0;

  const changeCategory = (c: WorkoutCategory) => {
    setCategory(c);
    setMetric(defaultMetric(CATEGORY_CFG[c]));
    const opts = pool.filter((p) => p.category === c && p.isActive);
    setPoolId(opts[0]?.id ?? "");
  };

  const num = (s: string) => {
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const numeric = (v: string) => v.replace(/[^\d.]/g, "");
  const value = isSport
    ? Math.round(num(hours) * 3600)
    : metric === "DURATION"
      ? num(min) * 60 + num(sec)
      : num(amount);
  const selected = options.find((o) => o.id === poolId);
  const unit = isSport
    ? "h"
    : metric === "WEIGHT" && selected?.unit
      ? selected.unit
      : unitFor(metric, unitSystem);
  const loadUnit = unitSystem === "metric" ? "kg" : "lb";
  const canSave = value > 0 && !pending && (!isPoolCat || !!poolId);

  const save = (replace = false) => {
    if (!canSave) return;
    startTransition(async () => {
      const res = await logCustomWorkout({
        userId,
        dateISO,
        poolExerciseId: isPoolCat ? poolId : null,
        category: isPoolCat ? null : category,
        metric,
        value,
        unit,
        load: cfg.load ? num(load) || null : null,
        // Reps ride with a weight; the weight is still the record.
        reps: metric === "WEIGHT" && !isSport ? Math.round(num(reps)) || null : null,
        notes: notes.trim() || undefined,
        replace,
      });
      if (res && "conflict" in res) {
        setConflict(res.conflict);
        return;
      }
      setConflict(null);
      onDone();
    });
  };

  const showRecordChoice = !!cfg.choices && !isSport && !isHiit;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div
          className={
            showRecordChoice || (!isHiit && isPoolCat) ? "" : "col-span-3"
          }
        >
          <label className={CAPTION}>Type</label>
          <Select
            value={category}
            onChange={(e) => changeCategory(e.target.value as WorkoutCategory)}
            className={FIELD}
          >
            {LOG_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </Select>
        </div>
        {showRecordChoice && (
          <div className="col-span-2">
            <label className={CAPTION}>Record</label>
            <Select
              value={metric}
              onChange={(e) => setMetric(e.target.value as Metric)}
              className={FIELD}
            >
              {cfg.choices!.map((m) => (
                <option key={m} value={m}>
                  {METRIC_LABEL[m]}
                </option>
              ))}
            </Select>
          </div>
        )}
        {!isHiit && isPoolCat && !showRecordChoice && (
          <div className="col-span-2">
            <label className={CAPTION}>Exercise</label>
            {poolMissing ? (
              <p className="rounded-xl border border-hairline bg-ground/40 px-3 py-2 text-sm text-muted">
                No {CATEGORY_LABEL[category].toLowerCase()} exercises in the pool
                yet — add them in the Workouts admin.
              </p>
            ) : (
              <div className="flex items-center gap-1">
              <Select
                value={poolId}
                onChange={(e) => setPoolId(e.target.value)}
                className={`${FIELD} min-w-0 flex-1`}
              >
                {category === "WEIGHTS"
                  ? [...MUSCLE_GROUPS, null].map((mg) => {
                      const items = options.filter((o) => o.muscleGroup === mg);
                      if (items.length === 0) return null;
                      return (
                        <optgroup
                          key={mg ?? "other"}
                          label={mg ? MUSCLE_GROUP_LABEL[mg] : "Other"}
                        >
                          {items.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })
                  : options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
              </Select>
              {(() => {
                const o = options.find((x) => x.id === poolId);
                return o ? <MovementInfo name={o.name} about={o.about} /> : null;
              })()}
              </div>
            )}
          </div>
        )}
      </div>

      {isHiit ? (
        <HiitBuilder
          pool={pool}
          workouts={hiitWorkouts.filter(
            (w) => w.ownerId === null || w.ownerId === userId,
          )}
          userId={userId}
          dateISO={dateISO}
          onDone={onDone}
        />
      ) : (
        <>
      <div>
        <label className={CAPTION}>Result</label>
        {isSport ? (
          <div className="flex items-center gap-2">
            <input
              value={hours}
              onChange={(e) => setHours(numeric(e.target.value))}
              inputMode="decimal"
              placeholder="0"
              className={`${FIELD} w-24 text-center`}
            />
            <span className="text-sm text-muted">hours</span>
          </div>
        ) : metric === "DURATION" ? (
          <div className="flex items-center gap-2">
            <input
              value={min}
              onChange={(e) => setMin(numeric(e.target.value))}
              inputMode="numeric"
              placeholder="0"
              className={`${FIELD} w-20 text-center`}
            />
            <span className="text-sm text-muted">min</span>
            <input
              value={sec}
              onChange={(e) => setSec(numeric(e.target.value))}
              inputMode="numeric"
              placeholder="00"
              className={`${FIELD} w-20 text-center`}
            />
            <span className="text-sm text-muted">sec</span>
          </div>
        ) : metric === "WEIGHT" ? (
          // Weight and reps on one row, the same shape as the plan card: the
          // weight is the record, reps are optional but without them "185 x 5"
          // and "185 x 12" log identically.
          <div className="flex items-center gap-2">
            <input
              value={amount}
              onChange={(e) => setAmount(numeric(e.target.value))}
              inputMode="decimal"
              placeholder="0"
              aria-label="Weight"
              className={`${FIELD_BOX} min-w-0 flex-1 text-center`}
            />
            {unit && <span className="text-sm text-muted">{unit}</span>}
            <span className="text-sm text-muted">&times;</span>
            <input
              value={reps}
              onChange={(e) => setReps(e.target.value.replace(/\D/g, "").slice(0, 3))}
              inputMode="numeric"
              placeholder="reps"
              aria-label="Reps"
              className={`${FIELD_BOX} w-24 shrink-0 text-center`}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              value={amount}
              onChange={(e) => setAmount(numeric(e.target.value))}
              inputMode="decimal"
              placeholder="0"
              className={`${FIELD} w-28 text-center`}
            />
            {unit && <span className="text-sm text-muted">{unit}</span>}
          </div>
        )}
      </div>

      {cfg.load && (
        <div>
          <label className={CAPTION}>Load (optional)</label>
          <div className="flex items-center gap-2">
            <input
              value={load}
              onChange={(e) => setLoad(numeric(e.target.value))}
              inputMode="decimal"
              placeholder="0"
              className={`${FIELD} w-28 text-center`}
            />
            <span className="text-sm text-muted">{loadUnit}</span>
          </div>
        </div>
      )}

      <div>
        <label className={CAPTION}>Notes (optional)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Rounds, splits, how it felt…"
          className={FIELD}
        />
      </div>

      {conflict ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          <p className="font-medium text-ink">
            You already logged {conflict.name} today: {conflict.summary}.
          </p>
          <p className="mt-0.5 text-muted">Update it with the new value, or cancel?</p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => save(true)}
              disabled={pending}
              className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-on-accent disabled:opacity-40"
            >
              {pending ? "Updating…" : "Update"}
            </button>
            <button
              type="button"
              onClick={() => setConflict(null)}
              className={SECONDARY_BTN}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => save()}
          disabled={!canSave}
          className="w-full rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent disabled:opacity-40"
        >
          {pending ? "Logging…" : "Log workout"}
        </button>
      )}
        </>
      )}
    </div>
  );
}

export function HiitBuilder({
  pool,
  workouts,
  userId,
  dateISO,
  onDone,
}: {
  pool: PoolEntry[];
  workouts: BoardHiitWorkout[];
  userId: string;
  dateISO: string;
  onDone: () => void;
}) {
  // "new" builds a fresh workout (saved to this person's pool); otherwise an
  // existing named workout is picked and just its result is logged.
  const [sel, setSel] = useState("new");
  const [name, setName] = useState("");
  const [type, setType] = useState<WorkoutType>("FOR_TIME");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [count, setCount] = useState("");
  const [min, setMin] = useState("");
  const [sec, setSec] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [sharing, startShare] = useTransition();

  const movements = pool.filter((p) => p.category === "HIIT" && p.isActive);
  const hero = workouts.filter((w) => w.heroWod);
  const mine = workouts.filter((w) => w.ownerId === userId && !w.heroWod);
  const shared = workouts.filter((w) => w.ownerId === null && !w.heroWod);

  const isNew = sel === "new";
  const active = workouts.find((w) => w.id === sel) ?? null;
  const activeType: WorkoutType = isNew ? type : (active?.type ?? "FOR_TIME");
  const result = hiitResult(activeType);

  const onlyNum = (v: string) => v.replace(/[^\d.]/g, "");
  const num = (v: string) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const value =
    result.metric === "DURATION" ? num(min) * 60 + num(sec) : num(count);

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const canSave =
    value > 0 &&
    !pending &&
    (isNew ? name.trim().length >= 2 && picked.size > 0 : !!active);

  const save = () => {
    if (!canSave) return;
    setError(null);
    startTransition(async () => {
      if (isNew) {
        const res = await createAndLogHiitWorkout({
          userId,
          dateISO,
          name: name.trim(),
          type,
          movements: [...picked].map((poolExerciseId) => ({ poolExerciseId })),
          value,
          notes: notes.trim() || undefined,
        });
        if (res.error) {
          setError(res.error);
          return;
        }
      } else if (active) {
        await logHiitWorkout({
          userId,
          dateISO,
          hiitWorkoutId: active.id,
          value,
          notes: notes.trim() || undefined,
        });
      }
      onDone();
    });
  };

  return (
    <div className="space-y-4">
      <div className={SECTION_CARD}>
        <p className={SECTION_LABEL}>Workout</p>
        <Select
          value={sel}
          onChange={(e) => setSel(e.target.value)}
          className={`${FIELD} w-full`}
        >
          <option value="new">+ New workout</option>
          {mine.length > 0 && (
            <optgroup label="Personal">
              {mine.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </optgroup>
          )}
          {shared.length > 0 && (
            <optgroup label="Shared">
              {shared.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </optgroup>
          )}
          {hero.length > 0 && (
            <optgroup label="Hero WOD">
              {hero.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </optgroup>
          )}
        </Select>

      {isNew ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={CAPTION}>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Murph"
                className={`${FIELD} w-full px-4`}
              />
            </div>
            <div>
              <label className={CAPTION}>Type</label>
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as WorkoutType)}
                className={`${FIELD} w-full`}
              >
                {WORKOUT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {WORKOUT_TYPE_LABEL[t]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
      ) : (
        active && (
          <div className="rounded-xl border border-hairline bg-ground/30 p-3 text-sm">
            <span className="font-semibold">
              {WORKOUT_TYPE_LABEL[active.type]}
            </span>
            {active.movements.length > 0 && (
              <span className="text-muted">
                {" · "}
                {active.movements
                  .map((m) => formatHiitMovement(m))
                  .join(", ")}
              </span>
            )}
            {active.ownerId === userId && !active.approved && (
              <div className="mt-2 border-t border-hairline pt-2">
                {active.shareRequested ? (
                  <span className="text-xs text-muted">
                    Share requested — waiting for a parent to approve.
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={sharing}
                    onClick={() =>
                      startShare(() => requestShareHiitWorkout(active.id))
                    }
                    className="text-xs font-semibold text-accent hover:underline disabled:opacity-50"
                  >
                    Share with the family
                  </button>
                )}
              </div>
            )}
          </div>
        )
      )}
      </div>

      {isNew && (
          <div className={SECTION_CARD}>
            <p className={SECTION_LABEL}>Movements</p>
            {movements.length === 0 ? (
              <p className="rounded-xl border border-hairline bg-ground/40 px-3 py-2 text-sm text-muted">
                No HIIT movements in the pool yet — add them in the Workouts
                admin.
              </p>
            ) : (
              // By muscle group A–Z, then A–Z (0.908.0).
              <div className="space-y-3">
                {groupMoves(movements).map((g) => (
                  <div key={g.key}>
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-muted">{g.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((m) => {
                        const on = picked.has(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggle(m.id)}
                            aria-pressed={on}
                            className={CHIP(on)}
                          >
                            {m.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
      )}

      <div className={SECTION_CARD}>
        <p className={SECTION_LABEL}>Result</p>
        <div>
        <label className={CAPTION}>{result.label}</label>
        {result.metric === "DURATION" ? (
          <div className="flex items-center gap-2">
            <input
              value={min}
              onChange={(e) => setMin(onlyNum(e.target.value))}
              inputMode="numeric"
              placeholder="0"
              className={`${FIELD} w-20 text-center`}
            />
            <span className="text-sm text-muted">min</span>
            <input
              value={sec}
              onChange={(e) => setSec(onlyNum(e.target.value))}
              inputMode="numeric"
              placeholder="00"
              className={`${FIELD} w-20 text-center`}
            />
            <span className="text-sm text-muted">sec</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              value={count}
              onChange={(e) => setCount(onlyNum(e.target.value))}
              inputMode="numeric"
              placeholder="0"
              className={`${FIELD} w-28 text-center`}
            />
            <span className="text-sm text-muted">
              {activeType === "AMRAP" ? "rounds" : "reps"}
            </span>
          </div>
        )}
      </div>

      <div>
        <label className={CAPTION}>Notes (optional)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Scaling, splits, how it felt…"
          className={FIELD}
        />
      </div>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="button"
        onClick={save}
        disabled={!canSave}
        className={`${PRIMARY_BTN} w-full`}
      >
        {pending ? "Logging…" : "Log workout"}
      </button>
    </div>
  );
}
