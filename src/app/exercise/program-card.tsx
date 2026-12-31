"use client";

import { Select } from "@/components/select";

import { formatDueShort } from "@/lib/dates";

import { StartWeightsStep } from "./start-weights";
import { startNumbers, type StartDay } from "@/lib/workouts/start-text";
import { carryFinishers, otherItems, splitOther } from "@/lib/workouts/other-days";
import { PRIMARY_BTN, SECONDARY_BTN } from "./buttons";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { Plateau } from "@/lib/workouts/plateau-run";
import {
  answerPlateauAction,
  answerProgramInvite,
  endOwnPlan,
  endProgramFor,
  forgetProgramVersion,
  loadProgramsFor,
  nextProgramBlock,
  answerMaxTestFor,
  startBuiltPlan,
  startProgramFor,
  planNextFor,
  setSeventhWeekAction,
} from "@/lib/actions/workouts";
import type { BuildInput, BuildPlan } from "@/lib/workouts/build-plan";
import { BuildPlanPopup } from "./build-plan-popup";
import { SCHEME_CHOICES, SUPP_OF_MAIN, parseScheme, roundLoad, schemeLabel } from "@/lib/workouts/programs";
import type {
  CurrentExtras,
  CurrentSetup,
  ProgramChoice,
  ProgramInfo,
  StartProgramInput,
} from "@/lib/workouts/program-run";
import { Modal } from "./plan-file-panel";
import { TileHeader } from "./action-button";
import { BookmarkIcon, ChevronRightIcon, InfoIcon, PencilIcon, PlusIcon, SwapIcon } from "@/components/icons";
import { MovementInfo } from "@/components/movement-info";
import type { WarmupRoutine } from "@/lib/workouts/warmup-library";
import { PlanLibrary } from "./my-plans";
import type { PlanSummary, StripDay } from "@/lib/workouts/plan-summary";
import { BlockBuilder } from "./block-builder";
import { ExtraLiftsCard } from "./lift-more";
import {
  CardioStep,
  DayChips,
  FINISH_LABEL,
  FinishersStep,
  WEEK_ORDER,
  OtherDaysStep,
  ReviewWeek,
  StepBar,
  StepHeader,
  WarmupStep,
  otherPayload,
  otherWords,
  startOther,
} from "./setup-parts";
import type { ProgramVersion } from "@/lib/workouts/program-version";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PRIMARY = PRIMARY_BTN;
const QUIET = SECONDARY_BTN;
const SELECT =
  "h-10 min-w-0 rounded-lg border border-hairline bg-surface px-2 text-sm outline-none focus:border-accent";

type Data = {
  choices: ProgramChoice[];
  active: ProgramInfo | null;
  invite: boolean;
  current: CurrentExtras;
  warmups: WarmupRoutine[];
  setup?: CurrentSetup | null;
  /** The person's own version of each program they changed (v0.666). */
  versions?: Record<string, ProgramVersion>;
  /** The plan card (v0.747). */
  plan?: PlanSummary;
  /** What each weekday holds now, Sunday first (v0.748). */
  otherDays?: string[];
  /** Each weekday without any program's entries (v0.846). */
  partDays?: string[];
  /** Programs running beside the first (v0.749), each with its setup. */
  also?: (ProgramInfo & { setup: CurrentSetup | null })[];
  /** No new best in 2+ main groups for 4 weeks (v0.752). */
  plateau?: Plateau | null;
};

function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** "Sat, Dec 26" (v0.875). */
function dayDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

/** The day after `iso` (v0.875). */
/** " · 2 lifts changed" for next cycle's lift changes (0.879.0), else "". */
function liftsNote(lifts: { picks: Record<string, string> } | undefined): string {
  const n = Object.keys(lifts?.picks ?? {}).length;
  return n ? ` \u00b7 ${n} ${n === 1 ? "lift" : "lifts"} changed` : "";
}

function dayAfter(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/**
 * A person's program on the Exercise page: the program and its week, training
 * maxes, the end-of-cycle window and End; or, without one, the invite (for
 * someone with no plan and nothing logged lately) or "Start a program".
 * Choosing (v0.620) opens a window with Kairos programs, My plans and the
 * household's plans; a program is then set up step by step — days, lifts,
 * extras, training maxes — and starting it opens the plan editor.
 */
export function ProgramCard({
  userId,
  onChanged,
  onEditPlan,
  onOpenRotation,
  hasRotation = false,
  inviteOnly = false,
  onSaved,
  rebuildLink = false,
}: {
  userId: string;
  onChanged?: () => void;
  /** Opens the plan page (Edit), and the plan editor once a program has started. */
  onEditPlan?: () => void;
  /** Opens the rotation builder: a rotation is chosen with the programs (v0.624). */
  onOpenRotation?: () => void;
  hasRotation?: boolean;
  /** The home page: show only the invite (and its setup), nothing otherwise. */
  inviteOnly?: boolean;
  /** Saved plans (v0.781; was a button of its own on Workouts). */
  onSaved?: () => void;
  /** Your plan (v0.851): only "Rebuild with Build my plan" and its windows. */
  rebuildLink?: boolean;
}) {
  const [data, setData] = useState<Data | null>(null);
  const [setup, setSetup] = useState<string | null>(null);
  // A program with the person's own version: Default or Your version first (v0.666).
  const [asking, setAsking] = useState<string | null>(null);
  const [useVersion, setUseVersion] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [ending, setEnding] = useState(false);
  const [cycleOpen, setCycleOpen] = useState(false);
  // A second program (v0.749): adding one (a third asks first), and which
  // program's End or What's next is open (null: the first).
  const [adding, setAdding] = useState(false);
  const [askThird, setAskThird] = useState(false);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [nextId, setNextId] = useState<string | null>(null);
  // "Make changes" at the end of a cycle: the next cycle's training maxes, and
  // the setup opened on the plan as it is (v0.626).
  const [endingOwn, setEndingOwn] = useState(false);
  // Build my plan (v0.846): its popup, then (with a program) the program's
  // setup on the days it placed, then the parts.
  const [building, setBuilding] = useState(false);
  const [built, setBuilt] = useState<{ input: BuildInput; plan: BuildPlan; rebuild?: boolean } | null>(null);
  // Plan what's next (v0.875): its pop-up, and a program set up to start when
  // the cycle ends (the setup's Start reads "Plan it").
  const [planOpen, setPlanOpen] = useState(false);
  const [planning, setPlanning] = useState(false);
  // Next cycle's lifts (0.879.0), from Plan what's next.
  const [liftsOpen, setLiftsOpen] = useState(false);
  const [pending, start] = useTransition();

  const reload = () =>
    loadProgramsFor(userId)
      .then((d) => {
        setData(d);
        // From Action items' Plan (v0.903): /exercise?plan=next opens Plan what's
        // next once, then the address drops it.
        if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("plan") === "next") {
          const url = new URL(window.location.href);
          url.searchParams.delete("plan");
          window.history.replaceState(null, "", url.toString());
          if (d.active?.lastWeek && d.active.endsOn) setPlanOpen(true);
        }
        if (d.active?.blockDone && d.active.next?.kind !== "switch") setCycleOpen(true);
        else {
          const waiting = (d.also ?? []).find((x) => x.blockDone);
          if (waiting) setNextId(waiting.id);
        }
      })
      .catch(() => {});
  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  if (!data) return null;
  if (inviteOnly && !data.invite && !setup && !building) return null;
  const done = () => {
    void reload();
    onChanged?.();
  };

  const program = setup ? data.choices.find((c) => c.key === setup) : undefined;
  const version = program && useVersion ? data.versions?.[program.key] : undefined;
  const edited = new Set(Object.keys(data.versions ?? {}));
  const pick = (key: string) => {
    setUseVersion(false);
    if (data.versions?.[key]) setAsking(key);
    else setSetup(key);
  };
  const askingChoice = asking ? data.choices.find((c) => c.key === asking) : undefined;
  const askingVersion = asking ? data.versions?.[asking] : undefined;
  const finishBuild = async (input: BuildInput, rebuild = false) => {
    const r = await startBuiltPlan(userId, input, rebuild);
    if (r.ok) {
      setBuilt(null);
      done();
      onEditPlan?.();
    }
  };
  const windows = (
    <>
      {building && (
        <BuildPlanPopup
          userId={userId}
          busy={pending}
          rebuild={rebuildLink}
          onClose={() => setBuilding(false)}
          onDone={(input, plan) => {
            setBuilding(false);
            // Rebuilding with the program that's running keeps it as it is.
            const same = rebuildLink && !!plan.program && plan.program.key === data.setup?.key;
            if (plan.program && !same) {
              setBuilt({ input, plan, rebuild: rebuildLink });
              setUseVersion(false);
              setSetup(plan.program.key);
            } else start(() => finishBuild(input, rebuildLink));
          }}
        />
      )}
      {askingChoice && askingVersion && !program && (
        <Modal title={askingChoice.name} onClose={() => setAsking(null)} onBack={choosing ? () => setAsking(null) : undefined}>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setUseVersion(true);
                setSetup(askingChoice.key);
                setAsking(null);
              }}
              className={`${PRIMARY} justify-center`}
            >
              Your version · {shortDate(askingVersion.savedOn)}
            </button>
            <button
              type="button"
              onClick={() => {
                setUseVersion(false);
                setSetup(askingChoice.key);
                setAsking(null);
              }}
              className={`${QUIET} justify-center`}
            >
              Default
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await forgetProgramVersion(userId, askingChoice.key);
                  setUseVersion(false);
                  setSetup(askingChoice.key);
                  setAsking(null);
                  void reload();
                })
              }
              className="mt-1 text-sm font-semibold text-muted hover:text-ink"
            >
              Forget my version
            </button>
          </div>
        </Modal>
      )}
      {choosing && adding && !program && !asking && (
        <Modal
          title="Add a program"
          onClose={() => {
            setChoosing(false);
            setAdding(false);
          }}
        >
          <ProgramList choices={data.choices.filter((c) => c.key !== data.active?.key && !data.also?.some((x) => x.key === c.key))} edited={edited} onPick={pick} />
        </Modal>
      )}
      {askThird && (
        <Modal small title="Add a third program?" onClose={() => setAskThird(false)}>
          <p className="text-sm">{`You already have 2 programs: ${[data.active?.name, ...(data.also ?? []).map((x) => x.name)].filter(Boolean).join(" and ")}.`}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setAskThird(false)} className={`${QUIET} flex-1 justify-center`}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setAskThird(false);
                setAdding(true);
                setChoosing(true);
              }}
              className={`${PRIMARY} flex-1 justify-center`}
            >
              Add
            </button>
          </div>
        </Modal>
      )}
      {choosing && !adding && !planning && !program && !asking && (
        <Modal title="New plan" onClose={() => setChoosing(false)}>
          <Chooser
            userId={userId}
            choices={data.choices}
            onRotation={
              onOpenRotation
                ? () => {
                    setChoosing(false);
                    onOpenRotation();
                  }
                : undefined
            }
            hasRotation={hasRotation}
            onOwn={
              onEditPlan
                ? () => {
                    setChoosing(false);
                    onEditPlan();
                  }
                : undefined
            }
            edited={edited}
            onPick={pick}
            onUsed={() => {
              setChoosing(false);
              done();
            }}
          />
        </Modal>
      )}
      {choosing && planning && !program && !asking && data.active && (
        <Modal
          title="Pick the next program"
          onClose={() => {
            setChoosing(false);
            setPlanning(false);
          }}
          onBack={() => {
            setChoosing(false);
            setPlanning(false);
            setPlanOpen(true);
          }}
        >
          <ProgramList
            choices={data.choices.filter((c) => c.key !== data.active?.key && c.key !== "max-test")}
            edited={edited}
            onPick={pick}
          />
        </Modal>
      )}
      {program && (
        <ProgramSetup
          key={`${program.key}:${version ? "mine" : "default"}`}
          userId={userId}
          program={program}
          current={version?.extras ?? data.current}
          warmups={data.warmups}
          busy={pending}
          initial={version?.setup}
          nextMaxes={version?.setup.maxes}
          fromVersion={!!version}
          otherDays={data.otherDays}
          partDays={data.partDays}
          presetDays={built && built.plan.program?.key === program.key ? built.plan.program.days : undefined}
          alongside={adding}
          planMode={planning}
          onBack={
            choosing || data.versions?.[program.key]
              ? () => {
                  setSetup(null);
                  if (data.versions?.[program.key]) setAsking(program.key);
                }
              : undefined
          }
          onClose={() => {
            setSetup(null);
            setChoosing(false);
            setAdding(false);
            setBuilt(null);
            setPlanning(false);
          }}
          onStart={(input) =>
            start(async () => {
              if (planning && data.active) {
                // Planned, not started (v0.875): it starts when this cycle ends.
                const r = await startProgramFor(userId, { key: program.key, ...input, plan: true, programId: data.active.id });
                if (r.ok) {
                  setSetup(null);
                  setChoosing(false);
                  setPlanning(false);
                  done();
                }
                return;
              }
              const r = await startProgramFor(userId, {
                key: program.key,
                ...input,
                ...(adding ? { add: true } : {}),
              });
              if (r.ok && built) {
                setSetup(null);
                await finishBuild(built.input, built.rebuild === true);
                return;
              }
              if (r.ok) {
                setSetup(null);
                setChoosing(false);
                setAdding(false);
                setCycleOpen(false);
                done();
                onEditPlan?.();
              }
            })
          }
        />
      )}
    </>
  );

  if (rebuildLink) {
    return (
      <>
        <button type="button" onClick={() => setBuilding(true)} className="text-sm font-semibold text-accent hover:underline">
          Rebuild with Build my plan
        </button>
        {windows}
      </>
    );
  }

  const a = data.active;
  if (a) {
    return (
      <section className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        {/* The program tile (v0.784): a header band says it's the program. */}
        <TileHeader kind="Program" title={a.name} trailing={a.cycle > 1 ? `Cycle ${a.cycle} \u00b7 ${a.label}` : a.label} />
        <div className="space-y-3 p-4 pt-3">
        <div>
          {data.plan && data.plan.others.length > 0 && (
            <p className="text-xs text-muted">With {listWords(data.plan.others)}</p>
          )}
          {a.cycle > 1 && (
            <p className="mt-1.5 inline-flex rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {`\u2191 Cycle ${a.cycle - 1} done \u00b7 ${Object.keys(a.lastRaises).length} of ${a.maxes.length} lifts went up`}
            </p>
          )}
        </div>
        {a.blockDone && a.next?.kind === "switch" && (
          <p className="text-sm font-semibold">{`${a.next.name} starts shortly`}</p>
        )}
        {a.blockDone && a.next?.kind !== "switch" && (
          <button type="button" onClick={() => setCycleOpen(true)} className={`${PRIMARY} w-full justify-center`}>
            {a.next?.kind === "continue" ? "Confirm raises" : "What\u2019s next?"}
          </button>
        )}
        {/* Plan what's next (v0.875): from the cycle's last week. */}
        {a.lastWeek && a.endsOn && !a.next && (
          <div className="rounded-xl border border-accent/30 bg-accent/5 p-3">
            <p className="text-sm font-semibold">{`Last week \u00b7 ends ${dayDate(a.endsOn)}`}</p>
            <p className="mt-0.5 text-xs text-muted">Pick what comes next now, not on workout day.</p>
            <button type="button" onClick={() => setPlanOpen(true)} className={`${PRIMARY} mt-2 w-full justify-center`}>
              Plan what&rsquo;s next
            </button>
          </div>
        )}
        {a.lastWeek && a.endsOn && a.next && (
          <div className="flex items-baseline justify-between gap-3 rounded-xl border border-hairline p-3">
            <span className="min-w-0 text-sm">
              <span className="font-semibold">
                {`Next: ${a.next.kind === "continue" ? `cycle ${a.cycle + 1}${liftsNote(a.next.lifts)}` : a.next.name}`}
              </span>
              <span className="text-muted">{` \u00b7 from ${dayDate(dayAfter(a.endsOn))}`}</span>
            </span>
            <button type="button" onClick={() => setPlanOpen(true)} className="shrink-0 text-sm font-semibold text-accent hover:underline">
              Change
            </button>
          </div>
        )}
        {/* Programs beside the first (v0.749): each its own week, What's next and End. */}
        {(data.also ?? []).map((x) => (
          <div key={x.id} className="border-t border-hairline pt-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{x.name}</span>
              <span className="text-sm text-muted">{x.cycle > 1 ? `Cycle ${x.cycle} · ${x.label}` : x.label}</span>
            </div>
            {x.blockDone && (
              <button type="button" onClick={() => setNextId(x.id)} className={`${PRIMARY} mt-2 w-full justify-center`}>
                What&rsquo;s next?
              </button>
            )}
            <button type="button" onClick={() => setEndingId(x.id)} className="mt-1 text-sm font-semibold text-muted hover:text-ink">
              End {x.name}
            </button>
          </div>
        ))}
        {data.plan && <WeekStrip days={data.plan.strip} />}
        <TileButtons
          buttons={[
            ...(onEditPlan ? [["Edit", onEditPlan, PencilIcon] as const] : []),
            ["Change", () => setChoosing(true), SwapIcon] as const,
            [
              "Add",
              () => {
                if ((data.also ?? []).length >= 1) setAskThird(true);
                else {
                  setAdding(true);
                  setChoosing(true);
                }
              },
              PlusIcon,
            ] as const,
            ...(onSaved ? [["Saved", onSaved, BookmarkIcon] as const] : []),
            ["End", () => setEnding(true), StopIcon] as const,
          ]}
        />
        </div>
        {endingId && (
          <Modal small title={`End ${(data.also ?? []).find((x) => x.id === endingId)?.name ?? ""}?`} onClose={() => setEndingId(null)}>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await endProgramFor(userId, false, endingId);
                    setEndingId(null);
                    done();
                  })
                }
                className={`${PRIMARY} justify-center`}
              >
                End
              </button>
              <button type="button" onClick={() => setEndingId(null)} className={`${QUIET} justify-center`}>
                Cancel
              </button>
            </div>
          </Modal>
        )}
        {nextId &&
          (() => {
            const x = (data.also ?? []).find((y) => y.id === nextId);
            return x ? (
              <WhatsNext
                active={x}
                busy={pending}
                onClose={() => setNextId(null)}
                onContinue={(raises) =>
                  start(async () => {
                    await nextProgramBlock(userId, false, raises, x.id);
                    setNextId(null);
                    done();
                  })
                }
                onSaveTest={(use) =>
                  start(async () => {
                    await answerMaxTestFor(userId, x.id, use);
                    setNextId(null);
                    setEndingId(x.id);
                    done();
                  })
                }
                onNewPlan={() => {
                  setNextId(null);
                  setEndingId(x.id);
                }}
                onTry={(key) => {
                  setNextId(null);
                  setAdding(true);
                  pick(key);
                }}
              />
            ) : null;
          })()}
        {ending && (data.also ?? []).length > 0 && (
          <Modal small title={`End ${a.name}?`} onClose={() => setEnding(false)}>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await endProgramFor(userId, false, a.id);
                    setEnding(false);
                    done();
                  })
                }
                className={`${PRIMARY} justify-center`}
              >
                End
              </button>
              <button type="button" onClick={() => setEnding(false)} className={`${QUIET} justify-center`}>
                Cancel
              </button>
            </div>
          </Modal>
        )}
        {ending && (data.also ?? []).length === 0 && (
          <Modal small title={`End ${a.name}?`} onClose={() => setEnding(false)}>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await endProgramFor(userId, true);
                    setEnding(false);
                    done();
                  })
                }
                className={`${PRIMARY} justify-center`}
              >
                Go back to my old plan
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await endProgramFor(userId, false);
                    setEnding(false);
                    done();
                  })
                }
                className={`${QUIET} justify-center`}
              >
                Keep this plan
              </button>
            </div>
          </Modal>
        )}
        {planOpen && a.endsOn && (
          <PlanNext
            active={a}
            busy={pending}
            onClose={() => setPlanOpen(false)}
            onContinue={() =>
              start(async () => {
                await planNextFor(userId, a.id, "continue");
                setPlanOpen(false);
                done();
              })
            }
            onClear={() =>
              start(async () => {
                await planNextFor(userId, a.id, "clear");
                setPlanOpen(false);
                done();
              })
            }
            onDeload={() =>
              start(async () => {
                await setSeventhWeekAction(userId, a.id, "deload");
                done();
              })
            }
            onMaxTestWeek={() => {
              setPlanOpen(false);
              setPlanning(true);
              pick("max-test");
            }}
            onSwitch={() => {
              setPlanOpen(false);
              setPlanning(true);
              setChoosing(true);
            }}
            onLifts={
              data.setup && data.choices.some((c) => c.key === a.key && c.days.some((d) => d.roles.some((r) => !r.main)))
                ? () => {
                    setPlanOpen(false);
                    setLiftsOpen(true);
                  }
                : undefined
            }
          />
        )}
        {liftsOpen && a.endsOn && data.setup && (
          <NextLifts
            active={a}
            choice={data.choices.find((c) => c.key === a.key)}
            setup={data.setup}
            busy={pending}
            onBack={() => {
              setLiftsOpen(false);
              setPlanOpen(true);
            }}
            onClose={() => setLiftsOpen(false)}
            onSave={(lifts) =>
              start(async () => {
                const r = await planNextFor(userId, a.id, "continue", lifts);
                if (r.ok) {
                  setLiftsOpen(false);
                  done();
                }
              })
            }
          />
        )}
        {cycleOpen && a.blockDone && (
          <WhatsNext
            active={a}
            busy={pending}
            onClose={() => setCycleOpen(false)}
            onContinue={(raises) =>
              start(async () => {
                await nextProgramBlock(userId, false, raises);
                setCycleOpen(false);
                done();
              })
            }
            onSaveTest={(use) =>
              start(async () => {
                await answerMaxTestFor(userId, a.id, use);
                setCycleOpen(false);
                setChoosing(true);
                done();
              })
            }
            onMaxTestWeek={() => {
              setCycleOpen(false);
              pick("max-test");
            }}
            onNewPlan={() => {
              setCycleOpen(false);
              setChoosing(true);
            }}
            onTry={(key) => {
              setCycleOpen(false);
              pick(key);
            }}
          />
        )}
        {data.plateau && (
          <PlateauCard
            plateau={data.plateau}
            busy={pending}
            onAnswer={(answer, then) =>
              start(async () => {
                await answerPlateauAction(userId, answer);
                done();
                then?.();
              })
            }
            onTry={pick}
            onNewPlan={() => setChoosing(true)}
            onSwap={onEditPlan}
          />
        )}
        {windows}
      </section>
    );
  }

  if (data.invite) {
    return (
      <section className="space-y-3 rounded-2xl border border-accent/30 bg-accent/5 p-4">
        <h4 className="font-display text-base font-semibold">Start a workout plan?</h4>
        <p className="text-sm text-muted">Pick your goals and days; Kairos puts together a program and what goes with it.</p>
        <button type="button" onClick={() => setBuilding(true)} className={`${PRIMARY} w-full justify-center`}>
          Build my plan
        </button>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <button type="button" onClick={() => setChoosing(true)} className="text-accent">
            Pick a program
          </button>
          {onSaved && (
            <button type="button" onClick={onSaved} className="text-accent">
              Saved plans
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              start(async () => {
                await answerProgramInvite(userId, "later");
                done();
              })
            }
            className="text-accent"
          >
            Not now
          </button>
          <button
            type="button"
            onClick={() =>
              start(async () => {
                await answerProgramInvite(userId, "never");
                done();
              })
            }
            className="text-muted hover:text-ink"
          >
            Don&rsquo;t ask again
          </button>
        </div>
        {windows}
      </section>
    );
  }

  // Your own plan (v0.747): the same card, Edit / Change / End.
  if (data.plan?.hasPlan) {
    return (
      <section className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <TileHeader kind="Plan" title="My plan" trailing={data.plan.ends ? `Ends ${shortDate(data.plan.ends)}` : "No end date"} />
        <div className="space-y-3 p-4 pt-3">
        <WeekStrip days={data.plan.strip} />
        <TileButtons
          buttons={[
            ...(onEditPlan ? [["Edit", onEditPlan, PencilIcon] as const] : []),
            ["Change", () => setChoosing(true), SwapIcon] as const,
            ...(onSaved ? [["Saved", onSaved, BookmarkIcon] as const] : []),
            ["End", () => setEndingOwn(true), StopIcon] as const,
          ]}
        />
        </div>
        {endingOwn && (
          <Modal small title="End my plan?" onClose={() => setEndingOwn(false)}>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await endOwnPlan(userId);
                    setEndingOwn(false);
                    done();
                  })
                }
                className={`${PRIMARY} justify-center`}
              >
                End today
              </button>
              <button type="button" onClick={() => setEndingOwn(false)} className={`${QUIET} justify-center`}>
                Cancel
              </button>
            </div>
          </Modal>
        )}
        {data.plateau && (
          <PlateauCard
            plateau={data.plateau}
            busy={pending}
            onAnswer={(answer, then) =>
              start(async () => {
                await answerPlateauAction(userId, answer);
                done();
                then?.();
              })
            }
            onTry={pick}
            onNewPlan={() => setChoosing(true)}
            onSwap={onEditPlan}
          />
        )}
        {windows}
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-2xl border border-hairline bg-surface p-4">
      <h4 className="font-display text-base font-semibold">No plan yet</h4>
      <p className="text-sm text-muted">Pick your goals and days; Kairos puts together a program and what goes with it.</p>
      <button type="button" onClick={() => setBuilding(true)} className={`${PRIMARY} w-full justify-center`}>
        Build my plan
      </button>
      <button type="button" onClick={() => setChoosing(true)} className="w-full text-center text-sm font-semibold text-accent">
        Pick a program
      </button>
      {onSaved && (
        <button type="button" onClick={onSaved} className="w-full text-center text-sm font-semibold text-accent">
          Saved plans
        </button>
      )}
      {windows}
    </section>
  );
}

/**
 * Plateau (v0.752): two or more main groups with no new best in 4 weeks. Your
 * own plan: try a program (preview), a light week, swap the movements. A
 * program that runs on: new plan or a light week. Keep going, a light week
 * or a swap hides it for 4 weeks; a new program hides it by starting.
 */
function PlateauCard({
  plateau,
  busy,
  onAnswer,
  onTry,
  onNewPlan,
  onSwap,
}: {
  plateau: Plateau;
  busy: boolean;
  onAnswer: (answer: "light" | "swap" | "keep", then?: () => void) => void;
  onTry: (key: string) => void;
  onNewPlan: () => void;
  onSwap?: () => void;
}) {
  const [preview, setPreview] = useState(false);
  const p = plateau.program;
  const row = "flex w-full items-center gap-3 py-2.5 text-left disabled:opacity-50";
  return (
    <div className="rounded-xl border border-hairline bg-surface p-3">
      <p className="text-sm font-semibold">{plateau.title}</p>
      <p className="mt-0.5 text-xs text-muted">{plateau.why}</p>
      {p ? (
        <div className="mt-2 divide-y divide-hairline">
          <div className={row}>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Try {p.name}</span>
              <span className="block text-xs text-muted">
                {p.days.length} days · {p.weeks} weeks
              </span>
            </span>
            <button type="button" onClick={() => setPreview(true)} className="text-sm font-semibold text-accent">
              Preview
            </button>
          </div>
          <button type="button" disabled={busy} onClick={() => onAnswer("light")} className={row}>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Light week</span>
              <span className="block text-xs text-muted">Everything at 60%, then back</span>
            </span>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
          </button>
          {onSwap && (
            <button type="button" disabled={busy} onClick={() => onAnswer("swap", onSwap)} className={row}>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Swap the movements</span>
                <span className="block truncate text-xs text-muted">{plateau.groups.map((g) => g.movement.name).join(", ")}</span>
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />
            </button>
          )}
        </div>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {!p && (
          <>
            <button type="button" disabled={busy} onClick={onNewPlan} className={PRIMARY}>
              New plan
            </button>
            <button type="button" disabled={busy} onClick={() => onAnswer("light")} className={QUIET}>
              Light week
            </button>
          </>
        )}
        <button type="button" disabled={busy} onClick={() => onAnswer("keep")} className={QUIET}>
          Keep going
        </button>
      </div>
      {preview && p && (
        <Modal small title={p.name} onClose={() => setPreview(false)}>
          <div className="space-y-3">
            <p className="text-sm text-muted">{p.blurb}</p>
            <ul className="space-y-1 text-sm">
              {p.days.map((d, i) => (
                <li key={`${d}-${i}`}>{d}</li>
              ))}
            </ul>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setPreview(false);
                onTry(p.key);
              }}
              className={`${PRIMARY} w-full justify-center`}
            >
              Start {p.name}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

type TileIcon = (p: { className?: string }) => React.ReactNode;

/** End's square. */
function StopIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

/** The plan tile's actions (v0.786, option B): one row of accent-outlined
 *  buttons, the icon over the label. */
function TileButtons({ buttons }: { buttons: readonly (readonly [string, () => void, TileIcon])[] }) {
  return (
    <div className="flex gap-1.5">
      {buttons.map(([label, onClick, Icon]) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl border border-accent bg-surface py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-on-accent"
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </button>
      ))}
    </div>
  );
}

/** "Arms", "Arms and Core", "Arms, Core and Mobility". */
function listWords(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

const STRIP_COLOR: Record<StripDay["kind"], string> = {
  lift: "#4f46e5",
  core: "#d97706",
  iso: "#db2777",
  conditioning: "#c026d3",
  cardio: "#0ea5e9",
  other: "#9aa3ad",
  rest: "#cbd5e1",
  none: "transparent",
};
const STRIP_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The week at a glance (v0.747): a bar per weekday in its kind's colour and
 *  the day's main workout. */
export function WeekStrip({ days }: { days: StripDay[] }) {
  return (
    <div className="grid grid-cols-7 gap-0.5" role="list" aria-label="This plan's week">
      {days.map((d) => (
        <div key={d.day} role="listitem" className="min-w-0 text-center" aria-label={`${STRIP_DAY[d.day]}: ${d.label || "nothing"}`}>
          <span className="block text-[11px] text-muted">{STRIP_DAY[d.day]}</span>
          <span
            className={`my-1 block h-1.5 rounded-full ${d.kind === "none" ? "border border-hairline" : ""}`}
            style={{ background: STRIP_COLOR[d.kind] }}
          />
          <span className="block text-[10px] leading-tight hyphens-auto">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** The invite's three: easy starts. */

/** Kairos programs, My plans, or the household's plans. */
function Chooser({
  userId,
  choices,
  onRotation,
  hasRotation,
  onOwn,
  edited,
  onPick,
  onUsed,
}: {
  userId: string;
  choices: ProgramChoice[];
  onRotation?: () => void;
  hasRotation?: boolean;
  /** Build my own (v0.747): the plan page, no program. */
  onOwn?: () => void;
  edited: Set<string>;
  onPick: (key: string) => void;
  onUsed: () => void;
}) {
  const [tab, setTab] = useState<"programs" | "mine" | "household">("programs");
  const tabs = [
    ["programs", "Programs"],
    ["mine", "My plans"],
    ["household", "Household"],
  ] as const;
  return (
    <div className="space-y-4">
      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-full bg-ground p-1">
        {tabs.map(([k, label]) => (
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
      {tab === "programs" ? (
        <>
          <ProgramList choices={choices} edited={edited} onPick={onPick} />
          {onOwn && (
            <button
              type="button"
              onClick={onOwn}
              className="block w-full rounded-xl border border-dashed border-hairline bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="font-semibold">Build my own</span>
              <span className="mt-0.5 block text-sm text-muted">No program: pick each day yourself.</span>
            </button>
          )}
          {onRotation && (
            <button
              type="button"
              onClick={onRotation}
              className="block w-full rounded-xl border border-dashed border-hairline bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="font-semibold">{hasRotation ? "Your rolling plan" : "Rolling plan"}</span>
              <span className="mt-0.5 block text-sm text-muted">Workouts in a set order every few days, whatever the weekday.</span>
            </button>
          )}
        </>
      ) : (
        <PlanLibrary userId={userId} kind={tab} onUsed={onUsed} />
      )}
    </div>
  );
}

function ProgramList({
  choices,
  edited,
  onPick,
}: {
  choices: ProgramChoice[];
  /** Programs with the person's own version get a small tag (v0.666). */
  edited?: Set<string>;
  onPick: (key: string) => void;
}) {
  return (
    <div className="space-y-2">
      {choices.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => onPick(c.key)}
          className="block w-full rounded-xl border border-hairline bg-surface p-3 text-left transition-colors hover:border-accent"
        >
          <span className="flex items-baseline justify-between gap-2">
            <span className="flex items-center gap-2 font-semibold">
              {c.name}
              {edited?.has(c.key) && (
                <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase text-accent">Edited</span>
              )}
            </span>
            <span className="shrink-0 text-xs text-muted">
              {c.days.length} days · {c.weeks} weeks
            </span>
          </span>
          <span className="mt-0.5 block text-sm text-muted">{c.blurb}</span>
        </button>
      ))}
    </div>
  );
}


/**
 * What's next at the end of a cycle (v0.748): each main lift with the
 * suggested raise or "Same" (tap to change), Continue (the next cycle, every
 * other day as it is) or Switch program (0.905.1). When the cycle felt easy, a
 * harder program to preview.
 */
export function WhatsNext({
  active,
  busy,
  onClose,
  onContinue,
  onNewPlan,
  onTry,
  onSaveTest,
  onMaxTestWeek,
}: {
  active: ProgramInfo;
  busy: boolean;
  onClose: () => void;
  onContinue: (raises: Record<string, number>) => void;
  onNewPlan: () => void;
  /** Start the harder program (its setup). */
  onTry: (key: string) => void;
  /** The Max test week's results (v0.869): saves them, then the next program. */
  onSaveTest?: (use: Record<string, boolean>) => void;
  /** Set up the Max test week next (v0.869). */
  onMaxTestWeek?: () => void;
}) {
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(active.maxes.map((m) => [m.poolExerciseId, (active.check.find((c) => c.poolExerciseId === m.poolExerciseId)?.suggest ?? m.step) !== 0])),
  );
  const [preview, setPreview] = useState(false);
  const by = (id: string) => {
    const c = active.check.find((x) => x.poolExerciseId === id);
    const m = active.maxes.find((x) => x.poolExerciseId === id);
    // A raise, or a drop after a missed + set (v0.754).
    return c && c.suggest !== 0 ? c.suggest : (m?.step ?? 5);
  };
  const h = active.harder;
  // The Max test week (v0.869): its results, then a new program.
  if (active.maxTest) {
    return (
      <Modal title={`${active.name}: results`} onClose={onClose}>
        <MaxTestResults test={active.maxTest} busy={busy} onSave={(use) => onSaveTest?.(use)} />
      </Modal>
    );
  }
  return (
    <Modal title={`${active.name}: what\u2019s next?`} onClose={onClose}>
      <div className="space-y-4">
        {active.maxes.length > 0 && (
          <div className="divide-y divide-hairline">
            {active.maxes.map((m) => {
              const c = active.check.find((x) => x.poolExerciseId === m.poolExerciseId);
              const up = on[m.poolExerciseId];
              return (
                <div key={m.poolExerciseId} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{m.name}</span>
                    <span className="tabular block text-xs text-muted">
                      {c?.reason ? `${c.reason} \u00b7 ` : ""}
                      {m.weight} → {up ? m.weight + by(m.poolExerciseId) : m.weight}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={up}
                    onClick={() => setOn((o) => ({ ...o, [m.poolExerciseId]: !o[m.poolExerciseId] }))}
                    className={`inline-flex h-8 min-w-[3.5rem] items-center justify-center rounded-full border px-3 text-sm font-semibold ${
                      !up
                        ? "border-hairline bg-surface text-ink"
                        : by(m.poolExerciseId) < 0
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-emerald-600 bg-emerald-600 text-white"
                    }`}
                  >
                    {up ? (by(m.poolExerciseId) < 0 ? `−${-by(m.poolExerciseId)}` : `+${by(m.poolExerciseId)}`) : "Same"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {h && (
          <div className="rounded-xl border border-hairline bg-surface p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">Try {h.name}?</span>
              <span className="text-xs text-muted">
                {h.days.length} days · {h.weeks} weeks
              </span>
            </div>
            <button type="button" onClick={() => setPreview(true)} className={`${QUIET} mt-2`}>
              Preview
            </button>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onContinue(Object.fromEntries(active.maxes.map((m) => [m.poolExerciseId, on[m.poolExerciseId] ? by(m.poolExerciseId) : 0])))}
            className={`${PRIMARY} justify-center`}
          >
            Continue {active.name} · cycle {active.cycle + 1}
          </button>
          {onMaxTestWeek && (
            <button type="button" onClick={onMaxTestWeek} className={`${QUIET} justify-center`}>
              Max test week · find your 1-rep maxes
            </button>
          )}
          {onMaxTestWeek && active.seventh === "test" && (
            <p className="text-xs text-muted">You just tested your training maxes. A deload week first usually gives better numbers.</p>
          )}
          <button type="button" onClick={onNewPlan} className={`${QUIET} justify-center`}>
            Switch program
          </button>
        </div>
      </div>
      {preview && h && (
        <Modal small title={h.name} onClose={() => setPreview(false)}>
          <div className="space-y-3">
            <p className="text-sm text-muted">{h.blurb}</p>
            <ul className="space-y-1 text-sm">
              {h.days.map((d, i) => (
                <li key={`${d}-${i}`}>{d}</li>
              ))}
            </ul>
            <button type="button" onClick={() => onTry(h.key)} className={`${PRIMARY} w-full justify-center`}>
              Start {h.name}
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}

/**
 * Plan what's next (v0.875), from the cycle's last week: continue (raises are
 * still confirmed when it ends), the Max test week, or another program, set
 * up now and started the day after. The 7th week as a test before a Max test
 * week gets a note and a one-tap deload; it never blocks.
 */
function PlanNext({
  active,
  busy,
  onClose,
  onContinue,
  onClear,
  onDeload,
  onMaxTestWeek,
  onSwitch,
  onLifts,
}: {
  active: ProgramInfo;
  busy: boolean;
  onClose: () => void;
  onContinue: () => void;
  onClear: () => void;
  onDeload: () => void;
  onMaxTestWeek: () => void;
  onSwitch: () => void;
  /** Next cycle's companion lifts (0.879.0); unset when the program has none. */
  onLifts?: () => void;
}) {
  const ends = active.endsOn ?? "";
  const n = active.next;
  const changed = n?.kind === "continue" ? Object.keys(n.lifts?.picks ?? {}).length : 0;
  return (
    <Modal small title={`After ${active.name}`} onClose={onClose}>
      <p className="text-sm text-muted">{`Ends ${dayDate(ends)}. What you pick starts ${dayDate(dayAfter(ends))}.`}</p>
      <div className="flex flex-col gap-2">
        <PlanOption
          busy={busy}
          on={n?.kind === "continue"}
          title={`Continue \u00b7 cycle ${active.cycle + 1}`}
          sub="Raises are confirmed when this cycle ends"
          onClick={onContinue}
        />
        {onLifts && (
          <p className="-mt-1 px-1 text-xs text-muted">
            {changed > 0 ? `${changed} ${changed === 1 ? "lift" : "lifts"} changed · ` : ""}
            <button type="button" disabled={busy} onClick={onLifts} className="font-semibold text-accent hover:underline">
              Change lifts
            </button>
          </p>
        )}
        <PlanOption
          busy={busy}
          on={n?.key === "max-test"}
          title="Max test week"
          sub="Find your 1-rep maxes, then pick a program"
          onClick={onMaxTestWeek}
        />
        {active.seventh === "test" && (
          <div className="rounded-xl border border-hairline p-3 text-xs text-muted">
            Your 7th week is a test. A deload before maxing usually gives better numbers.
            <button type="button" disabled={busy} onClick={onDeload} className="mt-1 block font-semibold text-accent hover:underline">
              Make it a deload
            </button>
          </div>
        )}
        <PlanOption
          busy={busy}
          on={n?.kind === "switch" && n.key !== "max-test"}
          title={n?.kind === "switch" && n.key !== "max-test" ? n.name : "Switch program"}
          sub="Set it up now; it starts by itself"
          onClick={onSwitch}
        />
        {n && (
          <button type="button" disabled={busy} onClick={onClear} className="mt-1 text-sm font-semibold text-muted hover:text-ink">
            Clear the plan
          </button>
        )}
      </div>
    </Modal>
  );
}

/**
 * Next cycle's companion lifts (0.879.0): each companion slot with the same
 * choices as the setup, main lifts shown but fixed. Saved as the plan to
 * continue; they go into the plan when this cycle ends.
 */
function NextLifts({
  active,
  choice,
  setup,
  busy,
  onBack,
  onClose,
  onSave,
}: {
  active: ProgramInfo;
  choice: ProgramChoice | undefined;
  setup: CurrentSetup;
  busy: boolean;
  onBack: () => void;
  onClose: () => void;
  onSave: (lifts: { picks: Record<string, string>; schemes?: Record<string, string> } | undefined) => void;
}) {
  const had = active.next?.kind === "continue" ? active.next.lifts : undefined;
  const [picks, setPicks] = useState<Record<string, string>>(had?.picks ?? {});
  const [schemes, setSchemes] = useState<Record<string, string>>(had?.schemes ?? {});
  if (!choice) return null;
  const starts = active.endsOn ? dayDate(dayAfter(active.endsOn)) : "";
  const name = (r: ProgramChoice["days"][number]["roles"][number], id: string | null) =>
    (id && r.options.find((o) => o.id === id)?.name) || "";
  const changed = Object.keys(picks).filter((k) => picks[k] !== setup.picks[k] || schemes[k] !== undefined);
  return (
    <Modal title={`Lifts for cycle ${active.cycle + 1}`} onClose={onClose} onBack={onBack}>
      <div className="space-y-5">
        <p className="text-sm text-muted">{`Main lifts and training maxes stay. Changes start ${starts}.`}</p>
        {choice.days
          .map((d, i) => [d, i] as const)
          .filter(([, i]) => setup.days[i] !== undefined)
          .sort((a, b) => setup.days[a[1]] - setup.days[b[1]] || a[1] - b[1])
          .map(([d, i]) => {
            const mains = d.roles.filter((r) => r.main && setup.picks[`${i}:${r.key}`]);
            const companions = d.roles.filter((r) => !r.main && setup.picks[`${i}:${r.key}`]);
            if (companions.length === 0) return null;
            return (
              <div key={`${d.name}-${i}`} className="space-y-2">
                <p className="text-sm font-semibold">
                  {d.name} · {WEEKDAYS[setup.days[i]]}
                </p>
                {mains.map((r) => (
                  <p key={r.key} className="text-sm text-muted">
                    {`Main: ${name(r, setup.picks[`${i}:${r.key}`])}`}
                  </p>
                ))}
                {companions.map((r) => {
                  const k = `${i}:${r.key}`;
                  const now = setup.picks[k] as string;
                  const value = picks[k] ?? now;
                  const isChanged = changed.includes(k);
                  return (
                    <CompanionRow
                      key={k}
                      label={isChanged ? `${r.label} · changed` : r.label}
                      options={r.options}
                      value={value}
                      scheme={schemes[k] ?? setup.schemes[k] ?? r.scheme}
                      onPick={(id) =>
                        setPicks((p) => {
                          const n = { ...p };
                          if (!id || (id === now && schemes[k] === undefined)) delete n[k];
                          else n[k] = id;
                          return n;
                        })
                      }
                      onScheme={(sc) => {
                        setSchemes((x) => {
                          const n = { ...x };
                          if (sc === (setup.schemes[k] ?? r.scheme)) delete n[k];
                          else n[k] = sc;
                          return n;
                        });
                        setPicks((p) => (p[k] ? p : { ...p, [k]: value }));
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        <div className="flex gap-2">
          <button type="button" disabled={busy} onClick={() => onSave(undefined)} className={`${QUIET} flex-1 justify-center`}>
            Keep as is
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              const keep = Object.fromEntries(Object.entries(picks).filter(([k]) => changed.includes(k)));
              const sc = Object.fromEntries(Object.entries(schemes).filter(([k]) => keep[k]));
              onSave(Object.keys(keep).length ? { picks: keep, ...(Object.keys(sc).length ? { schemes: sc } : {}) } : undefined);
            }}
            className={`${PRIMARY} flex-1 justify-center`}
          >
            {`Save for cycle ${active.cycle + 1}`}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** One choice in Plan what's next: a card, outlined in the accent when it's the plan. */
function PlanOption({ busy, on, title, sub, onClick }: { busy: boolean; on: boolean; title: string; sub: string; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={on}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors disabled:opacity-40 ${
        on ? "border-accent bg-accent/5" : "border-hairline bg-surface hover:border-accent"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
      {on ? <span className="text-xs font-semibold text-accent">Planned</span> : <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" />}
    </button>
  );
}

type Added = { n: number; day: number; poolExerciseId: string; scheme: string };
type SetupInput = Omit<StartProgramInput, "key">;

const STEPS = ["Days", "Other days", "Lifts", "Warm-up", "Cardio", "Finishers", "Lift more", "Maxes", "Review"] as const;
// A new program (v0.866): "Weights" in place of "Maxes", every lift's week 1.
/** The plan-wide steps, left to the first program when another runs beside it (v0.749). */
const PLAN_WIDE: readonly string[] = ["Other days", "Warm-up", "Cardio", "Finishers"];
const COMPANION_SCHEMES = SCHEME_CHOICES.filter((c) => c.key !== "wave");

/** What a main lift's tag says: 5/3/1, or Waves for wave loading. */
const mainTag = (key: string) => (key.startsWith("wendler") ? "5/3/1" : key === "wave-loading" ? "Waves" : key === "max-test" ? "Test" : "Main");

/**
 * Setting a program up, a step at a time: a weekday for each program day (two
 * may share one), the lifts (main lifts, then companion lifts with their own
 * sets, which can be swapped, removed or added to), extras (warm-up, cardio
 * and conditioning days, starting from the plan you have), and training maxes
 * (90% of the heaviest you've logged, editable; blank finds them the first week).
 */
/** A program set up by blocks (Odd squad, v0.732) opens the block builder. */
function ProgramSetup(props: Parameters<typeof ProgramSetupSteps>[0]) {
  return props.program.builder ? <BlockBuilder {...props} /> : <ProgramSetupSteps {...props} />;
}

function ProgramSetupSteps({
  program,
  current,
  warmups,
  busy,
  initial,
  nextMaxes,
  fromVersion = false,
  editMode = false,
  otherDays,
  partDays,
  presetDays,
  alongside = false,
  userId,
  onBack,
  onClose,
  onStart,
  planMode = false,
}: {
  /** Planned to start when the running cycle ends (v0.875): "Plan it". */
  planMode?: boolean;
  /** Opens each other day's window (v0.753). */
  userId?: string;
  /** Beside the running program (v0.749): its own days, lifts and maxes only. */
  alongside?: boolean;
  program: ProgramChoice;
  current: CurrentExtras;
  warmups: WarmupRoutine[];
  /** Changing the running program from the plan page (v0.747): "Save changes". */
  editMode?: boolean;
  /** What each weekday holds now, Sunday first (v0.748): the other days start
   *  from it (the same program). */
  otherDays?: string[];
  /** Each weekday without any program's entries (v0.846): a new program's
   *  other days start from these, so the rest of the plan is kept. */
  partDays?: string[];
  /** Build my plan (v0.846): the program's weekdays, already placed. Days,
   *  Other days, Cardio and Finishers are skipped; the plan's parts are
   *  written after it starts. */
  presetDays?: number[];
  busy: boolean;
  /** Open on the running program's plan (the next cycle, with changes). */
  initial?: CurrentSetup;
  /** The next cycle's training maxes: the Maxes step edits these directly. */
  nextMaxes?: Record<string, number>;
  /** Started from the person's own version (v0.666): its training maxes, and
   *  90% of the best logged for a lift it has none for. */
  fromVersion?: boolean;
  onBack?: () => void;
  onClose: () => void;
  onStart: (input: SetupInput) => void;
}) {
  const [step, setStep] = useState(0);
  // A new program, not the running one again (v0.866): the Weights step.
  const newStart = (!nextMaxes || fromVersion) && !!userId;
  const steps: readonly string[] = (
    presetDays
      ? STEPS.filter((x) => x !== "Days" && x !== "Other days" && x !== "Cardio" && x !== "Finishers")
      : alongside
        ? STEPS.filter((x) => !PLAN_WIDE.includes(x))
        : STEPS
  )
    // USMC HITT (v0.902): the cards are the lifts, warm-up and finishers.
    .filter((x) => !program.hitt || !["Lifts", "Warm-up", "Finishers", "Maxes"].includes(x))
    // Lift more (0.909.0): the extra-lifts lists for the groups it trains.
    .filter((x) => x !== "Lift more" || (!!userId && !!program.liftGroups?.length && !alongside))
    .map((x) => (x === "Maxes" && newStart ? "Weights" : x));
  const cur = steps[step];
  const [days, setDays] = useState<number[]>(presetDays ?? initial?.days ?? program.defaultDays);
  // The Max test week (v0.869): days whose lift sits the week out. They hold
  // nothing; sent on a tested day's weekday, as the server keeps them.
  const [skip, setSkip] = useState<Set<number>>(() => new Set());
  const liveDays = days.filter((_, i) => !skip.has(i));
  const firstLive = days.findIndex((_, i) => !skip.has(i));
  const sentDays = days.map((d, i) => (skip.has(i) ? days[firstLive] : d));
  const sentPicks = (p: Record<string, string | null>) =>
    Object.fromEntries(Object.entries(p).map(([k, v]) => [k, removed.has(k) || skip.has(Number(k.split(":")[0])) ? null : v]));
  const [picks, setPicks] = useState<Record<string, string | null>>(() => {
    if (initial) return { ...initial.picks };
    const out: Record<string, string | null> = {};
    program.days.forEach((d, i) => d.roles.forEach((r) => (out[`${i}:${r.key}`] = r.defaultId)));
    return out;
  });
  const [removed, setRemoved] = useState<Set<string>>(() => new Set(initial?.removed ?? []));
  const [schemes, setSchemes] = useState<Record<string, string>>(() => ({ ...(initial?.schemes ?? {}) }));
  const [added, setAdded] = useState<Added[]>(() =>
    (initial?.added ?? []).map((a, n) => ({
      n: n + 1,
      day: a.day,
      poolExerciseId: a.poolExerciseId,
      scheme: a.scheme ?? "",
    })),
  );
  // "none", "" (just a check) or a routine; starts from the plan's own (v0.622).
  const [warmup, setWarmup] = useState<string>(current.warmup ? (current.warmupRoutine ?? "") : "");
  // Days whose warm-up matches the day instead (0.909.0).
  const [matchDays, setMatchDays] = useState<number[]>(current.warmupMatchDays ?? []);
  const [cardio, setCardio] = useState<number[] | null>(null);
  // A program that suggests conditioning days (Operator, v0.899) starts with them when the plan has none.
  const [conditioning, setConditioning] = useState<number[]>(
    // A new program starts from its own suggestion (0.911.0), not the old plan's.
    !newStart && current.conditioningDays.length ? current.conditioningDays : (program.conditioningDays ?? []),
  );
  const [other, setOther] = useState<Record<number, string>>(() =>
    presetDays ? {} : editMode ? startOther(otherDays, true) : partDays ? startOther(partDays, true) : startOther(otherDays, false),
  );
  // The days that get a warm-up (0.909.1), as the server does: the
  // program's days, and other days with work (core, arms, holds, strength,
  // as it is). The warm-up step's "Match the day instead" lists them all.
  const warmDays = [
    ...[...days.entries()].filter(([i]) => !skip.has(i)).map(([i, d]) => ({ day: d, label: `${WEEKDAYS[d]} · ${program.days[i]?.name ?? ""}` })),
    ...Object.entries(other)
      .map(([k, v]) => [Number(k), v] as const)
      .filter(([d, v]) => !days.includes(d) && otherItems(v).some((x) => /^(core|arms|iso|custom|strength:)/.test(splitOther(x).kind)))
      .map(([d, v]) => ({ day: d, label: `${WEEKDAYS[d]} · ${otherWords(v)}` })),
  ]
    .filter((w, i, a) => a.findIndex((x) => x.day === w.day) === i)
    .sort((a, b) => a.day - b.day);
  // Finishers after the lifts (v0.754), by weekday; the running program's own when changing it.
  // A new program starts from the plan's finishers (v0.866), moved to its days.
  const [finishers, setFinishers] = useState<Record<number, string>>(() =>
    initial?.finishers ? { ...initial.finishers } : alongside ? {} : carryFinishers(current.finishers, presetDays ?? program.defaultDays),
  );
  // The Weights step (v0.866): numbers changed there, and what it showed.
  const [maxOver, setMaxOver] = useState<Record<string, number>>(() => (fromVersion && nextMaxes ? { ...nextMaxes } : {}));
  const [startOver, setStartOver] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState<StartDay[] | null>(null);
  const [maxText, setMaxText] = useState<Record<string, string>>({});
  const [tmHelp, setTmHelp] = useState(false);

  // Every movement any slot offers, for "Add exercise".
  const allOptions = useMemo(() => {
    const m = new Map<
      string,
      { id: string; name: string; best: number | null; timed?: boolean; about?: string | null }
    >();
    program.days.forEach((d) => d.roles.forEach((r) => r.options.forEach((o) => m.set(o.id, o))));
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [program]);
  const bestOf = (id: string) => allOptions.find((o) => o.id === id)?.best ?? null;

  const rowDays = [...new Set(program.days.flatMap((d, i) => (d.row ? [days[i]] : [])))];
  // A program that suggests easy-cardio days (Operator, v0.900) starts with them when the plan has none.
  // A new program starts from its own suggestion (0.911.0), not the old plan's.
  const startCardio = !newStart && current.cardioDays.length ? current.cardioDays : (program.cardioDays ?? []);
  const cardioDays = cardio ?? [...new Set([...startCardio, ...rowDays])].sort();

  const mains = useMemo(() => {
    const seen = new Map<string, string>();
    program.days.forEach((d, i) =>
      d.roles
        .filter((r) => r.main)
        .forEach((r) => {
          const id = picks[`${i}:${r.key}`];
          const name = r.options.find((o) => o.id === id)?.name;
          if (id && name && !seen.has(id)) seen.set(id, name);
        }),
    );
    return [...seen.entries()];
  }, [program, picks]);
  // BBB's 5 × 10 lifts (0.915.0): [lift, name, the main lift it follows].
  const supps = useMemo(() => {
    const out: [string, string, string][] = [];
    program.days.forEach((d, i) =>
      d.roles
        .filter((r) => r.main && r.suppOptions)
        .forEach((r) => {
          const k = `${i}:${r.key}`;
          const id = picks[`${k}:supp`];
          const main = picks[k];
          const name = r.suppOptions!.find((o) => o.id === id)?.name;
          if (id && main && name && id !== main && !out.some((x) => x[0] === id)) out.push([id, name, main]);
        }),
    );
    return out;
  }, [program, picks]);
  // The max asked for is your best (pre-filled from what you've logged); the
  // training max is 90% of it, shown under the field (v0.621).
  // The next cycle: the field is the training max itself, already raised.
  const maxFor = (id: string): string => {
    if (maxText[id] != null) return maxText[id];
    // A 5 × 10 lift new to this setup: 85% of its main lift's training max.
    const supp = supps.find((x) => x[0] === id);
    if (supp && !nextMaxes?.[id]) {
      const tm = tmOf(supp[2]);
      return tm ? String(roundLoad(tm * SUPP_OF_MAIN, "lb")) : "";
    }
    if (nextMaxes) {
      if (nextMaxes[id]) return String(nextMaxes[id]);
      const best = fromVersion ? bestOf(id) : null;
      return best ? String(roundLoad(best * 0.9, "lb")) : "";
    }
    const best = bestOf(id);
    return best ? String(best) : "";
  };
  function tmOf(id: string): number | null {
    const n = Number(maxFor(id));
    if (!Number.isFinite(n) || n <= 0) return null;
    // A 5 × 10 lift's field is its training max itself.
    return nextMaxes || supps.some((x) => x[0] === id) ? n : roundLoad(n * 0.9, "lb");
  }


  const startNow = () => {
    const maxes: Record<string, number> = {};
    // A new program (v0.866): what the Weights step showed; with no preview the
    // server works them out the same way.
    const shown = newStart && preview ? startNumbers(preview) : null;
    if (newStart) Object.assign(maxes, shown?.maxes ?? maxOver);
    else
      for (const [id] of [...mains, ...supps]) {
        const tm = tmOf(id);
        if (tm) maxes[id] = tm;
      }
    onStart({
      days: sentDays,
      picks: sentPicks(picks),
      tops: {},
      maxes,
      ...(newStart ? { startWeights: { ...(shown?.startWeights ?? {}), ...startOver } } : {}),
      schemes,
      added: added
        .filter((a) => a.poolExerciseId && !skip.has(a.day))
        .map((a) => ({
          day: a.day,
          poolExerciseId: a.poolExerciseId,
          scheme: a.scheme || null,
        })),
      warmup: warmup !== "none",
      ...(warmup !== "none" ? { warmupRoutine: warmup } : {}),
      ...(warmup !== "none" && warmup !== "match" ? { warmupMatchDays: matchDays.filter((d) => warmDays.some((w) => w.day === d)) } : {}),
      ...otherPayload(liveDays, other, cardioDays, conditioning),
      ...(alongside ? {} : { finishers: Object.fromEntries([...new Set(liveDays)].map((d) => [String(d), finishers[d] ?? "none"])) }),
    });
  };

  // The week before Start (v0.748).
  const review = WEEK_ORDER.map((d) => {
    const parts: string[] = [];
    const prog = program.days.filter((_, i) => days[i] === d && !skip.has(i)).map((x) => x.name);
    // A day can hold several adds (0.905).
    const kinds = otherItems(other[d] ?? "skip").map((x) => splitOther(x).kind);
    const k = kinds[0] ?? "skip";
    const work = prog.length > 0 || (k !== "rest" && k !== "skip");
    if (warmup !== "none" && work && kinds.some((x) => x !== "mobility" && x !== "stretching")) parts.push("Warm-up");
    parts.push(...prog);
    const fin = prog.length ? splitOther(finishers[d] ?? "none").kind : "none";
    if (fin !== "none") parts.push(FINISH_LABEL[fin] ?? fin);
    if (!prog.length) for (const x of kinds) if (x !== "skip" && x !== "cardio" && x !== "conditioning") parts.push(otherWords(x));
    const p = otherPayload(liveDays, other, cardioDays, conditioning);
    if (p.cardioDays.includes(d)) parts.push("Cardio");
    if (p.conditioningDays.includes(d)) parts.push("Conditioning");
    return { day: d, parts };
  });



  return (
    <Modal title={program.name} onClose={onClose} onBack={step > 0 ? () => setStep(step - 1) : onBack}>
      <div className="space-y-4">
        <StepHeader steps={steps} step={step} />

        {cur === "Days" && (
          <div className="space-y-4">
            <p className="text-sm text-muted">{program.blurb}</p>
            {/* USMC HITT (v0.902): the gear its cards call for. */}
            {program.gear && program.gear.some((g) => !g.have) && (
              <div className="rounded-xl border border-hairline bg-surface px-4 py-3 text-sm">
                <p className="font-semibold">Gear you don&rsquo;t have yet</p>
                <p className="mt-1">{program.gear.filter((g) => !g.have).map((g) => g.label).join(", ")}</p>
                <p className="mt-1 text-muted">Stand-ins until you add them on the Equipment page.</p>
              </div>
            )}
            {program.days.map((d, i) => (
              <div key={`${d.name}-${i}`} className="space-y-1.5">
                <p className="text-sm font-semibold">{d.name}</p>
                {!skip.has(i) && (
                  <DayChips
                    label={d.name}
                    value={[days[i]]}
                    onToggle={(w) => setDays((cur) => cur.map((x, k) => (k === i ? w : x)))}
                  />
                )}
                {program.maxTest && (
                  <button
                    type="button"
                    aria-pressed={skip.has(i)}
                    disabled={!skip.has(i) && liveDays.length <= 1}
                    onClick={() =>
                      setSkip((s) => {
                        const n = new Set(s);
                        if (n.has(i)) n.delete(i);
                        else n.add(i);
                        return n;
                      })
                    }
                    className={`${QUIET} text-xs`}
                  >
                    {skip.has(i) ? "Skipped this week · add it back" : "Skip this test"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {cur === "Other days" && (
          <OtherDaysStep
            programDays={liveDays}
            other={other}
            had={editMode ? otherDays : undefined}
            userId={userId}
            onChange={(d, k) => setOther((o) => ({ ...o, [d]: k }))}
          />
        )}

        {cur === "Lifts" && (
          <div className="space-y-5">
            {/* In weekday order, whatever order the program lists its days (v0.624). */}
            {program.days
              .map((d, i) => [d, i] as const)
              .filter(([, i]) => !skip.has(i))
              .sort((a, b) => days[a[1]] - days[b[1]] || a[1] - b[1])
              .map(([d, i]) => {
                const roles = d.roles.filter((r) => !removed.has(`${i}:${r.key}`));
                const mainsHere = roles.filter((r) => r.main);
                const companions = roles.filter((r) => !r.main);
                const extras = added.filter((a) => a.day === i);
                return (
                  <div key={`${d.name}-${i}`} className="space-y-2">
                    <p className="text-sm font-semibold">
                      {d.name} · {WEEKDAYS[days[i]]}
                    </p>
                    {mainsHere.map((r) => {
                      const k = `${i}:${r.key}`;
                      return (
                        <div key={k} className="flex items-center gap-2">
                          <span className="w-14 shrink-0 rounded-full bg-accent/10 px-2 py-1 text-center text-xs font-semibold text-accent">
                            {mainTag(program.key)}
                          </span>
                          <Select
                            aria-label={r.label}
                            value={picks[k] ?? ""}
                            onChange={(e) =>
                              setPicks((p) => ({
                                ...p,
                                [k]: e.target.value || null,
                              }))
                            }
                            className={`${SELECT} flex-1`}
                          >
                            <option value="">{r.label}: choose</option>
                            {r.options.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.name}
                              </option>
                            ))}
                          </Select>
                          <PickedInfo options={r.options} value={picks[k] ?? ""} />
                        </div>
                      );
                    })}
                    {/* BBB's 5 × 10 (0.915.0): the same lift, or another as a variation. */}
                    {mainsHere
                      .filter((r) => r.suppOptions && picks[`${i}:${r.key}`])
                      .map((r) => {
                        const k = `${i}:${r.key}:supp`;
                        const main = picks[`${i}:${r.key}`];
                        const v = picks[k] && picks[k] !== main ? picks[k]! : "";
                        return (
                          <div key={k}>
                            <div className="flex items-center gap-2">
                              <span className="w-14 shrink-0 rounded-full bg-ink/5 px-2 py-1 text-center text-xs font-semibold text-muted">5 × 10</span>
                              <Select
                                aria-label={`${r.label} 5 × 10 with`}
                                value={v}
                                onChange={(e) => setPicks((p) => ({ ...p, [k]: e.target.value || null }))}
                                className={`${SELECT} flex-1`}
                              >
                                <option value="">Same lift</option>
                                {r.suppOptions!
                                  .filter((o) => o.id !== main)
                                  .map((o) => (
                                    <option key={o.id} value={o.id}>
                                      {o.name}
                                    </option>
                                  ))}
                              </Select>
                            </div>
                            {v && <p className="mt-1 pl-16 text-xs text-muted">Variation · Wendler does the 5 × 10 with the same lift</p>}
                          </div>
                        );
                      })}
                    {(companions.length > 0 || extras.length > 0) && (
                      <p className="pt-1 text-xs font-semibold text-muted">Companion exercises</p>
                    )}
                    {companions.map((r) => {
                      const k = `${i}:${r.key}`;
                      const scheme = schemes[k] ?? r.scheme;
                      return (
                        <CompanionRow
                          key={k}
                          label={r.label}
                          options={r.options}
                          value={picks[k] ?? ""}
                          scheme={scheme}
                          onPick={(id) => setPicks((p) => ({ ...p, [k]: id || null }))}
                          onScheme={(s) => setSchemes((x) => ({ ...x, [k]: s }))}
                          onRemove={() => setRemoved((x) => new Set(x).add(k))}
                        />
                      );
                    })}
                    {extras.map((a) => (
                      <CompanionRow
                        key={`add-${a.n}`}
                        label="Added exercise"
                        options={allOptions}
                        value={a.poolExerciseId}
                        scheme={a.scheme}
                        onPick={(id) => setAdded((x) => x.map((y) => (y.n === a.n ? { ...y, poolExerciseId: id } : y)))}
                        onScheme={(s) => setAdded((x) => x.map((y) => (y.n === a.n ? { ...y, scheme: s } : y)))}
                        onRemove={() => setAdded((x) => x.filter((y) => y.n !== a.n))}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setAdded((x) => [
                          ...x,
                          {
                            n: Date.now() + x.length,
                            day: i,
                            poolExerciseId: "",
                            scheme: "range:3x8-12",
                          },
                        ])
                      }
                      className="text-sm font-semibold text-accent"
                    >
                      + Add exercise
                    </button>
                  </div>
                );
              })}
          </div>
        )}

        {cur === "Warm-up" && (
          <WarmupStep
            warmups={warmups}
            warmup={warmup}
            onWarmup={setWarmup}
            days={warmDays}
            matchDays={matchDays}
            onMatchDays={setMatchDays}
          />
        )}
        {cur === "Lift more" && userId && <ExtraLiftsCard userId={userId} groups={program.liftGroups} titled={false} />}
        {cur === "Cardio" && <CardioStep days={cardioDays} onDays={setCardio} />}
        {cur === "Finishers" && (
          <FinishersStep
            days={conditioning}
            onDays={setConditioning}
            userId={userId}
            liftDays={WEEK_ORDER.flatMap((d) => {
              const names = program.days.filter((_, i) => days[i] === d && !skip.has(i)).map((x) => x.name);
              return names.length ? [{ day: d, name: names.join(" + ") }] : [];
            })}
            finishers={finishers}
            onFinisher={(d, v) => setFinishers((f) => ({ ...f, [d]: v }))}
          />
        )}
        {cur === "Review" && <ReviewWeek days={review} />}

        {cur === "Weights" && userId && (
          <StartWeightsStep
            userId={userId}
            input={{
              key: program.key,
              days: sentDays,
              picks: sentPicks(picks),
              schemes,
              added: added.filter((a) => a.poolExerciseId && !skip.has(a.day)).map((a) => ({ day: a.day, poolExerciseId: a.poolExerciseId, scheme: a.scheme || null })),
            }}
            maxOver={maxOver}
            startOver={startOver}
            onMax={(id, v) =>
              setMaxOver((m) => {
                const n = { ...m };
                if (v == null) delete n[id];
                else n[id] = v;
                return n;
              })
            }
            onStart={(id, v) =>
              setStartOver((m) => {
                const n = { ...m };
                if (v == null) delete n[id];
                else n[id] = v;
                return n;
              })
            }
            onPreview={setPreview}
          />
        )}
        {cur === "Maxes" && (
          <div className="space-y-3">
            {mains.length === 0 ? (
              <p className="text-sm text-muted">No main lifts.</p>
            ) : (
              <div className="divide-y divide-hairline">
                {mains.map(([id, name]) => (
                  <label key={id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{name}</span>
                      {bestOf(id) != null && (
                        <span className="tabular block text-xs text-muted">Best {bestOf(id)}</span>
                      )}
                    </span>
                    <span className="flex flex-col items-end">
                      <input
                        aria-label={nextMaxes ? `${name} training max` : `${name} max`}
                        inputMode="decimal"
                        value={maxFor(id)}
                        onChange={(e) => setMaxText((t) => ({ ...t, [id]: e.target.value }))}
                        className="tabular h-10 w-20 rounded-lg border border-hairline bg-surface px-2 text-right text-sm outline-none focus:border-accent"
                      />
                      {nextMaxes ? (
                        <span className="mt-0.5 text-xs text-muted">Training max</span>
                      ) : (
                        tmOf(id) != null && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setTmHelp(true);
                            }}
                            className="tabular mt-0.5 inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
                          >
                            Training max {tmOf(id)}
                            <InfoIcon className="h-3.5 w-3.5" />
                          </button>
                        )
                      )}
                    </span>
                  </label>
                ))}
                {/* The 5 × 10 lifts' own training maxes (0.915.0). */}
                {supps.map(([id, name, of]) => (
                  <label key={id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{name}</span>
                      <span className="block text-xs text-muted">For the 5 × 10 · moves with {mains.find((m) => m[0] === of)?.[1] ?? "its main lift"}</span>
                    </span>
                    <span className="flex flex-col items-end">
                      <input
                        aria-label={`${name} training max`}
                        inputMode="decimal"
                        value={maxFor(id)}
                        onChange={(e) => setMaxText((t) => ({ ...t, [id]: e.target.value }))}
                        className="tabular h-10 w-20 rounded-lg border border-hairline bg-surface px-2 text-right text-sm outline-none focus:border-accent"
                      />
                      <span className="mt-0.5 text-xs text-muted">Training max</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <StepBar
          step={step}
          steps={steps}
          onStep={setStep}
          last={{
            label: busy
              ? planMode
                ? "Saving…"
                : "Starting…"
              : planMode
                ? "Plan it"
                : editMode
                  ? "Save changes"
                  : nextMaxes && !fromVersion
                    ? "Start next cycle"
                    : "Start program",
            busy,
            onClick: startNow,
          }}
        />
      </div>
      {tmHelp && (
        <Modal small title="Training max" onClose={() => setTmHelp(false)}>
          <p className="text-sm">
            The program works from 90% of your max, its training max. Every set is a share of it (65%, 75%, 85%…), which
            keeps the weights ones you can lift well and leaves room to keep going up. Enter your best; the app does the
            rest.
          </p>
        </Modal>
      )}
    </Modal>
  );
}

/** ⓘ for the movement chosen in a select: its how-to and "Watch how" (v0.626).
 *  Keeps its place when nothing is chosen, so rows line up. */
function PickedInfo({
  options,
  value,
}: {
  options: { id: string; name: string; about?: string | null }[];
  value: string;
}) {
  const o = options.find((x) => x.id === value);
  return o ? <MovementInfo name={o.name} about={o.about} /> : <span className="w-7 shrink-0" aria-hidden />;
}

/** A companion lift: its movement, its sets, and remove. */
function CompanionRow({
  label,
  options,
  value,
  scheme,
  onPick,
  onScheme,
  onRemove,
}: {
  label: string;
  options: { id: string; name: string; timed?: boolean; add?: boolean; about?: string | null }[];
  value: string;
  scheme: string;
  onPick: (id: string) => void;
  onScheme: (s: string) => void;
  /** Unset (next cycle's lifts, 0.879.0): a slot can't be left out there. */
  onRemove?: () => void;
}) {
  const schemeOptions = COMPANION_SCHEMES.some((c) => c.key === scheme)
    ? COMPANION_SCHEMES
    : [{ key: scheme, label: schemeText(scheme) }, ...COMPANION_SCHEMES];
  const timed = options.find((o) => o.id === value)?.timed;
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <div className="flex items-center gap-2">
        <Select
          aria-label={label}
          value={value}
          onChange={(e) => onPick(e.target.value)}
          className={`${SELECT} flex-1`}
        >
          <option value="">Choose</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.add ? `${o.name} · new` : o.name}
            </option>
          ))}
        </Select>
        <PickedInfo options={options} value={value} />
        {timed ? (
          <span className="flex h-10 w-[7.5rem] shrink-0 items-center rounded-lg border border-hairline px-3 text-sm text-muted">
            Time
          </span>
        ) : (
          <Select
            aria-label={`${label} sets`}
            value={scheme}
            onChange={(e) => onScheme(e.target.value)}
            className={`${SELECT} w-[7.5rem] shrink-0`}
          >
            {schemeOptions.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </Select>
        )}
        {onRemove && (
          <button
            type="button"
            aria-label={`Remove ${label}`}
            onClick={onRemove}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

/** "same:5x15" → "5 × 15". */
function schemeText(key: string): string {
  const s = parseScheme(key);
  return s ? schemeLabel(s) : key;
}

/**
 * The program on the plan page (v0.747): its week, training maxes and
 * "Change movements", which opens its setup on the plan as it is and saves in
 * place (same week). The one way to change a program's movements, Odd squad
 * included.
 */
export function ProgramSection({ userId, onChanged }: { userId: string; onChanged?: () => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const reload = () =>
    loadProgramsFor(userId)
      .then(setData)
      .catch(() => {});
  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
  if (!data?.active) return null;
  const list = [
    { info: data.active, setup: data.setup ?? null, alongside: false },
    ...(data.also ?? []).map((x) => ({ info: x as ProgramInfo, setup: x.setup, alongside: true })),
  ];
  const opened = list.find((x) => x.info.id === open);
  const p = opened?.setup ? data.choices.find((c) => c.key === opened.setup!.key) : undefined;
  return (
    <div className="space-y-3">
      {list.map(({ info: a, setup }) => (
        <div key={a.id} className="space-y-2 rounded-xl border border-hairline bg-surface p-3.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Program</p>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{a.name}</span>
            {/* When this cycle ends (0.911.0); the program carries on after it. */}
            <span className="text-sm text-muted">{a.spanEndsOn ? `${a.label} · 7th week ends ${formatDueShort(a.spanEndsOn)}` : a.endsOn ? `${a.label} · cycle ends ${formatDueShort(a.endsOn)}` : a.label}</span>
          </div>
          {a.maxes.length > 0 && (
            <div className="divide-y divide-hairline">
              {/* The Max test week (0.928.0): the training max beside the
                  estimated max its singles work from. */}
              {a.maxes.some((m) => m.est != null) && (
                <div className="flex justify-end py-1 text-xs text-muted">Training max · Est. max</div>
              )}
              {a.maxes.map((m) => (
                <div key={m.poolExerciseId} className="flex items-center gap-3 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-sm">{m.name}</span>
                  {m.est != null ? (
                    <span className="tabular text-sm">
                      {m.weight} · <span className="font-semibold">{m.est}</span>
                    </span>
                  ) : (
                    <span className="tabular text-sm font-semibold">{m.weight}</span>
                  )}
                </div>
              ))}
              {/* A 5 × 10 with another lift (0.915.0). */}
              {(a.supplemental ?? []).map((m) => (
                <div key={m.poolExerciseId} className="flex items-center gap-3 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {m.name} <span className="text-muted">· 5 × 10</span>
                  </span>
                  <span className="tabular text-sm font-semibold">{m.weight}</span>
                </div>
              ))}
            </div>
          )}
          {setup && data.choices.some((c) => c.key === setup.key) && (
            <button type="button" onClick={() => setOpen(a.id)} className="text-sm font-semibold text-accent">
              Change movements
            </button>
          )}
        </div>
      ))}
      {opened && p && opened.setup && (
        <ProgramSetup
          userId={userId}
          program={p}
          current={data.current}
          warmups={data.warmups}
          busy={pending}
          initial={opened.setup}
          editMode
          alongside={opened.alongside}
          otherDays={data.otherDays}
          nextMaxes={Object.fromEntries([...opened.info.maxes, ...(opened.info.supplemental ?? [])].map((m) => [m.poolExerciseId, m.weight]))}
          onClose={() => setOpen(null)}
          onStart={(input) =>
            start(async () => {
              const r = await startProgramFor(userId, { key: p.key, ...input, programId: opened.info.id });
              if (r.ok) {
                setOpen(null);
                void reload();
                onChanged?.();
              }
            })
          }
        />
      )}
    </div>
  );
}


/**
 * The Max test week's results (v0.869): each tested lift's best single and
 * the training max it would make. Per lift: use it (the training max becomes
 * 90% of it) or keep the training max carried in. Then a new program, which
 * starts from these.
 */
function MaxTestResults({
  test,
  busy,
  onSave,
}: {
  test: NonNullable<ProgramInfo["maxTest"]>;
  busy: boolean;
  onSave: (use: Record<string, boolean>) => void;
}) {
  const [use, setUse] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(test.results.map((r) => [r.poolExerciseId, r.best != null])),
  );
  return (
    <div className="space-y-3">
      <div className="divide-y divide-hairline">
        {test.results.map((r) => (
          <div key={r.poolExerciseId} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{r.name}</span>
              <span className="tabular block text-xs text-muted">
                {r.best == null
                  ? `Not tested${r.tm != null ? ` · training max ${r.tm}` : ""}`
                  : `Best ${r.best} · training max ${r.tm ?? "none"} → ${use[r.poolExerciseId] ? r.newTm : (r.tm ?? "none")}`}
              </span>
            </span>
            {r.best != null && (
              <button
                type="button"
                aria-pressed={!!use[r.poolExerciseId]}
                onClick={() => setUse((u) => ({ ...u, [r.poolExerciseId]: !u[r.poolExerciseId] }))}
                className={`inline-flex h-8 min-w-[4.5rem] items-center justify-center rounded-full border px-3 text-sm font-semibold ${
                  use[r.poolExerciseId] ? "border-emerald-600 bg-emerald-600 text-white" : "border-hairline bg-surface text-ink"
                }`}
              >
                {use[r.poolExerciseId] ? "Use it" : "Keep"}
              </button>
            )}
          </div>
        ))}
      </div>
      <button type="button" disabled={busy} onClick={() => onSave(use)} className={`${PRIMARY} w-full justify-center`}>
        Save, then pick your next program
      </button>
    </div>
  );
}
