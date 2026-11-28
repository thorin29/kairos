/**
 * Changing a plan's days, the pure part: adding readings (push the plan back,
 * add to existing days, or some of each), and reading or writing a plan as text
 * for import and export. Shared by the web forms (for the live preview), the
 * server actions and the mobile API, so the rules live in one place.
 *
 * No server imports, so client components can use it.
 */
import { addDays, dayOfWeek, daysBetween } from "@/lib/dates";
import { parsePassage } from "@/lib/bible/books";
import { buildPlan, type Pace, type Selection } from "@/lib/bible/plan-builder";
import { versesIn } from "@/lib/bible/verses";

/** A plan day. `isExtra`: the whole day is an extra reading; `extra`: a reading
 *  added on top of the day's plan reading. Extras count on the tracker, never
 *  toward the plan. */
export type PlanDay = { iso: string; passage: string; isExtra?: boolean; extra?: string | null };

/** A day's reading as shown: the plan reading, then any extra. */
export function dayLabel(passage: string, extra: string | null | undefined): string {
  if (!extra) return passage;
  return passage ? `${passage} + ${extra}` : extra;
}

/** "add": additional readings on the same days (extras — never counted toward
 *  the plan, end date unchanged). "push": inserted into the plan — they count,
 *  and the readings after them move later. */
export type AddMode = "push" | "add";

export type EditedDay = PlanDay & {
  /** "new": a reading on its own day; "added": stacked onto an existing day;
   *  "moved": an existing reading that moved later. */
  tag: "" | "new" | "added" | "moved";
  fromISO?: string;
};

export type AddResult = {
  error: string | null;
  days: EditedDay[];
  oldEndISO: string | null;
  endISO: string | null;
};

const MAX_PASSAGE = 200;
const MAX_READINGS = 400;

/** The weekdays a plan reads on, from its days. A plan shorter than two weeks
 *  says nothing about its weekdays, so it reads every day. */
function readingWeekdays(days: PlanDay[]): Set<number> {
  const all = new Set([0, 1, 2, 3, 4, 5, 6]);
  if (days.length === 0 || daysBetween(days[0].iso, days[days.length - 1].iso) < 13) return all;
  return new Set(days.map((d) => dayOfWeek(d.iso)));
}

function nextReadingDay(iso: string, weekdays: Set<number>): string {
  let d = addDays(iso, 1);
  for (let i = 0; i < 7 && !weekdays.has(dayOfWeek(d)); i++) d = addDays(d, 1);
  return d;
}

/**
 * Places `readings` (one per day, in order) into a plan from `startISO`.
 *
 * - push (insert): each reading becomes a plan day of its own; everything from
 *   the start date moves later by that many reading days.
 * - add (additional): each reading is the extra on a day from the start date
 *   (an extra day past the plan's end).
 *
 * Reading days follow the plan's own weekdays, so a weekday-only plan stays
 * weekday-only.
 */
export function addReadings(
  days: PlanDay[],
  readings: string[],
  startISO: string,
  mode: AddMode,
): AddResult {
  const sorted = [...days].sort((a, b) => a.iso.localeCompare(b.iso));
  const oldEndISO = sorted.length ? sorted[sorted.length - 1].iso : null;
  const list = readings.map((r) => r.trim()).filter(Boolean);

  if (list.length === 0) return { error: "Add a reading first.", days: [], oldEndISO, endISO: oldEndISO };
  if (list.length > MAX_READINGS) return { error: "That's too many readings at once.", days: [], oldEndISO, endISO: oldEndISO };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startISO)) return { error: "Pick a start date.", days: [], oldEndISO, endISO: oldEndISO };

  const n = list.length;
  const own = mode === "push" ? n : 0;
  const weekdays = readingWeekdays(sorted);

  const before = sorted.filter((d) => d.iso < startISO);
  const after = sorted.filter((d) => d.iso >= startISO);

  // Reading days from the start date. The start date itself is always one,
  // even when the plan has no reading on it.
  const gap = after.length === 0 || after[0].iso !== startISO ? 1 : 0;
  const slots: string[] = gap ? [startISO, ...after.map((d) => d.iso)] : after.map((d) => d.iso);
  const shift = Math.max(0, own - gap);
  const need = Math.max(after.length + gap + shift, n);
  while (slots.length < need) slots.push(nextReadingDay(slots[slots.length - 1], weekdays));

  const placed: (EditedDay | null)[] = slots.map(() => null);

  for (let i = 0; i < own; i++) {
    placed[i] = { iso: slots[i], passage: list[i], isExtra: false, tag: "new" };
  }
  after.forEach((d, j) => {
    const idx = j + gap + shift;
    const iso = slots[idx];
    placed[idx] = {
      iso,
      passage: d.passage,
      isExtra: d.isExtra,
      extra: d.extra ?? null,
      tag: iso === d.iso ? "" : "moved",
      fromISO: iso === d.iso ? undefined : d.iso,
    };
  });
  for (let i = own; i < n; i++) {
    const cur = placed[i];
    placed[i] = cur
      ? { ...cur, extra: (cur.extra ? `${cur.extra}; ${list[i]}` : list[i]).slice(0, MAX_PASSAGE), tag: "added" }
      : { iso: slots[i], passage: list[i], isExtra: true, tag: "new" };
  }

  const out: EditedDay[] = [
    ...before.map((d) => ({ ...d, tag: "" as const })),
    ...placed.filter((d): d is EditedDay => d !== null),
  ].map((d) => ({ ...d, passage: d.passage.slice(0, MAX_PASSAGE) }));

  return { error: null, days: out, oldEndISO, endISO: out.length ? out[out.length - 1].iso : null };
}

// ---------------------------------------------------------------------------
// Readings at a pace (v0.816)
// ---------------------------------------------------------------------------

/** The weekdays a plan reads on (0 = Sunday), for a pace's starting days. */
export function planWeekdays(days: PlanDay[]): number[] {
  const sorted = [...days].sort((a, b) => a.iso.localeCompare(b.iso));
  return [...readingWeekdays(sorted)].sort();
}

export type PacedInput = {
  /** What to read, in order: passages ("Ruth", "Jonah 1-2", "Esther 3"). */
  passages: string[];
  startISO: string;
  pace: Pace;
  /** Even days out by verse count rather than chapter count. */
  byVerses: boolean;
  mode: AddMode;
};

/** The chapters in some passages, in order, as runs of a book. */
function segmentsOf(passages: string[]): { segments: Selection[]; chapters: number; verses: number } {
  const refs = passages.flatMap((p) => parsePassage(p));
  const segments: Selection[] = [];
  for (const r of refs) {
    const last = segments[segments.length - 1];
    if (last && last.book === r.book && last.to === r.chapter - 1) last.to = r.chapter;
    else segments.push({ book: r.book, from: r.chapter, to: r.chapter });
  }
  return { segments, chapters: refs.length, verses: refs.reduce((n, r) => n + versesIn(r.book, r.chapter), 0) };
}

/** Chapters and verses in some passages, for the picker's total. */
export function passageSize(passages: string[]): { chapters: number; verses: number } {
  const { chapters, verses } = segmentsOf(passages);
  return { chapters, verses };
}

/** Each day's reading at the pace, dated from the start: the same builder a
 *  whole plan uses, so "even out by verses" works the same (chapters are
 *  never split, so Psalm 119 is one day). */
export function pacedReadings(input: Omit<PacedInput, "mode">): {
  error: string | null;
  dated: { iso: string; passage: string; verses: number }[];
} {
  const { segments, chapters } = segmentsOf(input.passages);
  if (chapters === 0) return { error: "Add a reading first.", dated: [] };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startISO)) return { error: "Pick a start date.", dated: [] };
  const built = buildPlan({
    segments,
    startISO: input.startISO,
    pace: input.pace,
    keepBooksWhole: false,
    balance: input.byVerses ? "verses" : "chapters",
  });
  if (built.error) return { error: built.error, dated: [] };
  if (built.leftover > 0) return { error: `${built.leftover} chapters don't fit by then.`, dated: [] };
  const dated = built.days
    .filter((d) => !d.isExtra)
    .map((d) => ({ iso: d.iso, passage: d.passage, verses: parsePassage(d.passage).reduce((n, r) => n + versesIn(r.book, r.chapter), 0) }));
  if (dated.length > MAX_READINGS) return { error: "That's too many readings at once.", dated: [] };
  return { error: null, dated };
}

/**
 * Readings at a pace placed into a plan (v0.816).
 *
 * - add (alongside): each day's reading is an extra on its date — stacked on
 *   the plan's reading there, or a day of its own.
 * - push (insert): the readings take their dates as plan readings, and the
 *   plan waits: its readings from the start date on follow after the last
 *   one, on the plan's own weekdays, in the same order.
 */
export function addPaced(days: PlanDay[], input: PacedInput): AddResult & { dated: { iso: string; passage: string; verses: number }[] } {
  const sorted = [...days].sort((a, b) => a.iso.localeCompare(b.iso));
  const oldEndISO = sorted.length ? sorted[sorted.length - 1].iso : null;
  const { error, dated } = pacedReadings(input);
  if (error) return { error, days: [], oldEndISO, endISO: oldEndISO, dated: [] };

  const before = sorted.filter((d) => d.iso < input.startISO);
  const after = sorted.filter((d) => d.iso >= input.startISO);
  let out: EditedDay[];

  if (input.mode === "add") {
    const byIso = new Map<string, EditedDay>(after.map((d) => [d.iso, { ...d, tag: "" as const }]));
    for (const r of dated) {
      const cur = byIso.get(r.iso);
      byIso.set(
        r.iso,
        cur
          ? { ...cur, extra: (cur.extra ? `${cur.extra}; ${r.passage}` : r.passage).slice(0, MAX_PASSAGE), tag: "added" }
          : { iso: r.iso, passage: r.passage, isExtra: true, tag: "new" },
      );
    }
    out = [...before.map((d) => ({ ...d, tag: "" as const })), ...[...byIso.values()].sort((a, b) => a.iso.localeCompare(b.iso))];
  } else {
    const weekdays = readingWeekdays(sorted);
    const inserted: EditedDay[] = dated.map((r) => ({ iso: r.iso, passage: r.passage, isExtra: false, tag: "new" }));
    let iso = dated[dated.length - 1].iso;
    const moved: EditedDay[] = after.map((d) => {
      iso = nextReadingDay(iso, weekdays);
      return { ...d, iso, tag: iso === d.iso ? "" : "moved", fromISO: iso === d.iso ? undefined : d.iso };
    });
    out = [...before.map((d) => ({ ...d, tag: "" as const })), ...inserted, ...moved];
  }
  out = out.map((d) => ({ ...d, passage: d.passage.slice(0, MAX_PASSAGE) }));
  return { error: null, days: out, oldEndISO, endISO: out.length ? out[out.length - 1].iso : null, dated };
}

/** Readings as one label per day: consecutive chapters of a book join up
 *  ("Luke 2-3"), anything else is separated with "; ". */
export function joinChapters(refs: { book: string; chapter: number }[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < refs.length) {
    const { book, chapter } = refs[i];
    let end = chapter;
    while (i + 1 < refs.length && refs[i + 1].book === book && refs[i + 1].chapter === end + 1) {
      end++;
      i++;
    }
    parts.push(end === chapter ? `${book} ${chapter}` : `${book} ${chapter}-${end}`);
    i++;
  }
  return parts.join("; ");
}

// ---------------------------------------------------------------
// Import and export
// ---------------------------------------------------------------

export type ParsedPlan = {
  error: string | null;
  name: string | null;
  dated: boolean;
  days: PlanDay[];
  skipped: string[];
};

export function normalizeDate(value: string): string | null {
  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const us = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (us) return `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}`;
  return null;
}

/** "Rev 16-17 + Luke 2" → plan reading and extra; "+ Luke 2" → an extra day. */
function splitExtra(text: string): { passage: string; extra: string | null } {
  const i = text.indexOf("+");
  if (i < 0) return { passage: text.trim(), extra: null };
  return { passage: text.slice(0, i).trim(), extra: text.slice(i + 1).trim() || null };
}

function readable(text: string): boolean {
  const { passage, extra } = splitExtra(text);
  if (!passage && !extra) return false;
  return (!passage || parsePassage(passage).length > 0) && (!extra || parsePassage(extra).length > 0);
}

function splitDated(line: string): { iso: string; passage: string } | null {
  const sep = line.includes("\t") ? line.indexOf("\t") : line.indexOf(",");
  if (sep < 0) return null;
  const iso = normalizeDate(line.slice(0, sep).trim().replace(/^["']|["']$/g, ""));
  if (!iso) return null;
  return { iso, passage: line.slice(sep + 1).trim().replace(/^["']|["']$/g, "") };
}

/**
 * Reads a plan from text. Dated: one day per line, date then passage (comma or
 * tab; 2026-12-01 or 12/1/2026). Undated: passages only, one day per line,
 * laid out from `startISO` on the given weekdays. A "#" line names the plan.
 * Lines that can't be read come back in `skipped` rather than vanishing.
 */
export function parsePlanText(
  text: string,
  opts: { startISO?: string; weekdays?: number[] } = {},
): ParsedPlan {
  let name: string | null = null;
  const lines: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      if (name === null) name = line.replace(/^#+/, "").trim().slice(0, 80) || null;
      continue;
    }
    if (/^date\s*[,\t]/i.test(line)) continue;
    lines.push(line);
  }

  const dated = lines.some((l) => splitDated(l) !== null);
  const skipped: string[] = [];
  const byDay = new Map<string, string>();
  const join = (a: string | undefined, b: string) => {
    if (!a) return b;
    const x = splitExtra(a);
    const y = splitExtra(b);
    const passage = [x.passage, y.passage].filter(Boolean).join("; ");
    const extra = [x.extra, y.extra].filter(Boolean).join("; ");
    return extra ? `${passage} + ${extra}` : passage;
  };

  if (dated) {
    for (const line of lines) {
      const row = splitDated(line);
      if (!row || !readable(row.passage)) {
        skipped.push(line.slice(0, 60));
        continue;
      }
      byDay.set(row.iso, join(byDay.get(row.iso), row.passage));
    }
  } else {
    const start = opts.startISO ?? "";
    const weekdays = new Set((opts.weekdays ?? []).filter((d) => d >= 0 && d <= 6));
    if (lines.length > 0 && !/^\d{4}-\d{2}-\d{2}$/.test(start)) {
      return { error: "Pick a start date.", name, dated, days: [], skipped };
    }
    if (lines.length > 0 && weekdays.size === 0) {
      return { error: "Pick the days to read.", name, dated, days: [], skipped };
    }
    let iso = start;
    for (let i = 0; i < 7 && !weekdays.has(dayOfWeek(iso)); i++) iso = addDays(iso, 1);
    for (const line of lines) {
      if (!readable(line)) {
        skipped.push(line.slice(0, 60));
        continue;
      }
      byDay.set(iso, line);
      iso = nextReadingDay(iso, weekdays);
    }
  }

  const days: PlanDay[] = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([iso, text]) => {
      const { passage, extra } = splitExtra(text);
      if (!passage) return { iso, passage: (extra ?? "").slice(0, MAX_PASSAGE), isExtra: true };
      return extra
        ? { iso, passage: passage.slice(0, MAX_PASSAGE), extra: extra.slice(0, MAX_PASSAGE) }
        : { iso, passage: passage.slice(0, MAX_PASSAGE) };
    });

  if (days.length === 0) {
    return { error: "Nothing readable in that.", name, dated, days, skipped };
  }
  if (days.length > 1500) {
    return { error: "That plan is far too long.", name, dated, days: [], skipped };
  }
  return { error: null, name, dated, days, skipped: skipped.slice(0, 20) };
}

/** A plan as text, in the same dated format import reads. Extras follow a "+":
 *  "2026-12-23, Revelation 16-17 + Luke 2", or "2026-12-24, + Isaiah 9" for an
 *  extra day. */
export function formatPlanText(name: string, days: PlanDay[]): string {
  const rows = [...days]
    .sort((a, b) => a.iso.localeCompare(b.iso))
    .map((d) => {
      if (d.isExtra) return `${d.iso}, + ${[d.passage, d.extra].filter(Boolean).join("; ")}`;
      return d.extra ? `${d.iso}, ${d.passage} + ${d.extra}` : `${d.iso}, ${d.passage}`;
    });
  return [`# ${name}`, ...rows].join("\n") + "\n";
}

/** A file-safe name for an exported plan. */
export function exportFileName(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "reading-plan"}.txt`;
}
