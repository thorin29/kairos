"use client";

import { useEffect, useState, useTransition } from "react";
import { Popup } from "@/components/popup";
import { DAY_NAMES } from "@/lib/days";
import { loadSplitsSetup, saveSplits } from "@/lib/actions/workouts";
import {
  SPLITS_ROLES,
  SPLITS_ROLE_LABEL,
  SPLITS_ROLE_MINUTES,
  splitsWeekMinutes,
  type SplitsRole,
} from "@/lib/workouts/splits-plan";
import { PRIMARY_BTN, SECTION_CARD, SECTION_LABEL } from "./buttons";

type Setup = Awaited<ReturnType<typeof loadSplitsSetup>>;
const SPLITS_COLOR = "#7c3aed";

/**
 * Stretching on the plan page (v0.843): Goalie splits, set up the way the
 * other parts of the plan are: what it is, then where it fits. Kairos reads
 * the week (lifting days, rest days, hockey) and proposes a role per day with
 * the reason; any day can be changed before it's saved.
 */
export function SplitsCard({ userId }: { userId: string }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [open, setOpen] = useState(false);
  const reload = () =>
    loadSplitsSetup(userId)
      .then(setSetup)
      .catch(() => setSetup(null));
  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const longs = setup?.days.filter((d) => d.role === "long").map((d) => DAY_NAMES[d.dow].slice(0, 3)) ?? [];
  const practice = setup?.days.filter((d) => d.role === "short" || d.role === "middle").length ?? 0;
  return (
    <div className={SECTION_CARD}>
      <div className="flex items-center justify-between gap-2">
        <p className={SECTION_LABEL}>Stretching</p>
        <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-accent hover:underline">
          {setup?.active ? "Change" : "Set up"}
        </button>
      </div>
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: SPLITS_COLOR }} />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold">Goalie splits</p>
          <p className="text-sm text-muted">
            {setup?.active
              ? `Long on ${longs.join(" and ") || "no days"} · practice ${practice} day${practice === 1 ? "" : "s"}`
              : "Middle and front splits with the hip work around them, a little most days."}
          </p>
        </div>
      </div>
      {open && setup && (
        <SplitsSetupPopup
          userId={userId}
          setup={setup}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            void reload();
          }}
        />
      )}
    </div>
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
