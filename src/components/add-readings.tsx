"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BOOKS, parsePassage } from "@/lib/bible/books";
import { SECTIONS, SECTION_LABEL } from "@/lib/bible/tracker";
import { addPaced, joinChapters, passageSize, planWeekdays, type AddMode, type PlanDay } from "@/lib/bible/plan-edit";
import type { Pace } from "@/lib/bible/plan-builder";
import { addReadingsAction } from "@/lib/actions/reading-edit";
import { formatShortYear, formatWeekday } from "@/lib/dates";
import { Card } from "@/components/ui";

/** A pick: a whole book, some of a book's chapters, or typed passages. */
type Item = { id: number; book: string; chapters: number[] | null } | { id: number; text: string };

const label = (item: Item) =>
  "text" in item
    ? item.text
    : item.chapters === null
      ? item.book
      : joinChapters(item.chapters.map((chapter) => ({ book: item.book, chapter })));

const med = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${iso}T00:00:00.000Z`),
  );
const WD = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * Add readings in three steps (v0.816): what (whole books, chapters, or typed
 * passages), the pace (chapters a day, different on some days, or finish by a
 * date, either evened out by verses), and where (alongside the plan, or
 * inserted so the plan waits) with a review. The preview is worked out here
 * with the same function the server saves with.
 */
export function AddReadings({
  planId,
  days,
  defaultStartISO,
  backHref,
}: {
  planId: string;
  days: PlanDay[];
  defaultStartISO: string;
  backHref: string;
}) {
  const router = useRouter();
  const planDays = useMemo(() => planWeekdays(days), [days]);
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<"pick" | "type">("pick");
  const [testament, setTestament] = useState<"OT" | "NT" | null>(null);
  const [section, setSection] = useState<string | null>(null);
  const [book, setBook] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [nextId, setNextId] = useState(1);
  const [typed, setTyped] = useState("");
  const [startISO, setStartISO] = useState(defaultStartISO);
  const [paceKind, setPaceKind] = useState<"weekly" | "finish">("weekly");
  const [perDay, setPerDay] = useState(1);
  const [different, setDifferent] = useState(false);
  const [counts, setCounts] = useState<number[]>(() => WD.map((_, d) => (planDays.includes(d) ? 1 : 0)));
  const [readDays, setReadDays] = useState<number[]>(planDays);
  const [finishISO, setFinishISO] = useState(defaultStartISO);
  const [byVerses, setByVerses] = useState(false);
  const [versesTouched, setVersesTouched] = useState(false);
  const [mode, setMode] = useState<AddMode>("add");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const passages = items.map(label);
  const size = useMemo(() => passageSize(passages), [passages.join("\n")]); // eslint-disable-line react-hooks/exhaustive-deps
  const pace: Pace =
    paceKind === "finish"
      ? { kind: "finish", endISO: finishISO, weekdays: readDays }
      : { kind: "weekly", perWeekday: Object.fromEntries(WD.map((_, d) => [d, different ? counts[d] : readDays.includes(d) ? perDay : 0])) };
  const paceKey = JSON.stringify(pace);
  const result = useMemo(
    () => (passages.length ? addPaced(days, { passages, startISO, pace, byVerses, mode }) : null),
    [days, passages.join("\n"), startISO, paceKey, byVerses, mode], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dated = result?.dated ?? [];

  const add = (item: Omit<Item, "id">) => {
    setItems((cur) => [...cur, { ...item, id: nextId } as Item]);
    setNextId((n) => n + 1);
  };
  const wholePicked = (name: string) => items.some((it) => "book" in it && it.book === name && it.chapters === null);
  const toggleWhole = (name: string) =>
    wholePicked(name) ? setItems((cur) => cur.filter((it) => !("book" in it && it.book === name))) : add({ book: name, chapters: null });
  const toggleChapter = (c: number) => {
    if (!book) return;
    const it = items.find((x) => "book" in x && x.book === book && x.chapters !== null) as Extract<Item, { book: string }> | undefined;
    if (!it) return add({ book, chapters: [c] });
    const has = it.chapters!.includes(c);
    const next = has ? it.chapters!.filter((x) => x !== c) : [...it.chapters!, c].sort((a, b) => a - b);
    setItems((cur) => (next.length ? cur.map((x) => (x.id === it.id ? { ...it, chapters: next } : x)) : cur.filter((x) => x.id !== it.id)));
  };
  const chapterPicked = (c: number) =>
    items.some((it) => "book" in it && it.book === book && (it.chapters === null || it.chapters.includes(c)));

  const addTyped = () => {
    const lines = typed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const bad = lines.filter((l) => parsePassage(l).length === 0);
    if (bad.length) {
      setError(`Can't read: ${bad[0]}`);
      return;
    }
    setError(null);
    lines.forEach((text) => add({ text }));
    setTyped("");
  };

  const choosePace = (k: "weekly" | "finish") => {
    setPaceKind(k);
    // Even by verses starts on for a finish date, off for a count (it's an
    // option either way).
    if (!versesTouched) setByVerses(k === "finish");
  };

  const save = () =>
    start(async () => {
      const res = await addReadingsAction(planId, { readings: [], startISO, mode, paced: { passages, pace, byVerses } });
      if (res.error) setError(res.error);
      else router.push(backHref);
    });

  const seg = (on: boolean) =>
    `h-10 flex-1 rounded-full px-3 text-sm font-semibold ${on ? "bg-accent text-on-accent" : "text-muted"}`;
  const row = "flex w-full items-center justify-between gap-2 border-t border-hairline px-4 py-3 text-left text-sm first:border-t-0";
  const pill = (primary: boolean) =>
    `inline-flex h-11 items-center rounded-full px-5 text-sm font-medium disabled:opacity-50 ${
      primary ? "bg-accent text-on-accent" : "border border-hairline"
    }`;
  const chip = (on: boolean) =>
    `inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-2.5 text-sm font-semibold ${
      on ? "border-accent bg-accent text-on-accent" : "border-hairline bg-surface"
    }`;
  const toggle = (on: boolean, set: (v: boolean) => void, name: string) => (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={name}
      onClick={() => set(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-hairline"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
  const stepper = (value: number, set: (n: number) => void, min: number, max: number, name: string) => (
    <span className="flex items-center gap-2">
      <button type="button" aria-label={`Fewer ${name}`} disabled={value <= min} onClick={() => set(value - 1)} className="h-8 w-8 rounded-full border border-hairline disabled:opacity-40">
        −
      </button>
      <span className="tabular w-6 text-center text-lg font-semibold">{value}</span>
      <button type="button" aria-label={`More ${name}`} disabled={value >= max} onClick={() => set(value + 1)} className="h-8 w-8 rounded-full border border-hairline disabled:opacity-40">
        +
      </button>
    </span>
  );

  const steps = (
    <div className="flex gap-1.5">
      {["What", "Pace", "Where"].map((s, i) => (
        <span
          key={s}
          className={`flex-1 border-b-[3px] pb-1.5 text-center text-xs font-semibold ${
            i === step ? "border-accent text-accent" : i < step ? "border-accent/40" : "border-hairline text-muted"
          }`}
        >
          {s}
        </span>
      ))}
    </div>
  );

  const crumbs = (
    <p className="text-sm text-muted">
      <button type="button" onClick={() => { setTestament(null); setSection(null); setBook(null); }} className="hover:text-accent">
        Books
      </button>
      {testament && (
        <>
          {" › "}
          <button type="button" onClick={() => { setSection(null); setBook(null); }} className="hover:text-accent">
            {testament === "OT" ? "Old Testament" : "New Testament"}
          </button>
        </>
      )}
      {section && (
        <>
          {" › "}
          <button type="button" onClick={() => setBook(null)} className="hover:text-accent">
            {SECTION_LABEL[section] ?? section}
          </button>
        </>
      )}
      {book && <span className="font-semibold text-ink">{` › ${book}`}</span>}
    </p>
  );

  const doneOn = dated.length ? dated[dated.length - 1].iso : null;

  return (
    <div className="space-y-4">
      {steps}

      {step === 0 && (
        <>
          <Card className="space-y-2 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">Picked</p>
            {items.length === 0 ? (
              <p className="text-sm text-muted">Nothing yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {items.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    aria-label={`Remove ${label(it)}`}
                    onClick={() => setItems((cur) => cur.filter((x) => x.id !== it.id))}
                    className="rounded-full border border-hairline bg-surface px-3 py-1.5 text-sm font-medium"
                  >
                    {label(it)} ×
                  </button>
                ))}
              </div>
            )}
            {size.chapters > 0 && (
              <p className="text-sm font-semibold text-accent">
                {size.chapters} {size.chapters === 1 ? "chapter" : "chapters"} · {size.verses} verses
              </p>
            )}
          </Card>

          <Card className="space-y-4 p-5">
            <div className="flex rounded-full border border-hairline p-0.5">
              <button type="button" className={seg(tab === "pick")} onClick={() => setTab("pick")}>
                Pick
              </button>
              <button type="button" className={seg(tab === "type")} onClick={() => setTab("type")}>
                Type passages
              </button>
            </div>

            {tab === "pick" ? (
              <div className="space-y-3">
                {crumbs}
                {!testament && (
                  <div className="overflow-hidden rounded-2xl border border-hairline">
                    {(["OT", "NT"] as const).map((t) => (
                      <button key={t} type="button" className={`${row} hover:bg-hairline/40`} onClick={() => setTestament(t)}>
                        <span>
                          {t === "OT" ? "Old Testament" : "New Testament"}
                          <span className="block text-xs text-muted">{BOOKS.filter((b) => b.testament === t).length} books</span>
                        </span>
                        <span className="text-muted">›</span>
                      </button>
                    ))}
                  </div>
                )}
                {testament && !section && (
                  <div className="overflow-hidden rounded-2xl border border-hairline">
                    {SECTIONS.filter((g) => BOOKS.find((b) => b.group === g)?.testament === testament).map((g) => {
                      const books = BOOKS.filter((b) => b.group === g);
                      return (
                        <button key={g} type="button" className={`${row} hover:bg-hairline/40`} onClick={() => setSection(g)}>
                          <span>
                            {SECTION_LABEL[g] ?? g}
                            {books.length > 1 && (
                              <span className="block text-xs text-muted">
                                {books[0].name} – {books[books.length - 1].name}
                              </span>
                            )}
                          </span>
                          <span className="text-muted">›</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {section && !book && (
                  <div className="overflow-hidden rounded-2xl border border-hairline">
                    {BOOKS.filter((b) => b.group === section).map((b) => {
                      const on = wholePicked(b.name);
                      return (
                        <div key={b.name} className={row}>
                          <button type="button" className="flex flex-1 items-baseline gap-2 text-left hover:text-accent" onClick={() => setBook(b.name)}>
                            <span className="font-medium">{b.name}</span>
                            <span className="text-xs text-muted">{b.chapters} ch ›</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggleWhole(b.name)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${on ? "border-accent bg-accent text-on-accent" : "border-accent text-accent"}`}
                          >
                            {on ? "✓ Whole book" : "Whole book"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {book && (
                  <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
                    {Array.from({ length: BOOKS.find((b) => b.name === book)?.chapters ?? 0 }, (_, i) => i + 1).map((c) => (
                      <button
                        key={c}
                        type="button"
                        disabled={wholePicked(book)}
                        onClick={() => toggleChapter(c)}
                        className={`tabular h-9 rounded-lg border text-sm ${
                          chapterPicked(c) ? "border-accent bg-accent text-on-accent" : "border-hairline bg-surface hover:border-accent"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                {section && !book && <p className="text-center text-xs text-muted">Tap a book&apos;s name to pick chapters.</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  spellCheck={false}
                  placeholder={"Luke 2\nIsaiah 9\nPsalm 96"}
                  aria-label="Passages"
                  className="tabular w-full rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm outline-none focus:border-accent"
                />
                <button type="button" onClick={addTyped} className={pill(false)}>
                  Add to the list
                </button>
              </div>
            )}
          </Card>
        </>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <div className="flex rounded-full border border-hairline bg-surface p-0.5">
            <button type="button" className={seg(paceKind === "weekly")} onClick={() => choosePace("weekly")}>
              Chapters a day
            </button>
            <button type="button" className={seg(paceKind === "finish")} onClick={() => choosePace("finish")}>
              Finish by
            </button>
          </div>

          {paceKind === "weekly" ? (
            <Card className="space-y-3 p-4">
              {!different && (
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Chapters a day</span>
                  {stepper(perDay, setPerDay, 1, 20, "chapters")}
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span>Different on some days</span>
                {toggle(
                  different,
                  (v) => {
                    if (v) setCounts(WD.map((_, d) => (readDays.includes(d) ? perDay : 0)));
                    setDifferent(v);
                  },
                  "Different on some days",
                )}
              </div>
              {different ? (
                <>
                  <div className="flex gap-1">
                    {WD.map((w, d) => (
                      <div key={d} className="flex-1 text-center text-[11px] text-muted">
                        {w}
                        <button
                          type="button"
                          aria-label={`Chapters on ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]}`}
                          onClick={() => setCounts((c) => c.map((n, i) => (i === d ? (n + 1) % 6 : n)))}
                          className={`tabular mt-1 block h-9 w-full rounded-lg text-base font-semibold ${counts[d] ? "bg-accent/10 text-ink" : "bg-hairline/40 text-muted"}`}
                        >
                          {counts[d] || "–"}
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted">Tap a day to change it; – skips it.</p>
                </>
              ) : (
                <ReadingDays value={readDays} onChange={setReadDays} chip={chip} />
              )}
            </Card>
          ) : (
            <>
              <Card className="flex items-center justify-between p-4">
                <span className="font-semibold">Finish by</span>
                <input
                  type="date"
                  value={finishISO}
                  min={startISO}
                  onChange={(e) => setFinishISO(e.target.value)}
                  className="h-10 rounded-full border border-hairline bg-surface px-4 text-sm"
                />
              </Card>
              <Card className="space-y-1 p-4">
                <span className="font-semibold">Reading days</span>
                <ReadingDays value={readDays} onChange={setReadDays} chip={chip} />
              </Card>
            </>
          )}

          <Card className="flex items-center justify-between gap-3 p-4">
            <span>
              <span className="block font-semibold">Even out by verses</span>
              <span className="block text-xs text-muted">Short chapters share a day</span>
            </span>
            {toggle(
              byVerses,
              (v) => {
                setVersesTouched(true);
                setByVerses(v);
              },
              "Even out by verses",
            )}
          </Card>

          <Card className="flex items-center justify-between p-4">
            <span className="font-semibold">Start</span>
            <input
              type="date"
              value={startISO}
              onChange={(e) => setStartISO(e.target.value)}
              className="h-10 rounded-full border border-hairline bg-surface px-4 text-sm"
            />
          </Card>

          {result?.error ? (
            <p className="text-sm font-medium text-red-700">{result.error}</p>
          ) : (
            doneOn && (
              <p className="text-sm font-semibold text-accent">
                {dated.length} reading {dated.length === 1 ? "day" : "days"} ·{" "}
                {paceKind === "finish" ? `about ${Math.round(size.verses / dated.length)} verses a day` : `done ${formatWeekday(doneOn)}, ${med(doneOn)}`}
              </p>
            )
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <div className="flex rounded-full border border-hairline bg-surface p-0.5">
            <button type="button" className={seg(mode === "add")} onClick={() => setMode("add")}>
              Alongside
            </button>
            <button type="button" className={seg(mode === "push")} onClick={() => setMode("push")}>
              Insert
            </button>
          </div>
          <p className="px-1 text-xs text-muted">
            {mode === "add"
              ? `An extra reading on those days; your plan still ends ${result?.oldEndISO ? med(result.oldEndISO) : "as it does"}.`
              : `Your plan waits until these are done${result?.endISO ? `, then ends ${med(result.endISO)}` : ""}.`}
          </p>
          <p className="px-1 text-[11px] font-semibold uppercase tracking-widest text-muted">Review</p>
          <Card className="px-4 py-1">
            {result?.error ? (
              <p className="py-3 text-sm text-red-700">{result.error}</p>
            ) : (
              <div className="max-h-96 divide-y divide-hairline overflow-y-auto">
                {dated.slice(0, 60).map((d) => (
                  <div key={d.iso} className="flex gap-3 py-2.5 text-sm">
                    <span className="tabular w-28 shrink-0 text-muted">
                      {formatWeekday(d.iso)}, {formatShortYear(d.iso)}
                    </span>
                    <span className="flex-1 font-semibold">{d.passage}</span>
                    <span className="tabular text-xs text-muted">{d.verses} v</span>
                  </div>
                ))}
                {dated.length > 60 && <p className="py-2.5 text-sm text-muted">{dated.length - 60} more days</p>}
              </div>
            )}
          </Card>
        </div>
      )}

      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => (step === 0 ? router.push(backHref) : setStep(step - 1))}
          className={pill(false)}
        >
          {step === 0 ? "Cancel" : "Back"}
        </button>
        {step < 2 ? (
          <button
            type="button"
            disabled={passages.length === 0 || (step === 1 && !!result?.error)}
            onClick={() => setStep(step + 1)}
            className={pill(true)}
          >
            {step === 0 ? "Next: pace" : "Next: where"}
          </button>
        ) : (
          <button type="button" disabled={pending || !result || !!result.error} onClick={save} className={pill(true)}>
            Add {dated.length} {dated.length === 1 ? "day" : "days"} of readings
          </button>
        )}
      </div>
    </div>
  );
}

/** The weekdays to read on, tapped on and off; the plan's days to start with. */
function ReadingDays({ value, onChange, chip }: { value: number[]; onChange: (v: number[]) => void; chip: (on: boolean) => string }) {
  return (
    <>
      <div className="flex gap-1.5 pt-1">
        {WD.map((w, d) => {
          const on = value.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]}
              onClick={() => onChange(on ? (value.length > 1 ? value.filter((x) => x !== d) : value) : [...value, d].sort())}
              className={chip(on)}
            >
              {w}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted">Your plan&apos;s days to start with.</p>
    </>
  );
}
