import "server-only";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { daysBetween, fromDateColumn, toDateColumn } from "@/lib/dates";
import { parseHistory } from "@/lib/bible/history-csv";
import { planKind } from "@/lib/bible/tracker";
import { FAMILY, scopeOf } from "@/lib/bible/tracker-core";

/**
 * Reading history from before Kairos (0.886.0). An upload becomes BibleRead
 * rows with source "history": they count toward times read, milestones and
 * the lifetime totals, never toward the bars (tracker.ts `countOnly`), so a
 * plan in progress looks exactly as it did. Each dated plan in the file also
 * becomes a finished plan. An upload can be removed whole.
 */

export type HistoryPreview = {
  errors: string[];
  plans: { name: string; first: string | null; last: string | null; days: number; chapters: number; kind: string }[];
  days: number;
  chapters: number;
  /** Reads already in Kairos for the same person (or the family) in the
   *  file's dates, by where they came from: a sign it would count twice. */
  already: { source: string; chapters: number }[];
  /** Hand-marked chapters with no date, already counted once. */
  undatedMarks: number;
};

const LABEL: Record<string, string> = {
  plan: "Plan readings",
  extra: "Added readings",
  manual: "Checklist marks",
  history: "Earlier history imports",
};

export async function previewHistory(ownerId: string | null, text: string, todayISO: string): Promise<HistoryPreview> {
  const file = parseHistory(text, todayISO);
  const scope = scopeOf(ownerId);
  const dated = file.lines.filter((l) => l.dateISO).map((l) => l.dateISO!).sort();
  const first = dated[0];
  const last = dated[dated.length - 1];
  const [inRange, undatedMarks] = await Promise.all([
    first
      ? ((prisma.bibleRead.groupBy as unknown as (a: object) => Promise<unknown>)({
          by: ["source"],
          where: {
            scope,
            readAt: { gte: new Date(`${first}T00:00:00.000Z`), lte: new Date(`${last}T23:59:59.999Z`) },
          },
          _count: { _all: true },
        }) as Promise<{ source: string; _count: { _all: number } }[]>)
      : Promise.resolve([]),
    prisma.bibleRead.count({ where: { scope, timed: false } }),
  ]);
  return {
    errors: file.errors.slice(0, 20),
    plans: file.plans.map((p) => ({ name: p.name, first: p.first, last: p.last, days: p.days, chapters: p.chapters, kind: planKind(p.keys) })),
    days: file.lines.length,
    chapters: file.lines.reduce((n, l) => n + l.refs.length, 0),
    already: inRange.map((r) => ({ source: LABEL[r.source] ?? r.source, chapters: r._count._all })),
    undatedMarks,
  };
}

export async function importHistory(
  ownerId: string | null,
  name: string,
  text: string,
  todayISO: string,
  countsProgress = false,
): Promise<{ error: string | null; id?: string }> {
  const file = parseHistory(text, todayISO);
  if (file.errors.length) return { error: `Fix the file first: ${file.errors[0]}` };
  if (file.lines.length === 0) return { error: "The file has no readings." };
  const scope = scopeOf(ownerId);
  const dated = file.lines.filter((l) => l.dateISO).map((l) => l.dateISO!).sort();
  const imp = (await prisma.bibleImport.create({
    data: {
      scope,
      ownerId,
      name: name.trim().slice(0, 80) || "History",
      firstOn: dated[0] ? toDateColumn(dated[0]) : null,
      lastOn: dated.length ? toDateColumn(dated[dated.length - 1]) : null,
      days: file.lines.length,
      chapters: file.lines.reduce((n, l) => n + l.refs.length, 0),
      countsProgress,
    },
    select: { id: true },
  })) as { id: string };

  // Undated reading sits at the end of its year, untimed ("before tracking").
  const rows = file.lines.flatMap((l) =>
    l.refs.map((r) => ({
      scope,
      ownerId,
      bookName: r.book,
      chapter: r.chapter,
      readAt: new Date(`${l.dateISO ?? `${l.year}-12-31`}T12:00:00.000Z`),
      source: "history",
      sourceKey: `${imp.id}|${l.line}`,
      timed: l.dateISO != null,
      importId: imp.id,
    })),
  );
  for (let i = 0; i < rows.length; i += 2000) {
    await prisma.bibleRead.createMany({ data: rows.slice(i, i + 2000), skipDuplicates: true });
  }
  // Each dated plan in the file is a finished plan on the milestones.
  let n = 0;
  for (const p of file.plans) {
    if (!p.first || !p.last) continue;
    await prisma.readingPlanDone.create({
      data: {
        scope,
        ownerId,
        planId: `history:${imp.id}:${n++}`,
        name: p.name,
        kind: planKind(p.keys),
        startOn: toDateColumn(p.first),
        endOn: toDateColumn(p.last),
        days: daysBetween(p.first, p.last) + 1,
        completedAt: new Date(`${p.last}T12:00:00.000Z`),
        importId: imp.id,
      },
    });
  }
  revalidate(ownerId);
  return { error: null, id: imp.id };
}

export type HistoryImportRow = {
  id: string;
  name: string;
  who: string;
  first: string | null;
  last: string | null;
  days: number;
  chapters: number;
  countsProgress: boolean;
};

export async function listHistoryImports(): Promise<HistoryImportRow[]> {
  const rows = (await prisma.bibleImport.findMany({ orderBy: { createdAt: "desc" } })) as {
    id: string;
    scope: string;
    ownerId: string | null;
    name: string;
    firstOn: Date | null;
    lastOn: Date | null;
    days: number;
    chapters: number;
    countsProgress: boolean;
  }[];
  const users = (await prisma.user.findMany({
    where: { id: { in: rows.flatMap((r) => (r.ownerId ? [r.ownerId] : [])) } },
    select: { id: true, name: true, displayName: true },
  })) as { id: string; name: string; displayName: string | null }[];
  const nameOf = new Map(users.map((u) => [u.id, u.displayName || u.name]));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    who: r.scope === FAMILY ? "Family" : (nameOf.get(r.ownerId ?? "") ?? "Someone"),
    first: r.firstOn ? fromDateColumn(r.firstOn) : null,
    last: r.lastOn ? fromDateColumn(r.lastOn) : null,
    days: r.days,
    chapters: r.chapters,
    countsProgress: r.countsProgress,
  }));
}

/** Count an import toward the progress bars, or not (0.886.2). */
export async function setHistoryProgress(id: string, on: boolean): Promise<void> {
  const imp = (await prisma.bibleImport.update({ where: { id }, data: { countsProgress: on }, select: { ownerId: true } })) as {
    ownerId: string | null;
  };
  revalidate(imp.ownerId);
}

export async function removeHistoryImport(id: string): Promise<void> {
  const imp = (await prisma.bibleImport.findUnique({ where: { id }, select: { ownerId: true } })) as { ownerId: string | null } | null;
  if (!imp) return;
  await prisma.$transaction([
    prisma.bibleRead.deleteMany({ where: { importId: id } }),
    prisma.readingPlanDone.deleteMany({ where: { importId: id } }),
    prisma.bibleImport.delete({ where: { id } }),
  ]);
  revalidate(imp.ownerId);
}

function revalidate(ownerId: string | null) {
  revalidatePath("/bible");
  revalidatePath("/admin/bible");
  revalidatePath("/admin/bible/history");
  revalidatePath("/");
  if (ownerId) revalidatePath(`/person/${ownerId}`);
}
