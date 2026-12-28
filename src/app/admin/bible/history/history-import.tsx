"use client";

import { Select } from "@/components/select";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";
import { importHistoryAction, previewHistoryAction, removeHistoryAction, setHistoryProgressAction } from "@/lib/actions/bible-history";
import type { HistoryImportRow, HistoryPreview } from "@/lib/bible/history-import";

const med = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).format(new Date(`${iso}T00:00:00Z`));
const span = (a: string | null, b: string | null) => (a && b ? `${med(a)} – ${med(b)}` : "No dates");
const KIND: Record<string, string> = { bible: "Whole Bible", section: "Part of the Bible", book: "Book" };
const n = (x: number) => x.toLocaleString("en-US");

/** Pick who, pick a file, see what it adds, then import (0.886.0). */
export function HistoryImport({ people, imports }: { people: { id: string; name: string }[]; imports: HistoryImportRow[] }) {
  const router = useRouter();
  const [who, setWho] = useState("family");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  // Family history leads into the family plan; a person's is usually older.
  const [progress, setProgress] = useState(true);
  const [preview, setPreview] = useState<HistoryPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const owner = who === "family" ? null : who;

  async function pickFile(f: File | undefined) {
    setPreview(null);
    setDone(null);
    setError(null);
    if (!f) return;
    const t = await f.text();
    setText(t);
    if (!name) setName(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    start(async () => {
      const r = await previewHistoryAction(owner, t);
      if ("error" in r && !("plans" in r)) setError(r.error);
      else setPreview(r as HistoryPreview);
    });
  }

  function changeWho(v: string) {
    setWho(v);
    setProgress(v === "family");
    if (!text) return;
    start(async () => {
      const r = await previewHistoryAction(v === "family" ? null : v, text);
      if ("plans" in r) setPreview(r);
    });
  }

  function save() {
    start(async () => {
      const r = await importHistoryAction(owner, name, text, progress);
      if (r.error) return setError(r.error);
      setDone(`Imported ${n(preview?.chapters ?? 0)} chapters.`);
      setPreview(null);
      setText("");
      setFileName(null);
      router.refresh();
    });
  }

  const whoName = who === "family" ? "the family" : (people.find((p) => p.id === who)?.name ?? "");

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-5">
        <p className="text-sm text-muted">
          A CSV file with one line per day: <span className="font-mono text-xs">plan,date,passage</span>. The date is
          YYYY-MM-DD, or just a year for reading with no date. History counts toward times read and milestones,
          and toward current progress when it leads into the current plan.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Whose history</span>
            <Select value={who} onChange={(e) => changeWho(e.target.value)} className="h-10 w-full rounded-lg border border-hairline bg-surface px-3">
              <option value="family">Family (counts for everyone)</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="History" className="h-10 w-full rounded-lg border border-hairline bg-surface px-3" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex h-10 cursor-pointer items-center rounded-full bg-accent px-5 text-sm font-semibold text-white hover:opacity-90">
            Choose file
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setFileName(f?.name ?? null);
                void pickFile(f);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
          <span className="text-sm text-muted">{fileName ?? "No file chosen"}</span>
        </div>
        {busy && <p className="text-sm text-muted">Reading…</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
        {done && <p className="text-sm font-medium">{done}</p>}
      </Card>

      {preview && (
        <Card className="space-y-4 p-5">
          <p className="font-medium">
            Adds {n(preview.chapters)} chapters over {n(preview.days)} days for {whoName}
          </p>
          {preview.errors.length > 0 && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              <p className="mb-1 font-medium">Fix these lines first</p>
              {preview.errors.map((e) => (
                <p key={e}>{e}</p>
              ))}
            </div>
          )}
          <div className="divide-y divide-hairline text-sm">
            {preview.plans.map((p) => (
              <div key={p.name} className="grid grid-cols-[1fr_auto] gap-3 py-2">
                <span>
                  <span className="font-medium">{p.name}</span>
                  <span className="block text-xs text-muted">
                    {span(p.first, p.last)} · {KIND[p.kind] ?? "Plan"}
                  </span>
                </span>
                <span className="tabular text-right text-xs text-muted">
                  {n(p.chapters)} chapters
                  <span className="block">{n(p.days)} days</span>
                </span>
              </div>
            ))}
          </div>
          {(preview.already.length > 0 || preview.undatedMarks > 0) && (
            <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <p className="mb-1 font-medium">Already in Kairos for {whoName}</p>
              {preview.already.map((a) => (
                <p key={a.source}>
                  {a.source}: {n(a.chapters)} chapters in these dates
                </p>
              ))}
              {preview.undatedMarks > 0 && <p>Undated checklist marks: {n(preview.undatedMarks)} chapters</p>}
              <p className="mt-1 text-xs">If these are the same reading, it will count twice.</p>
            </div>
          )}
          <ProgressSwitch on={progress} onChange={setProgress} />
          <button
            type="button"
            disabled={busy || preview.errors.length > 0 || preview.days === 0}
            onClick={save}
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Import
          </button>
        </Card>
      )}

      <section>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted">Imported</p>
        {imports.length === 0 ? (
          <p className="text-sm text-muted">Nothing yet.</p>
        ) : (
          <Card className="divide-y divide-hairline p-0">
            {imports.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="min-w-0 flex-1 space-y-2">
                  <span className="block">
                    <span className="font-medium">{i.name}</span>
                    <span className="block text-xs text-muted">
                      {i.who} · {span(i.first, i.last)} · {n(i.chapters)} chapters
                    </span>
                  </span>
                  <ProgressSwitch
                    on={i.countsProgress}
                    disabled={busy}
                    onChange={(on) =>
                      start(async () => {
                        await setHistoryProgressAction(i.id, on);
                        router.refresh();
                      })
                    }
                  />
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (!confirm(`Remove "${i.name}"? Its readings and finished plans go too.`)) return;
                    start(async () => {
                      await removeHistoryAction(i.id);
                      router.refresh();
                    });
                  }}
                  className="text-sm font-medium text-muted hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}

/** Whether an import counts toward the progress bars (0.886.2). */
function ProgressSwitch({ on, onChange, disabled }: { on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm">
      <input type="checkbox" checked={on} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4" />
      <span>
        Counts toward current progress
        <span className="block text-xs text-muted">On when this reading leads into the current plan. Off: times read and milestones only.</span>
      </span>
    </label>
  );
}
