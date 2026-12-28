"use client";

import { useEffect, useState, useTransition } from "react";
import { Popup } from "@/components/popup";
import { loadBuildSetup, proposeBuildPlan } from "@/lib/actions/workouts";
import { GOALS, GOAL_LABEL, GOAL_SUB, MINUTE_CHOICES, type BuildInput, type BuildPlan, type Goal } from "@/lib/workouts/build-plan";
import type { PartKind } from "@/lib/workouts/parts-plan";
import { PRIMARY_BTN } from "./buttons";
import { PART_COLOR } from "./part-colors";

const ACCENT = "#7c3aed";
const DAY_LETTER = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const ITEM_COLOR: Record<string, string> = { ...PART_COLOR, sport: "#16a34a" };

/**
 * Build my plan (v0.846): goals, your week, what goes in, where it fits. The
 * proposal comes from the server (build-plan.ts); nothing is written here.
 * `onDone` gets the input and the plan: the program's setup (lifts and
 * maxes) comes next when there is one, then the parts are written.
 */
export function BuildPlanPopup({
  userId,
  onClose,
  onDone,
  busy = false,
  rebuild = false,
}: {
  userId: string;
  onClose: () => void;
  onDone: (input: BuildInput, plan: BuildPlan) => void;
  busy?: boolean;
  /** v0.851: start from the plan as it is (its days, program and parts). */
  rebuild?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [goalie, setGoalie] = useState(false);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [minutes, setMinutes] = useState<number>(45);
  const [calendar, setCalendar] = useState<Awaited<ReturnType<typeof loadBuildSetup>> | null>(null);
  const [sportDays, setSportDays] = useState<number[]>([]);
  const [counts, setCounts] = useState<Partial<Record<PartKind, number>>>({});
  const [program, setProgram] = useState<string | null>(null);
  const [plan, setPlan] = useState<BuildPlan | null>(null);
  const [loading, start] = useTransition();

  useEffect(() => {
    loadBuildSetup(userId)
      .then((s) => {
        setCalendar(s);
        // Rebuilding (v0.851): start from the plan as it is.
        const cur = rebuild ? s.current : null;
        if (cur) {
          setDays([...new Set([...cur.days, ...(cur.program?.days ?? [])])].sort());
          setCounts(cur.counts);
          setProgram(cur.program?.key ?? "none");
          setGoalie(cur.goalie);
        }
      })
      .catch(() => setCalendar({ sports: [0, 0, 0, 0, 0, 0, 0], sportLine: null, current: null }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const sports = calendar?.sportLine ? calendar.sports : [0, 1, 2, 3, 4, 5, 6].map((d) => (sportDays.includes(d) ? 1 : 0));
  const cur = rebuild ? (calendar?.current ?? null) : null;
  const keepDays = cur?.program && program === cur.program.key ? cur.program.days : undefined;
  const input: BuildInput = { goals, goalie, days, minutes, sports, counts, program, ...(keepDays ? { programDays: keepDays } : {}) };
  const propose = (next: BuildInput) =>
    start(async () => {
      setPlan(await proposeBuildPlan(userId, next));
    });
  // A change on "What goes in" asks again.
  useEffect(() => {
    if (step >= 2) propose(input);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, JSON.stringify(counts), program]);

  const toggleGoal = (g: Goal) =>
    setGoals((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : cur.length >= 3 ? cur : [...cur, g]));
  const toggleDay = (d: number) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));
  const count = (k: PartKind) => counts[k] ?? plan?.parts.find((p) => p.kind === k)?.count ?? 0;
  const setCount = (k: PartKind, n: number) => setCounts((c) => ({ ...c, [k]: Math.max(0, Math.min(k === "splits" ? 6 : 7, n)) }));
  const title = "Build my plan";
  const stepLine = ["Goals", "Your week", "What goes in", "Where it fits"][step];
  const next = (
    <button
      type="button"
      disabled={(step === 0 && goals.length === 0) || (step === 1 && days.length < 2) || (step >= 2 && (loading || !plan)) || busy}
      onClick={() => (step < 3 ? setStep(step + 1) : plan && onDone(input, plan))}
      className={`${PRIMARY_BTN} w-full`}
    >
      {step < 3
        ? "Next"
        : plan?.program && !(cur?.program && plan.program.key === cur.program.key)
          ? `Next: set up ${plan.program.name}`
          : rebuild
            ? "Rebuild my plan"
            : "Start"}
    </button>
  );

  return (
    <Popup page title={title} onClose={onClose} onBack={step > 0 ? () => setStep(step - 1) : undefined} footer={next}>
      <div className="space-y-3">
        <p className="text-sm font-semibold text-muted">
          Step {step + 1} of 4 · {stepLine}
        </p>

        {step === 0 && (
          <>
            {rebuild && (
              <p className="rounded-xl bg-accent/5 px-3 py-2 text-sm text-muted">
                Starts from your plan as it is: its days, program and parts. Your plan now is saved under Saved plans first.
              </p>
            )}
            <p className="text-[15px]">What do you want from training? Pick up to 3.</p>
            <div className="grid grid-cols-2 gap-2">
              {GOALS.map((g) => {
                const on = goals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGoal(g)}
                    className="rounded-xl border-2 px-3 py-2 text-left"
                    style={on ? { borderColor: ACCENT, backgroundColor: `${ACCENT}12` } : { borderColor: "var(--color-hairline, #dce3ea)" }}
                  >
                    <span className="block text-[15px] font-semibold" style={on ? { color: ACCENT } : undefined}>
                      {GOAL_LABEL[g]}
                    </span>
                    <span className="block text-xs text-muted">{GOAL_SUB[g]}</span>
                  </button>
                );
              })}
            </div>
            {goals.includes("hockey") && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-sm font-medium">Do you play goal?</span>
                <Chip on={goalie} label="Yes" onClick={() => setGoalie(true)} />
                <Chip on={!goalie} label="No" onClick={() => setGoalie(false)} />
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <Section label="Days you can train">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    aria-label={DAY_SHORT[d]}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold"
                    style={days.includes(d) ? { backgroundColor: ACCENT, color: "#fff" } : { border: "1.5px solid #cbd5e1", color: "#94a3b8" }}
                  >
                    {DAY_LETTER[d]}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted">
                {days.length} days{days.length < 7 ? ` · ${[0, 1, 2, 3, 4, 5, 6].filter((d) => !days.includes(d)).map((d) => DAY_SHORT[d]).join(", ")} off` : ""}
              </p>
            </Section>
            <Section label="Time per day">
              <div className="flex flex-wrap gap-1.5">
                {MINUTE_CHOICES.map((m) => (
                  <Chip key={m} on={minutes === m} label={m === 60 ? "60 min+" : `${m} min`} onClick={() => setMinutes(m)} />
                ))}
              </div>
            </Section>
            <Section label="Hockey and other sports">
              {calendar?.sportLine ? (
                <>
                  <p className="text-sm">{calendar.sportLine}, from your calendar.</p>
                  <p className="text-xs text-muted">Change it in the calendar, not here.</p>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted">Nothing on your calendar. Play a sport? Pick the usual days (optional).</p>
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                      <Chip
                        key={d}
                        on={sportDays.includes(d)}
                        label={DAY_SHORT[d]}
                        onClick={() => setSportDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))}
                      />
                    ))}
                  </div>
                </>
              )}
            </Section>
          </>
        )}

        {step === 2 && plan && (
          <>
            <Section label="Kairos suggests">
              {plan.programChoices.length > 0 && (
                <Row color={PART_COLOR.program} name={plan.program?.name ?? "No lifting program"} sub={plan.program?.why ?? "Strength work twice a week is the minimum for everyone"}>
                  <select
                    aria-label="Program"
                    value={plan.program?.key ?? "none"}
                    onChange={(e) => setProgram(e.target.value)}
                    className="h-8 rounded-full border border-hairline bg-surface px-2 text-xs"
                  >
                    {plan.programChoices.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.name} · {c.days} days
                      </option>
                    ))}
                    <option value="none">No program</option>
                  </select>
                </Row>
              )}
              {plan.parts.map((p) => (
                <Row key={p.kind} color={PART_COLOR[p.kind]} name={p.label} sub={p.why}>
                  {p.kind === "splits" ? (
                    <button type="button" onClick={() => setCount("splits", 0)} className="text-xs font-semibold text-muted hover:text-ink">
                      Leave out
                    </button>
                  ) : (
                    <Stepper n={count(p.kind)} onChange={(n) => setCount(p.kind, n)} />
                  )}
                </Row>
              ))}
            </Section>
            <Section label="Left out, and why">
              {plan.leftOut.map((l) => (
                <Row key={l.kind} color={PART_COLOR[l.kind] ?? "#9aa3ad"} name={l.label} sub={l.why}>
                  {l.kind !== "mobility" && (
                    <button type="button" onClick={() => setCount(l.kind as PartKind, l.kind === "splits" ? 6 : 1)} className="text-xs font-semibold" style={{ color: ACCENT }}>
                      Add
                    </button>
                  )}
                </Row>
              ))}
            </Section>
            {loading && <p className="text-xs text-muted">Updating…</p>}
          </>
        )}

        {step === 3 && plan && (
          <>
            <div className="divide-y divide-hairline rounded-xl border border-hairline">
              {MONDAY_FIRST.map((dow) => {
                const d = plan.week.find((x) => x.dow === dow);
                if (!d) return null;
                return (
                  <div key={dow} className="grid grid-cols-[2.5rem_1fr] gap-x-2 gap-y-1 px-3 py-2">
                    <span className="text-sm font-semibold">{DAY_SHORT[dow]}</span>
                    <span className="flex flex-wrap gap-1">
                      {d.rest ? (
                        <Pill color="#64748b" label="Rest" />
                      ) : (
                        d.items.map((it, i) => <Pill key={i} color={ITEM_COLOR[it.kind] ?? "#64748b"} label={it.label} />)
                      )}
                    </span>
                    <span className="col-start-2 text-xs text-muted">{d.why}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-sm">
              {[plan.program ? `${plan.program.name} ${plan.program.days.length}` : null, ...plan.parts.map((p) => `${p.label} ${p.count}`)].filter(Boolean).join(" · ")} ·{" "}
              {plan.restDays.length} day{plan.restDays.length === 1 ? "" : "s"} off
            </p>
            {plan.program && !(cur?.program && plan.program.key === cur.program.key) && (
              <p className="text-xs text-muted">Next you pick {plan.program.name}&apos;s lifts and starting weights; then everything goes in your plan.</p>
            )}
            {rebuild && (
              <p className="text-xs text-muted">
                {cur?.program && plan.program?.key === cur.program.key ? `${cur.program.name} carries on as it is. ` : ""}Everything else in your plan is
                replaced by this week; warm-ups stay.
              </p>
            )}
          </>
        )}
      </div>
    </Popup>
  );
}

function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 rounded-full px-3 text-xs font-semibold ${on ? "text-white" : "border border-hairline bg-surface hover:border-accent"}`}
      style={on ? { backgroundColor: ACCENT } : undefined}
    >
      {label}
    </button>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-xl border border-hairline p-3">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{label}</p>
      {children}
    </div>
  );
}

function Row({ color, name, sub, children }: { color: string; name: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-stretch gap-3 py-1">
      <span aria-hidden className="w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{name}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
      {children && <span className="self-center">{children}</span>}
    </div>
  );
}

function Stepper({ n, onChange }: { n: number; onChange: (n: number) => void }) {
  const btn = "flex h-7 w-7 items-center justify-center rounded-full border border-hairline text-muted";
  return (
    <span className="flex items-center gap-2">
      <button type="button" aria-label="Fewer days" onClick={() => onChange(n - 1)} className={btn}>
        −
      </button>
      <b className="w-3 text-center tabular-nums">{n}</b>
      <button type="button" aria-label="More days" onClick={() => onChange(n + 1)} className={btn}>
        +
      </button>
    </span>
  );
}

function Pill({ color, label }: { color: string; label: string }) {
  return (
    <span className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white" style={{ backgroundColor: color }}>
      {label}
    </span>
  );
}
