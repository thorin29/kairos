"use client";

import { useEffect, useState, useTransition } from "react";
import { Popup } from "@/components/popup";
import { DAY_NAMES } from "@/lib/days";
import { loadSplitsSetup, loadStretchSetup, saveSplits, saveStretch } from "@/lib/actions/workouts";
import {
  SPLITS_ROLES,
  SPLITS_ROLE_LABEL,
  SPLITS_ROLE_MINUTES,
  splitsWeekMinutes,
  type SplitsRole,
} from "@/lib/workouts/splits-plan";
import { STRETCH_MINUTES, STRETCH_ROLES, STRETCH_ROLE_LABEL, type StretchRole } from "@/lib/workouts/stretch-plan";
import { PRIMARY_BTN, SECTION_CARD, SECTION_LABEL } from "./buttons";

type Setup = Awaited<ReturnType<typeof loadSplitsSetup>>;
type StretchSetup = Awaited<ReturnType<typeof loadStretchSetup>>;
const SPLITS_COLOR = "#7c3aed";
const STRETCH_COLOR = "#a78bfa";

/**
 * Stretching on the plan page (v0.843): Goalie splits and, from v0.844,
 * General stretching, each set up the way the other parts of the plan are:
 * what it is, then where it fits. Kairos reads
 * the week (lifting days, rest days, hockey) and proposes a role per day with
 * the reason; any day can be changed before it's saved.
 */
export function StretchingCard({ userId }: { userId: string }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [general, setGeneral] = useState<StretchSetup | null>(null);
  const [open, setOpen] = useState<"splits" | "general" | null>(null);
  const reload = () => {
    loadSplitsSetup(userId)
      .then(setSetup)
      .catch(() => setSetup(null));
    loadStretchSetup(userId)
      .then(setGeneral)
      .catch(() => setGeneral(null));
  };
  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const short = (dow: number) => DAY_NAMES[dow].slice(0, 3);
  const longs = setup?.days.filter((d) => d.role === "long").map((d) => short(d.dow)) ?? [];
  const practice = setup?.days.filter((d) => d.role === "short" || d.role === "middle").length ?? 0;
  const stretchDays = general?.days.filter((d) => d.role === "on").map((d) => short(d.dow)) ?? [];
  const saved = () => {
    setOpen(null);
    reload();
  };
  return (
    <div className={SECTION_CARD}>
      <p className={SECTION_LABEL}>Stretching</p>
      <PartRow
        color={SPLITS_COLOR}
        name="Goalie splits"
        line={
          setup?.active
            ? `Long on ${longs.join(" and ") || "no days"} · practice ${practice} day${practice === 1 ? "" : "s"}`
            : "Middle and front splits with the hip work around them, a little most days."
        }
        action={setup?.active ? "Change" : "Set up"}
        onAction={() => setOpen("splits")}
      />
      <PartRow
        color={STRETCH_COLOR}
        name="General stretching"
        line={
          general?.active
            ? `${stretchDays.join(", ")} · ${STRETCH_MINUTES} min after your workout`
            : "Ten-minute routines for the rest of the body: shoulders, back, hamstrings, calves."
        }
        action={general?.active ? "Change" : "Set up"}
        onAction={() => setOpen("general")}
      />
      {open === "splits" && setup && <SplitsSetupPopup userId={userId} setup={setup} onClose={() => setOpen(null)} onSaved={saved} />}
      {open === "general" && general && (
        <StretchSetupPopup userId={userId} setup={general} splits={!!setup?.active} onClose={() => setOpen(null)} onSaved={saved} />
      )}
    </div>
  );
}

function PartRow({ color, name, line, action, onAction }: { color: string; name: string; line: string; action: string; onAction: () => void }) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{name}</p>
        <p className="text-sm text-muted">{line}</p>
      </div>
      <button type="button" onClick={onAction} className="shrink-0 text-sm font-semibold text-accent hover:underline">
        {action}
      </button>
    </div>
  );
}

/**
 * General stretching (v0.844): what it is, then where it fits. Ten-minute
 * routines that rotate; on a Goalie splits day they leave the hips alone.
 */
function StretchSetupPopup({
  userId,
  setup,
  splits,
  onClose,
  onSaved,
}: {
  userId: string;
  setup: StretchSetup;
  splits: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [step, setStep] = useState<"about" | "fit">(setup.active ? "fit" : "about");
  const [roles, setRoles] = useState<StretchRole[]>(setup.days.map((d) => d.role));
  const [saving, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const save = (next: StretchRole[]) =>
    start(async () => {
      setError(null);
      const r = await saveStretch(userId, next);
      if (r.ok) onSaved();
      else setError(r.error);
    });
  const days = roles.filter((r) => r === "on").length;

  if (step === "about") {
    return (
      <Popup
        title="General stretching"
        onClose={onClose}
        footer={
          <button type="button" onClick={() => setStep("fit")} className={`${PRIMARY_BTN} w-full`}>
            Next: where it fits
          </button>
        }
      >
        <div className="space-y-3 text-[15px]">
          <p>Ten-minute routines that rotate through the body, after that day&apos;s workout. Each hold is timed and logged.</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
            <li>Upper back and shoulders, calves and quads, hamstrings and low back, hips, hockey legs, full body and a desk reset.</li>
            <li>A few days a week is enough: about 10 minutes per area a week, and more in one session adds little.</li>
            {splits && <li>On a Goalie splits day it leaves the hips alone, since splits already works them.</li>}
            <li>Strong stretch, not pain. Breathe and let it settle.</li>
          </ul>
        </div>
      </Popup>
    );
  }

  return (
    <Popup
      title="Where it fits"
      onClose={onClose}
      onBack={setup.active ? undefined : () => setStep("about")}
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
            {saving ? "Saving…" : setup.active ? "Save" : "Start"}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {!setup.active && <p className="text-sm text-muted">Kairos looked at {setup.lookedAt.charAt(0).toLowerCase() + setup.lookedAt.slice(1)}</p>}
        <div className="divide-y divide-hairline rounded-xl border border-hairline">
          {setup.days.map((d, i) => (
            <div key={d.dow} className="space-y-1.5 px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold">{DAY_NAMES[d.dow]}</span>
                <span className="truncate text-xs text-muted">{d.holds}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STRETCH_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoles((cur) => cur.map((x, j) => (j === i ? r : x)))}
                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                      roles[i] === r ? "text-white" : "border border-hairline bg-surface hover:border-accent"
                    }`}
                    style={roles[i] === r ? { backgroundColor: r === "off" ? "#64748b" : SPLITS_COLOR } : undefined}
                  >
                    {STRETCH_ROLE_LABEL[r]}
                    {roles[i] === r && r === "on" ? ` · ${STRETCH_MINUTES} min` : ""}
                  </button>
                ))}
              </div>
              {d.why && roles[i] === d.role && <p className="text-xs text-muted">{d.why}</p>}
            </div>
          ))}
        </div>
        <p className="text-sm">
          <b>{days} days</b> · about {days * STRETCH_MINUTES} min a week
        </p>
      </div>
    </Popup>
  );
}

function SplitsSetupPopup({ userId, setup, onClose, onSaved }: { userId: string; setup: Setup; onClose: () => void; onSaved: () => void }) {
  const [step, setStep] = useState<"about" | "fit">(setup.active ? "fit" : "about");
  const [roles, setRoles] = useState<SplitsRole[]>(setup.days.map((d) => d.role));
  const [saving, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const save = (next: SplitsRole[]) =>
    start(async () => {
      setError(null);
      const r = await saveSplits(userId, next);
      if (r.ok) onSaved();
      else setError(r.error);
    });
  const days = roles.filter((r) => r !== "off").length;

  if (step === "about") {
    return (
      <Popup
        title="Goalie splits"
        onClose={onClose}
        footer={
          <button type="button" onClick={() => setStep("fit")} className={`${PRIMARY_BTN} w-full`}>
            Next: where it fits
          </button>
        }
      >
        <div className="space-y-3 text-[15px]">
          <p>Middle and front splits, with the stretches and strength that support them and your butterfly.</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
            <li>
              <b className="text-ink">Long sessions (30 min), twice a week:</b> contract-relax at your deepest point, then Cossack squats,
              Copenhagen work, horse stance and active hip rotation.
            </li>
            <li>
              <b className="text-ink">Practice (8–10 min) on most other days</b>, after that day&apos;s workout: just the split positions.
              Regular practice is what moves the needle, more than long sessions.
            </li>
            <li>Hockey on your calendar moves a long session: that day is practice, and the long one goes to a free day that week.</li>
            <li>Holds and reps are ranges. Reach the top on every set, then go a little deeper or heavier, like lifting.</li>
            <li>Go to a strong stretch, not pain. A pinch at the front of the hip means back off; rotation is never forced.</li>
          </ul>
        </div>
      </Popup>
    );
  }

  return (
    <Popup
      title="Where it fits"
      onClose={onClose}
      onBack={setup.active ? undefined : () => setStep("about")}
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
            {saving ? "Saving…" : setup.active ? "Save" : "Start"}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {!setup.active && <p className="text-sm text-muted">Kairos looked at {setup.lookedAt.charAt(0).toLowerCase() + setup.lookedAt.slice(1)}</p>}
        <div className="divide-y divide-hairline rounded-xl border border-hairline">
          {setup.days.map((d, i) => (
            <div key={d.dow} className="space-y-1.5 px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold">{DAY_NAMES[d.dow]}</span>
                <span className="truncate text-xs text-muted">{d.holds}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SPLITS_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoles((cur) => cur.map((x, j) => (j === i ? r : x)))}
                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                      roles[i] === r ? "text-white" : "border border-hairline bg-surface hover:border-accent"
                    }`}
                    style={roles[i] === r ? { backgroundColor: r === "off" ? "#64748b" : SPLITS_COLOR } : undefined}
                  >
                    {SPLITS_ROLE_LABEL[r]}
                    {roles[i] === r && r !== "off" ? ` · ${SPLITS_ROLE_MINUTES[r]} min` : ""}
                  </button>
                ))}
              </div>
              {d.why && roles[i] === d.role && <p className="text-xs text-muted">{d.why}</p>}
            </div>
          ))}
        </div>
        <p className="text-sm">
          <b>{days} days</b> of practice · {roles.filter((r) => r === "long").length} long · about {splitsWeekMinutes(roles)} min a week
        </p>
      </div>
    </Popup>
  );
}
