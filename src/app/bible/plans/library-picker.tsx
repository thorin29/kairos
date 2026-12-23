"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DateField } from "@/components/date-field";
import { startLibraryPlanAction } from "@/lib/actions/reading-edit";
import { ALL_DAYS, layoutPlan, lengthOf, libraryPlans, perDayOf, type Fit, type LibraryTemplate } from "@/lib/bible/plan-library";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const med = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
const covers = (t: LibraryTemplate) => (t.kind === "nt" ? "New Testament" : "Whole Bible");
const chip = "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium";

/** The plan library: pick a plan, then when and on which days (0.887.0). */
export function LibraryPicker({
  userId,
  canFamily,
  startFamily,
  todayISO,
}: {
  userId: string;
  canFamily: boolean;
  startFamily: boolean;
  todayISO: string;
}) {
  const plans = useMemo(() => libraryPlans().map((t) => ({ t, perDay: perDayOf(t), length: lengthOf(t) })), []);
  const [key, setKey] = useState<string | null>(null);
  const picked = plans.find((p) => p.t.key === key) ?? null;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px]">
      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map(({ t, perDay, length }) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setKey(t.key)}
            className={`flex flex-col items-start rounded-2xl border bg-surface p-4 text-left transition-colors ${
              key === t.key ? "border-accent ring-2 ring-accent/30" : "border-hairline hover:border-accent"
            }`}
          >
            <span className="block font-medium">{t.name}</span>
            <span className="mt-1 block text-sm text-muted">{t.blurb}</span>
            <span className="tabular mt-auto block pt-3 text-xs text-muted">
              {length} · ~{Math.round(perDay)} chapters a day · {covers(t)}
            </span>
          </button>
        ))}
      </div>
      {picked ? (
        <StartPanel
          key={picked.t.key}
          t={picked.t}
          length={picked.length}
          perDay={picked.perDay}
          userId={userId}
          canFamily={canFamily}
          startFamily={startFamily}
          todayISO={todayISO}
        />
      ) : (
        <p className="rounded-2xl border border-dashed border-hairline p-5 text-sm text-muted">Pick a plan to start it.</p>
      )}
    </div>
  );
}

function StartPanel({
  t,
  length,
  perDay,
  userId,
  canFamily,
  startFamily,
  todayISO,
}: {
  t: LibraryTemplate;
  length: string;
  perDay: number;
  userId: string;
  canFamily: boolean;
  startFamily: boolean;
  todayISO: string;
}) {
  const router = useRouter();
  const [family, setFamily] = useState(startFamily);
  const [startISO, setStart] = useState(todayISO);
  const [days, setDays] = useState<number[]>(ALL_DAYS);
  const [fit, setFit] = useState<Fit>("extend");
  const [err, setErr] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const dropped = ALL_DAYS.filter((d) => !days.includes(d));
  // Daily Genre and the monthly plan keep their calendar; only "both" can extend.
  const canExtend = t.fit === "both";
  const useFit: Fit = canExtend ? fit : "stay";
  const asWritten = layoutPlan(t, startISO, ALL_DAYS, "extend");
  const extended = layoutPlan(t, startISO, days, "extend");
  const stayed = layoutPlan(t, startISO, days, "stay");
  const weeks = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / (7 * 86_400_000));

  const toggle = (d: number) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));

  function go() {
    setErr(null);
    start(async () => {
      const r = await startLibraryPlanAction(family ? { scope: "family" } : { scope: "mine", userId }, {
        key: t.key,
        startISO,
        weekdays: days,
        fit: useFit,
      });
      if (r.error) return setErr(r.error);
      router.push(family ? "/admin/bible?tab=plans" : "/bible");
    });
  }

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5 shadow-sm lg:sticky lg:top-6">
      <p className="font-display text-xl font-semibold">{t.name}</p>
      <p className="text-sm text-muted">
        {length} · ~{Math.round(perDay)} chapters a day
      </p>

      {canFamily && (
        <>
          <p className="mt-4 mb-1 text-sm font-medium">For</p>
          <div className="flex gap-2">
            {[
              [true, "Family"],
              [false, "Just me"],
            ].map(([v, label]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => setFamily(v as boolean)}
                className={`${chip} ${family === v ? "border-accent bg-accent text-white" : "border-hairline text-muted"}`}
              >
                {label as string}
              </button>
            ))}
          </div>
        </>
      )}

      <p className="mt-4 mb-1 text-sm font-medium">Starts</p>
      <DateField value={startISO} onChange={(v) => v && setStart(v)} clearable={false} ariaLabel="Start date" />

      <p className="mt-4 mb-1 text-sm font-medium">Reading days</p>
      <div className="flex gap-1.5">
        {DAYS.map((d, i) => (
          <button
            key={i}
            type="button"
            aria-label={DAY_NAMES[i]}
            aria-pressed={days.includes(i)}
            onClick={() => toggle(i)}
            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
              days.includes(i) ? "bg-accent text-white" : "border border-hairline text-muted"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {dropped.length > 0 && days.length > 0 && (
        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-medium">
            {dropped.length === 1 ? `${DAY_NAMES[dropped[0]]} off.` : `${dropped.length} days off.`}{" "}
            {canExtend ? "How should it fit?" : ""}
          </p>
          {canExtend ? (
            <>
              <label className="mt-2 flex items-start gap-2">
                <input type="radio" checked={fit === "extend"} onChange={() => setFit("extend")} className="mt-1" />
                <span>
                  <span className="font-medium">Extend the schedule</span>
                  <span className="block text-xs">
                    Same daily reading. Ends {med(extended.endISO)} ({weeks(startISO, extended.endISO)} weeks).
                  </span>
                </span>
              </label>
              <label className="mt-2 flex items-start gap-2">
                <input type="radio" checked={fit === "stay"} onChange={() => setFit("stay")} className="mt-1" />
                <span>
                  <span className="font-medium">Stay within the timeframe</span>
                  <span className="block text-xs">
                    Ends {med(stayed.endISO)}. About {Math.round(stayed.perDay)} chapters a day instead of {Math.round(asWritten.perDay)}.
                  </span>
                </span>
              </label>
            </>
          ) : (
            <p className="mt-1 text-xs">
              {t.fit === "weekly"
                ? `Each weekday has its own kind of book, so a day off moves its reading to the next reading day. Ends ${med(stayed.endISO)}.`
                : `Each month's passage is read on your reading days. Ends ${med(stayed.endISO)}.`}
            </p>
          )}
        </div>
      )}
      {dropped.length === 0 && <p className="mt-3 text-xs text-muted">Ends {med(asWritten.endISO)}.</p>}

      {err && <p className="mt-3 text-sm text-red-700">{err}</p>}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          disabled={busy || days.length === 0}
          onClick={go}
          className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-accent px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Start plan
        </button>
        <span className="text-sm text-muted">
          {family ? "A family plan starts as a draft to publish." : "It becomes your plan from the start date."}
        </span>
      </div>
    </div>
  );
}
