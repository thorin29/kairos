/**
 * Reading history files (0.886.0): one line per day, `plan,date,passage`.
 * `date` is YYYY-MM-DD, or just a year for reading that wasn't dated (it
 * counts toward times read but isn't timed). Quotes work as in any CSV, so a
 * passage can hold commas. A header line is skipped. Pure, so the admin page
 * can preview before anything is saved.
 */
import { parsePassage, type ChapterRef } from "@/lib/bible/books";

export type HistoryLine = { line: number; plan: string; dateISO: string | null; year: number; passage: string; refs: ChapterRef[] };
export type HistoryPlan = { name: string; first: string | null; last: string | null; days: number; chapters: number; keys: Set<string> };
export type HistoryFile = { lines: HistoryLine[]; plans: HistoryPlan[]; errors: string[] };

/** Split one CSV line, honouring double quotes. */
export function csvFields(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((f) => f.trim());
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const YEAR = /^(\d{4})$/;

export function parseHistory(text: string, todayISO: string): HistoryFile {
  const lines: HistoryLine[] = [];
  const errors: string[] = [];
  const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  rows.forEach((raw, i) => {
    if (!raw.trim()) return;
    const [plan = "", date = "", ...rest] = csvFields(raw);
    const passage = rest.join(", ").trim();
    if (i === 0 && plan.toLowerCase() === "plan" && date.toLowerCase() === "date") return;
    const n = i + 1;
    if (!plan || !passage) return void errors.push(`Line ${n}: needs a plan, a date and a passage.`);
    const d = DAY.exec(date);
    const y = YEAR.exec(date);
    if (!d && !y) return void errors.push(`Line ${n}: "${date}" isn't a date (YYYY-MM-DD) or a year.`);
    if (d && Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return void errors.push(`Line ${n}: "${date}" isn't a real date.`);
    if (d && date > todayISO) return void errors.push(`Line ${n}: ${date} hasn't happened yet.`);
    const refs = parsePassage(passage);
    if (refs.length === 0) return void errors.push(`Line ${n}: can't read "${passage}".`);
    lines.push({ line: n, plan: plan.slice(0, 80), dateISO: d ? date : null, year: Number((d ?? y)![1]), passage, refs });
  });
  const byPlan = new Map<string, HistoryPlan>();
  for (const l of lines) {
    const p = byPlan.get(l.plan) ?? { name: l.plan, first: null, last: null, days: 0, chapters: 0, keys: new Set<string>() };
    if (l.dateISO) {
      if (!p.first || l.dateISO < p.first) p.first = l.dateISO;
      if (!p.last || l.dateISO > p.last) p.last = l.dateISO;
    }
    p.days++;
    p.chapters += l.refs.length;
    for (const r of l.refs) p.keys.add(`${r.book}|${r.chapter}`);
    byPlan.set(l.plan, p);
  }
  return { lines, plans: [...byPlan.values()], errors };
}
