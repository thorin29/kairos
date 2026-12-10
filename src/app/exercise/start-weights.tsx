"use client";

import { useEffect, useState } from "react";
import { previewProgramStartFor } from "@/lib/actions/workouts";
import type { StartDay, StartPreviewInput } from "@/lib/workouts/start-text";
import { startSetsText } from "@/lib/workouts/start-text";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * The setup's Weights step (v0.866): every lift's week 1 for the new program,
 * worked out from real sets, with where each number comes from and how it
 * moves on. A training max or starting weight can be changed; the sets
 * follow (worked out again on the server, so they match the logger).
 */
export function StartWeightsStep({
  userId,
  input,
  maxOver,
  startOver,
  onMax,
  onStart,
  onPreview,
}: {
  userId: string;
  input: Omit<StartPreviewInput, "maxes" | "startWeights">;
  maxOver: Record<string, number>;
  startOver: Record<string, number>;
  onMax: (id: string, v: number | null) => void;
  onStart: (id: string, v: number | null) => void;
  onPreview: (d: StartDay[] | null) => void;
}) {
  const [days, setDays] = useState<StartDay[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState<Record<string, string>>({});
  const ask = JSON.stringify({ input, maxOver, startOver });

  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      previewProgramStartFor(userId, { ...input, maxes: maxOver, startWeights: startOver })
        .then((d) => {
          if (!live) return;
          setDays(d);
          setFailed(!d);
          onPreview(d);
        })
        .catch(() => live && setFailed(true));
    }, 300);
    return () => {
      live = false;
      clearTimeout(t);
    };
    // The request is keyed by its JSON.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, userId]);

  if (failed) return <p className="text-sm text-muted">Couldn&rsquo;t work out the weights. They&rsquo;ll be set when the program starts.</p>;
  if (!days) return <p className="text-sm text-muted">Working out your weights…</p>;

  return (
    <div className="space-y-5">
      {days.map((d) => (
        <section key={d.day} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
            {WEEKDAYS[d.weekday]} · {d.name}
          </h3>
          <div className="divide-y divide-hairline rounded-xl border border-hairline">
            {d.lifts.map((l) => {
              const editable = l.kind !== "own";
              const k = l.poolExerciseId;
              const shown = text[k] ?? (l.value != null ? String(l.value) : "");
              const commit = (raw: string) => {
                const n = Number(raw);
                const v = raw.trim() && Number.isFinite(n) && n > 0 ? n : null;
                if (l.kind === "tm") onMax(k, v);
                else onStart(k, v);
              };
              return (
                <div key={l.key} className="space-y-1 px-3 py-2.5">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{l.name}</p>
                      <p className="tabular text-sm">{l.sets.length ? startSetsText(l.sets) : "—"}</p>
                    </div>
                    {editable && (
                      <label className="flex shrink-0 flex-col items-end">
                        <input
                          aria-label={`${l.name} ${l.kind === "tm" ? "training max" : "starting weight"}`}
                          inputMode="decimal"
                          value={shown}
                          placeholder="—"
                          onChange={(e) => setText((t) => ({ ...t, [k]: e.target.value }))}
                          onBlur={(e) => commit(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && commit((e.target as HTMLInputElement).value)}
                          className="tabular h-9 w-20 rounded-lg border border-hairline bg-surface px-2 text-right text-sm outline-none focus:border-accent"
                        />
                        <span className="mt-0.5 text-[11px] text-muted">
                          {l.kind === "tm" ? "Training max" : "Start"} ({l.unit})
                        </span>
                      </label>
                    )}
                  </div>
                  {l.from && <p className="text-xs text-muted">{l.from}</p>}
                  <p className="text-xs text-muted">Then: {l.then}</p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
