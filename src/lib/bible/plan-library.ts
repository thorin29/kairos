/**
 * The plan library (0.887.0): ready-made plans to pick and start, the way a
 * workout program is picked. A plan here is only its readings; starting one
 * lays them out on dates and saves an ordinary reading plan, so add readings,
 * swap days and the tracker work as they do for any plan.
 *
 * Laying out:
 * - Dropping reading days either extends the schedule (same daily reading,
 *   later end) or stays within it (same end date: the plan's days are spread
 *   over fewer reading days, some days taking two).
 * - Daily Genre ("weekly") has a kind of book for each weekday, so its days
 *   stay on their weekday; a dropped weekday's reading moves to the next
 *   reading day that week.
 * - Monthly New Testament ("monthly") reads one passage every reading day of
 *   a month; months run from the start date.
 *
 * Pure: the browser and the phone preview with it, the server saves with it.
 */
import { addDays, dayOfWeek } from "@/lib/dates";
import { parsePassage } from "@/lib/bible/books";
import { LIBRARY } from "@/lib/bible/plan-library-data";

export type LibraryTemplate = {
  key: string;
  name: string;
  blurb: string;
  /** What a full run covers: the whole Bible or the New Testament. */
  kind: "bible" | "nt";
  /** "both": extend or stay; "weekly": stays on its weekdays; "monthly": a passage per month. */
  fit: "both" | "weekly" | "monthly";
  days?: string[];
  /** weekly: the kind of book for each weekday, Sunday first. */
  genres?: string[];
  /** weekly: each weekday's readings in order, Sunday first ("" = nothing that day). */
  byWeekday?: string[][];
  /** monthly: one passage per month. */
  months?: string[];
};

export type Fit = "extend" | "stay";
export type LaidOut = { days: { iso: string; passage: string }[]; endISO: string; perDay: number; length: string };

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function libraryPlans(): LibraryTemplate[] {
  return LIBRARY;
}

export function libraryPlan(key: string): LibraryTemplate | null {
  return LIBRARY.find((p) => p.key === key) ?? null;
}

const chaptersIn = (passage: string) => (passage ? parsePassage(passage).length : 0);

/** The plan's length as written, for its card: "365 days", "52 weeks", "34 months". */
export function lengthOf(t: LibraryTemplate): string {
  if (t.fit === "weekly") return `${t.byWeekday?.[0]?.length ?? 0} weeks`;
  if (t.fit === "monthly") return `${t.months?.length ?? 0} months`;
  return `${t.days?.length ?? 0} days`;
}

/** Chapters a reading day, read every day as written. */
export function perDayOf(t: LibraryTemplate): number {
  return layoutPlan(t, "2027-01-03", ALL_DAYS, "extend").perDay;
}

function addMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last))).toISOString().slice(0, 10);
}

export function layoutPlan(t: LibraryTemplate, startISO: string, weekdays: number[], fit: Fit): LaidOut {
  const on = new Set(weekdays.filter((d) => d >= 0 && d <= 6));
  if (on.size === 0) on.add(dayOfWeek(startISO));
  const out: { iso: string; passage: string }[] = [];
  const reads = (iso: string) => on.has(dayOfWeek(iso));

  if (t.fit === "monthly") {
    const months = t.months ?? [];
    let iso = startISO;
    months.forEach((passage, i) => {
      const next = addMonths(startISO, i + 1);
      for (; iso < next; iso = addDays(iso, 1)) if (reads(iso)) out.push({ iso, passage });
    });
  } else if (t.fit === "weekly") {
    const lists = t.byWeekday ?? [];
    const weeks = lists[0]?.length ?? 0;
    // A full run is 7 × weeks days from the start; each weekday reads its own list.
    const total = weeks * 7;
    const held: string[] = [];
    for (let n = 0; n < total; n++) {
      const iso = addDays(startISO, n);
      const w = dayOfWeek(iso);
      const passage = lists[w]?.[Math.floor(n / 7)] ?? "";
      if (passage) held.push(passage);
      // A dropped weekday's reading waits for the next reading day.
      if (reads(iso) && held.length) {
        out.push({ iso, passage: held.join("; ") });
        held.length = 0;
      }
    }
    if (held.length) {
      if (out.length) out[out.length - 1].passage += `; ${held.join("; ")}`;
      else out.push({ iso: startISO, passage: held.join("; ") });
    }
  } else {
    const days = (t.days ?? []).filter(Boolean);
    if (fit === "extend" || on.size === 7) {
      let iso = startISO;
      for (const passage of days) {
        while (!reads(iso)) iso = addDays(iso, 1);
        out.push({ iso, passage });
        iso = addDays(iso, 1);
      }
    } else {
      // Same end date as reading every day: spread the plan's days over the
      // reading days in that stretch, keeping each day's readings together.
      const end = addDays(startISO, days.length - 1);
      const slots: string[] = [];
      for (let iso = startISO; iso <= end; iso = addDays(iso, 1)) if (reads(iso)) slots.push(iso);
      const groups: string[][] = slots.map(() => []);
      days.forEach((p, i) => groups[Math.floor((i * slots.length) / days.length)].push(p));
      slots.forEach((iso, i) => groups[i].length && out.push({ iso, passage: groups[i].join("; ") }));
    }
  }
  const chapters = out.reduce((n, d) => n + chaptersIn(d.passage), 0);
  return {
    days: out,
    endISO: out.length ? out[out.length - 1].iso : startISO,
    perDay: out.length ? Math.round((chapters / out.length) * 10) / 10 : 0,
    length: lengthOf(t),
  };
}

/** Dated plan text, the format the plan import reads: "# name", then "YYYY-MM-DD, passage". */
export function planText(name: string, laid: LaidOut): string {
  return [`# ${name}`, ...laid.days.map((d) => `${d.iso}, ${d.passage}`)].join("\n");
}
