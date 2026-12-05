"use client";

import { useEffect, useState, useTransition } from "react";
import { Popup } from "@/components/popup";
import { DAY_NAMES } from "@/lib/days";
import { loadPartSetup, loadPlanParts, loadSplitsSetup, savePart } from "@/lib/actions/workouts";
import { PART_LABEL, PART_MINUTES, isPartKind, type PartKind } from "@/lib/workouts/parts-plan";
import { CARDIO_PLANS, CARDIO_PLAN_ABOUT, CARDIO_PLAN_LABEL } from "@/lib/workouts/cardio-plans";
import { PRIMARY_BTN, SECTION_CARD, SECTION_LABEL } from "./buttons";
import { SplitsSetupPopup, type SplitsSetupData } from "./splits-setup";

type Parts = Awaited<ReturnType<typeof loadPlanParts>>;
type Setup = NonNullable<Awaited<ReturnType<typeof loadPartSetup>>>;

const ACCENT = "#7c3aed";
/** Each part's color bar. */
export const PART_COLOR: Record<string, string> = {
  program: "#1d4ed8",
  core: "#ea580c",
  arms: "#db2777",
  iso: "#0891b2",
  endurance: "#0d9488",
  carry: "#92400e",
  cardio: "#16a34a",
  conditioning: "#dc2626",
  splits: "#7c3aed",
  stretch: "#a78bfa",
  mobility: "#9aa3ad",
  stretching: "#c4b5fd",
  own: "#64748b",
};
const colorOf = (key: string) => PART_COLOR[key.startsWith("program:") ? "program" : key] ?? "#64748b";

/** What each part is, for its first step. */
const ABOUT: Record<Exclude<PartKind, "splits">, string[]> = {
  core: [
    "Core workouts that rotate week to week: bracing, anti-rotation, side planks, carries and leg raises.",
    "Twice a week, spread out, after that day's workout. The first core day of the month starts with a plank test.",
  ],
  arms: ["Arm workouts that rotate week to week: curls, presses and extensions.", "Once a week, on a day without pressing or pulling, so your arms are fresh."],
  iso: [
    "Holds that rotate week to week: wall sits, split squat holds, push-up holds and hangs.",
    "Once a week, away from leg days. The first one of the month starts with three max holds.",
  ],
  cardio: [
    "A cardio day: a row, run, ruck, bike or walk all count.",
    "Twice a week, not on a leg day or the day before one, and not on hockey days: hockey is cardio too.",
  ],
  conditioning: [
    "A HIIT or CrossFit-style workout, picked on the day or ahead.",
    "Once a week, away from leg days and the day before hockey.",
  ],
  stretch: [
    "Ten-minute routines that rotate through the body, after that day's workout. Each hold is timed and logged.",
    "A few days a week is enough: about 10 minutes per area a week. On a Goalie splits day it leaves the hips alone.",
  ],
};

/**
 * Your plan's parts (v0.845): what the plan is made of — the lifting
 * program, rotations, cardio, conditioning, stretching — each with its days.
 * A part changes on its own: Change opens its "where it fits", and nothing
 * else in the plan moves. "+ Add a part" offers the ones not in the plan.
 */
export function PlanPartsCard({ userId, version = "" }: { userId: string; version?: string }) {
  const [parts, setParts] = useState<Parts | null>(null);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<{ kind: PartKind; setup: Setup | SplitsSetupData } | null>(null);
  const reload = () =>
    loadPlanParts(userId)
      .then(setParts)
      .catch(() => setParts(null));
  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, version]);
  const openPart = (kind: PartKind) => {
    setAdding(false);
    const load = kind === "splits" ? loadSplitsSetup(userId) : loadPartSetup(userId, kind);
    void load.then((setup) => setup && setOpen({ kind, setup })).catch(() => undefined);
  };
  const saved = () => {
    setOpen(null);
    void reload();
  };

  return (
    <div className={SECTION_CARD}>
      <p className={SECTION_LABEL}>Parts</p>
      {parts && parts.parts.length === 0 && <p className="text-sm text-muted">Nothing in your plan yet.</p>}
      <div className="divide-y divide-hairline">
        {parts?.parts.map((p) => (
          <div key={p.key} className="flex items-stretch gap-3 py-2">
            <span aria-hidden className="w-1.5 shrink-0 rounded-full" style={{ backgroundColor: colorOf(p.key) }} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold">{p.label}</p>
              <p className="text-sm text-muted">{p.line}</p>
            </div>
            {p.editable && isPartKind(p.key) && (
              <button type="button" onClick={() => openPart(p.key as PartKind)} className="shrink-0 self-center text-sm font-semibold text-accent hover:underline">
                Change
              </button>
            )}
          </div>
        ))}
      </div>
      {parts && parts.addable.length > 0 && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="h-10 w-full rounded-full border-2 text-sm font-semibold"
          style={{ borderColor: ACCENT, color: ACCENT }}
        >
          + Add a part
        </button>
      )}
      {adding && parts && (
        <Popup title="Add a part" onClose={() => setAdding(false)}>
          <div className="divide-y divide-hairline">
            {parts.addable.map((a) => (
              <button key={a.key} type="button" onClick={() => openPart(a.key)} className="flex w-full items-stretch gap-3 py-2.5 text-left">
                <span aria-hidden className="w-1.5 shrink-0 rounded-full" style={{ backgroundColor: colorOf(a.key) }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{a.label}</span>
                  <span className="block text-sm text-muted">{a.line}</span>
                </span>
                <span className="self-center text-sm font-semibold text-accent">Add</span>
              </button>
            ))}
          </div>
        </Popup>
      )}
      {open?.kind === "splits" && (
        <SplitsSetupPopup userId={userId} setup={open.setup as SplitsSetupData} onClose={() => setOpen(null)} onSaved={saved} />
      )}
      {open && open.kind !== "splits" && (
        <OnOffPopup userId={userId} kind={open.kind} setup={open.setup as Setup} onClose={() => setOpen(null)} onSaved={saved} />
      )}
    </div>
  );
}

/** A part with "on" / "off" days: what it is, then where it fits. */
function OnOffPopup({
  userId,
  kind,
  setup,
  onClose,
  onSaved,
}: {
  userId: string;
  kind: Exclude<PartKind, "splits">;
  setup: Setup;
  onClose: () => void;
  onSaved: () => void;
}) {
  // Cardio (v0.847) can follow a program; Change on cardio opens on the choice.
  const [step, setStep] = useState<"about" | "fit">(setup.active && kind !== "cardio" ? "fit" : "about");
  const [setupNow, setSetupNow] = useState(setup);
  const [roles, setRoles] = useState<string[]>(setup.days.map((d) => d.role));
  const [cardioPlan, setCardioPlan] = useState<string>(setup.cardioPlan ?? "any");
  const [saving, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const minutes = PART_MINUTES[kind];
  const pickPlan = (p: string) => {
    setCardioPlan(p);
    if (setup.active) return;
    void loadPartSetup(userId, "cardio", p).then((s) => {
      if (!s) return;
      setSetupNow(s);
      setRoles(s.days.map((d) => d.role));
    });
  };
  const save = (next: string[]) =>
    start(async () => {
      setError(null);
      const r = await savePart(userId, kind, next, kind === "cardio" ? cardioPlan : undefined);
      if (r.ok) onSaved();
      else setError(r.error);
    });
  const days = roles.filter((r) => r === "on").length;

  if (step === "about") {
    return (
      <Popup
        title={PART_LABEL[kind]}
        onClose={onClose}
        footer={
          <button type="button" onClick={() => setStep("fit")} className={`${PRIMARY_BTN} w-full`}>
            Next: where it fits
          </button>
        }
      >
        <div className="space-y-3 text-[15px]">
          <p>{ABOUT[kind][0]}</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
            {ABOUT[kind].slice(1).map((l) => (
              <li key={l}>{l}</li>
            ))}
            <li>Nothing else in your plan changes.</li>
          </ul>
          {kind === "cardio" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">Follow a program?</p>
              {(["any", ...CARDIO_PLANS] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => pickPlan(p)}
                  className="block w-full rounded-xl border-2 px-3 py-2 text-left"
                  style={cardioPlan === p ? { borderColor: ACCENT, backgroundColor: `${ACCENT}12` } : { borderColor: "#dce3ea" }}
                >
                  <span className="block text-[15px] font-semibold" style={cardioPlan === p ? { color: ACCENT } : undefined}>
                    {p === "any" ? "Any cardio" : CARDIO_PLAN_LABEL[p]}
                  </span>
                  <span className="block text-xs text-muted">
                    {p === "any" ? "A row, run, ruck, bike or walk counts. No set sessions." : CARDIO_PLAN_ABOUT[p]}
                  </span>
                </button>
              ))}
              {cardioPlan !== "any" && (
                <p className="text-xs text-muted">Each cardio day you log moves you to the next session; a missed day repeats it. The day&apos;s card names the session.</p>
              )}
            </div>
          )}
        </div>
      </Popup>
    );
  }

  return (
    <Popup
      title="Where it fits"
      onClose={onClose}
      onBack={setup.active && kind !== "cardio" ? undefined : () => setStep("about")}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          {error && <p className="w-full text-sm font-medium text-red-700">{error}</p>}
          {setup.active && (
            <button
              type="button"
              disabled={saving}
              onClick={() => save(roles.map(() => "off"))}
              className="h-10 rounded-full border border-hairline px-4 text-sm font-semibold text-red-700 disabled:opacity-50"
            >
              Remove
            </button>
          )}
          <button type="button" disabled={saving || days === 0} onClick={() => save(roles)} className={`${PRIMARY_BTN} ml-auto`}>
            {saving ? "Saving…" : setup.active ? "Save" : "Add"}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {!setup.active && <p className="text-sm text-muted">Kairos looked at {setupNow.lookedAt.charAt(0).toLowerCase() + setupNow.lookedAt.slice(1)}</p>}
        <div className="divide-y divide-hairline rounded-xl border border-hairline">
          {setupNow.days.map((d, i) => (
            <div key={d.dow} className="space-y-1.5 px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold">{DAY_NAMES[d.dow]}</span>
                <span className="truncate text-xs text-muted">{d.holds}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["on", "off"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoles((cur) => cur.map((x, j) => (j === i ? r : x)))}
                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                      roles[i] === r ? "text-white" : "border border-hairline bg-surface hover:border-accent"
                    }`}
                    style={roles[i] === r ? { backgroundColor: r === "off" ? "#64748b" : ACCENT } : undefined}
                  >
                    {r === "on" ? PART_LABEL[kind] : "Off"}
                    {roles[i] === r && r === "on" ? ` · ${minutes} min` : ""}
                  </button>
                ))}
              </div>
              {d.why && roles[i] === d.role && <p className="text-xs text-muted">{d.why}</p>}
            </div>
          ))}
        </div>
        <p className="text-sm">
          <b>
            {days} day{days === 1 ? "" : "s"}
          </b>{" "}
          · about {days * minutes} min a week
        </p>
      </div>
    </Popup>
  );
}
