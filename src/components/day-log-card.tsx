"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { addDays, todayISO, formatLong } from "@/lib/dates";
import { CATEGORY_LABELS } from "@/lib/colors";
import { personDayLog, type DayLogItem } from "@/lib/actions/day-log";
import { CheckIcon } from "@/components/icons";

/** "Mon" for an ISO day. */
const shortDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

/** Wraps a summary person card; tapping it opens a popup of what they actually
 *  did that day, with day-to-day scrolling. */
export function DayLogCard({
  userId,
  name,
  children,
}: {
  userId: string;
  name: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen(true);
        }}
        className="cursor-pointer rounded-3xl outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
      >
        {children}
      </div>
      {open && <DayLogDialog userId={userId} name={name} day={todayISO()} onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * A person's day: what was due, done or not, with day-to-day scrolling
 * (v0.733: also opened from the Summary grid on any day). Work finished after
 * its day shows "Done Mon" there and "From Sun" on the day it was finished.
 */
export function DayLogDialog({ userId, name, day, onClose }: { userId: string; name: string; day: string; onClose: () => void }) {
  const today = todayISO();
  const [dayISO, setDay] = useState(day > today ? today : day);
  const [data, setData] = useState<{
    items: DayLogItem[];
    doneCount: number;
    assigned: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const offset = dayISO === today ? 0 : dayISO === addDays(today, -1) ? -1 : -2;

  useEffect(() => {
    let live = true;
    setLoading(true);
    personDayLog(userId, dayISO).then((r) => {
      if (live) {
        setData(r);
        setLoading(false);
      }
    });
    return () => {
      live = false;
    };
  }, [dayISO, userId]);

  return createPortal(
          // A full page (0.906.0), like the app's day log.
          <div role="dialog" aria-modal="true" aria-label={name} className="fixed inset-0 z-50 flex flex-col bg-ground">
            <div className="shrink-0 border-b border-hairline bg-surface">
              <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-2 py-2 sm:px-4">
                <button
                  type="button"
                  aria-label="Back"
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-ink hover:bg-ground"
                >
                  &lsaquo;
                </button>
                <h3 className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{name}</h3>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-3xl px-4 py-4 pb-10">
            <div className="rounded-2xl border border-hairline bg-surface p-4">

              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDay((d) => addDays(d, -1))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface text-muted hover:border-accent hover:text-accent"
                  aria-label="Previous day"
                >
                  &lsaquo;
                </button>
                <span className="text-sm font-medium">
                  {offset === 0 ? "Today" : offset === -1 ? "Yesterday" : formatLong(dayISO)}
                </span>
                <button
                  type="button"
                  disabled={dayISO >= today}
                  onClick={() => setDay((d) => (d >= today ? d : addDays(d, 1)))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface text-muted hover:border-accent hover:text-accent disabled:opacity-30"
                  aria-label="Next day"
                >
                  &rsaquo;
                </button>
              </div>

              {loading || !data ? (
                <p className="py-6 text-center text-sm text-muted">Loading…</p>
              ) : data.items.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">
                  Nothing scheduled this day.
                </p>
              ) : (
                <>
                  <p className="mb-2 text-xs text-muted">
                    {data.doneCount} of {data.assigned} done
                  </p>
                  <ul className="space-y-1.5">
                    {data.items.map((it, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        {it.skipped ? (
                          <span className="h-4 w-4 shrink-0 text-center text-xs text-muted">—</span>
                        ) : it.done ? (
                          <CheckIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <span className="h-4 w-4 shrink-0 rounded-full border border-hairline" />
                        )}
                        <span
                          className={
                            it.done
                              ? ""
                              : it.skipped
                                ? "text-muted line-through"
                                : "text-muted"
                          }
                        >
                          {it.title}
                        </span>
                        {(it.doneOn || it.from) && (
                          <span className="shrink-0 rounded-full bg-ground px-2 py-0.5 text-[0.7rem] font-semibold text-ink">
                            {it.doneOn ? `Done ${shortDay(it.doneOn)}` : `From ${shortDay(it.from!)}`}
                          </span>
                        )}
                        <span className="ml-auto text-[0.65rem] uppercase tracking-wide text-muted">
                          {CATEGORY_LABELS[it.category as keyof typeof CATEGORY_LABELS] ?? it.category}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            </div>
            </div>
          </div>,
          document.body,
  );
}
