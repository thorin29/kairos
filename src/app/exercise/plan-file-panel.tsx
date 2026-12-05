"use client";

import { PRIMARY_BTN, SECONDARY_BTN, SECONDARY_LG } from "./buttons";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import {
  exportForAi,
  exportMyWorkouts,
  importWorkouts,
  loadHouseholdPlans,
  previewHouseholdPlan,
  previewWorkoutsImport,
  shareMyPlan,
  useHouseholdPlan,
  withdrawSharedPlan,
} from "@/lib/actions/workouts";
import { fileNameFor } from "@/lib/workouts/plan-file";
import { PlanLibrary } from "./my-plans";
import { BookmarkIcon, DownloadIcon, ShareIcon, UploadIcon } from "@/components/icons";
import type { ImportPreview, SharedPlanRow } from "@/lib/workouts/plan-share-run";

const PRIMARY = PRIMARY_BTN;
const QUIET = SECONDARY_BTN;

/**
 * The Workouts pages' one overlay (v0.683): a full page, like the app's —
 * a top bar with Back and the title, the page background, the content in a
 * readable column — so charts and lists get the whole screen. [small] keeps a
 * centred pop-up for short choices, confirmations and ⓘ.
 */
export function Modal({
  title,
  onClose,
  onBack,
  children,
  small,
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (onBack ?? onClose)();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, onClose]);

  if (small) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
        <div
          role="dialog"
          aria-label={title}
          className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl bg-surface shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
            <h3 className="min-w-0 flex-1 truncate text-base font-semibold">{title}</h3>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink"
            >
              ✕
            </button>
          </div>
          <div className="space-y-4 overflow-y-auto px-4 py-4">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex flex-col bg-ground">
      <div className="border-b border-hairline bg-surface">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-2 py-2 sm:px-4">
          <button
            type="button"
            aria-label="Back"
            onClick={onBack ?? onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-ink hover:bg-ground"
          >
            ‹
          </button>
          <h3 className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{title}</h3>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 pb-10">{children}</div>
      </div>
    </div>
  );
}

/** What bringing a plan in would do, and Replace / Add. */
export function ImportChoice({
  preview,
  busy,
  error,
  onPick,
}: {
  preview: ImportPreview;
  busy: boolean;
  error: string;
  onPick: (how: "replace" | "add") => void;
}) {
  const adds = [
    preview.newMovements.length ? `${preview.newMovements.length} new ${preview.newMovements.length === 1 ? "movement" : "movements"}` : null,
    preview.newWorkouts.length ? `${preview.newWorkouts.length} new ${preview.newWorkouts.length === 1 ? "workout" : "workouts"}` : null,
  ].filter(Boolean);
  return (
    <>
      <div className="space-y-1">
        {preview.name && <p className="text-[15px] font-semibold">{preview.name}</p>}
        {preview.notes && <p className="whitespace-pre-line text-sm">{preview.notes}</p>}
        {preview.summary ? (
          <p className="text-sm">{preview.summary}</p>
        ) : (
          <p className="text-sm text-muted">{preview.parts?.length ? "No workouts of its own, parts only." : "No plan, workouts only."}</p>
        )}
        {preview.parts && preview.parts.length > 0 && <p className="text-sm">Sets up {preview.parts.join(" · ")}</p>}
        {adds.length > 0 && <p className="text-xs text-muted">Adds {adds.join(" and ")} of your own.</p>}
        {preview.newMovements.length > 0 && <p className="text-xs text-muted">New: {preview.newMovements.map((m) => m.name).join(", ")}</p>}
        {preview.newWorkouts.length > 0 && <p className="text-xs text-muted">{preview.newWorkouts.join(", ")}</p>}
      </div>
      {preview.checks && preview.checks.length > 0 && (
        <ul className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          {preview.checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {(preview.entries > 0 || (preview.parts?.length ?? 0) > 0) && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm("Replace your whole weekly plan with this one? A running program ends.")) onPick("replace");
            }}
            className={`${PRIMARY} flex-1`}
          >
            Replace my plan
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => onPick("add")} className={QUIET}>
          {preview.entries > 0 || preview.parts?.length ? "Add to my plan" : "Add the workouts"}
        </button>
      </div>
    </>
  );
}

type Open = "menu" | "export" | "import" | "share" | "plans" | "mine" | "ai-out" | "ai-in" | null;

/**
 * Export, Import, Share this plan and Household plans (v0.618), each in its
 * own window.
 */
/** The actions window, or the actions in place on the Saved plans page. */
function MenuFrame({ inline, onClose, children }: { inline: boolean; onClose: () => void; children: ReactNode }) {
  return inline ? <>{children}</> : <Modal title="This plan" onClose={onClose}>{children}</Modal>;
}

export function PlanFilePanel({ userId, inline = false }: { userId: string; /** Saved plans page (v0.747): the four actions shown, not behind a button. */ inline?: boolean }) {
  const [open, setOpen] = useState<Open>(null);
  const [history, setHistory] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [text, setText] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [name, setName] = useState("");
  const [plans, setPlans] = useState<SharedPlanRow[] | null>(null);
  const [picked, setPicked] = useState<SharedPlanRow | null>(null);
  // Export for AI (v0.848): what to ask for, the text made, and the reply pasted back.
  const [ask, setAsk] = useState("");
  const [lifts, setLifts] = useState(true);
  const [pack, setPack] = useState("");
  const [copied, setCopied] = useState(false);
  const [reply, setReply] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const close = () => {
    setOpen(null);
    setError("");
    setDone("");
    setText(null);
    setPreview(null);
    setPicked(null);
    setPack("");
    setCopied(false);
    setReply("");
  };
  const show = (o: Open) => {
    close();
    setOpen(o);
    if (o === "plans") {
      setPlans(null);
      loadHouseholdPlans(userId)
        .then(setPlans)
        .catch(() => setError("Couldn't load the plans. Try again."));
    }
  };
  const added = (a: { plans: number; movements: number; workouts: number }) =>
    [
      `Done. ${a.plans} added to your plan`,
      a.workouts ? `${a.workouts} new ${a.workouts === 1 ? "workout" : "workouts"}` : null,
      a.movements ? `${a.movements} new ${a.movements === 1 ? "movement" : "movements"}` : null,
    ]
      .filter(Boolean)
      .join(" · ") + ".";

  const download = () =>
    start(async () => {
      try {
        const file = await exportMyWorkouts(userId, history);
        const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileNameFor(new Date().toLocaleDateString("en-CA"));
        a.click();
        URL.revokeObjectURL(url);
        close();
      } catch {
        setError("Couldn't make the file. Try again.");
      }
    });

  const readFile = (f: File | undefined) => {
    if (!f) return;
    setError("");
    f.text()
      .then((t) =>
        start(async () => {
          const r = await previewWorkoutsImport(userId, t);
          if (!r.ok) {
            setError(r.error);
            return;
          }
          setText(t);
          setPreview(r.preview);
        }),
      )
      .catch(() => setError("Couldn't read that file."));
  };

  return (
    <div>
      {/* One button at the foot of the plan (v0.624): save, share, export and
          import in a window. Opening a saved or household plan is with the
          programs (Start / Change program). */}
      {!inline && (
        <button
          type="button"
          onClick={() => show("menu")}
          className={`${SECONDARY_LG} w-full`}
        >
          <ShareIcon className="h-4 w-4" />
          Save, share or export
        </button>
      )}

      {(open === "menu" || inline) && (
        <MenuFrame inline={inline} onClose={close}>
          <div className="space-y-2">
            {(
              [
                ["mine", BookmarkIcon, "Save to My plans"],
                ["share", ShareIcon, "Share with the household"],
                ["export", DownloadIcon, "Export a file"],
                ["import", UploadIcon, "Import a file"],
                ["ai-out", DownloadIcon, "Export for AI"],
                ["ai-in", UploadIcon, "Import from AI"],
              ] as const
            ).map(([k, Icon, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => show(k)}
                className="flex w-full items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left text-sm font-semibold hover:border-accent"
              >
                <Icon className="h-5 w-5 text-accent" />
                {label}
              </button>
            ))}
          </div>
        </MenuFrame>
      )}

      {open === "export" && (
        <Modal title="Export" onClose={close}>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={history} onChange={(e) => setHistory(e.target.checked)} />
            Include everything I&rsquo;ve logged
          </label>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="button" disabled={busy} onClick={download} className={PRIMARY}>
            {busy ? "Making the file…" : "Download"}
          </button>
        </Modal>
      )}

      {open === "import" && (
        <Modal title="Import" onClose={close}>
          {done ? (
            <p className="text-sm" aria-live="polite">
              {done}
            </p>
          ) : preview && text ? (
            <ImportChoice
              preview={preview}
              busy={busy}
              error={error}
              onPick={(how) =>
                start(async () => {
                  const r = await importWorkouts(userId, text, how);
                  if (!r.ok) setError(r.error);
                  else setDone(added(r.added));
                })
              }
            />
          ) : (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => readFile(e.target.files?.[0])}
              />
              {error && <p className="text-sm text-red-700">{error}</p>}
              <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={PRIMARY}>
                {busy ? "Reading…" : "Choose a file"}
              </button>
            </>
          )}
        </Modal>
      )}

      {open === "ai-out" && (
        <Modal title="Export for AI" onClose={close}>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
            <li>Say what you want, then make the text.</li>
            <li>Copy it into an AI chat (ChatGPT, Claude, Gemini) and answer its questions.</li>
            <li>Paste its answer into Import from AI. You see everything before it changes your plan.</li>
          </ol>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-muted">What you want</span>
            <textarea
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="Get stronger and add goalie stretching, 5 days a week, 45 minutes, keep Sunday off."
              className="w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={lifts} onChange={(e) => setLifts(e.target.checked)} />
            Include my recent lifts
          </label>
          <p className="text-xs text-muted">It includes your plan, rest days, hockey days, equipment and the movement list. No names or contact details.</p>
          {error && <p className="text-sm text-red-700">{error}</p>}
          {pack ? (
            <>
              <textarea readOnly value={pack} rows={8} className="w-full rounded-xl border border-hairline bg-ground px-3 py-2 font-mono text-xs" />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void navigator.clipboard.writeText(pack).then(() => setCopied(true)).catch(() => setError("Couldn't copy. Select the text and copy it."))}
                  className={PRIMARY}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = URL.createObjectURL(new Blob([pack], { type: "text/plain" }));
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `kairos-plan-for-ai-${new Date().toLocaleDateString("en-CA")}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className={QUIET}
                >
                  Download
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                start(async () => {
                  try {
                    setPack(await exportForAi(userId, ask, lifts));
                  } catch {
                    setError("Couldn't make the text. Try again.");
                  }
                })
              }
              className={PRIMARY}
            >
              {busy ? "Making it…" : "Make the text"}
            </button>
          )}
        </Modal>
      )}

      {open === "ai-in" && (
        <Modal title="Import from AI" onClose={close}>
          {done ? (
            <p className="text-sm" aria-live="polite">
              {done}
            </p>
          ) : preview && text ? (
            <ImportChoice
              preview={preview}
              busy={busy}
              error={error}
              onPick={(how) =>
                start(async () => {
                  const r = await importWorkouts(userId, text, how);
                  if (!r.ok) setError(r.error);
                  else setDone(added(r.added));
                })
              }
            />
          ) : (
            <>
              <p className="text-sm text-muted">Paste the AI&apos;s whole answer, or just its JSON block.</p>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={10}
                className="w-full rounded-xl border border-hairline bg-surface px-3 py-2 font-mono text-xs outline-none focus:border-accent"
              />
              {error && <p className="text-sm text-red-700">{error}</p>}
              <button
                type="button"
                disabled={busy || reply.trim().length < 20}
                onClick={() =>
                  start(async () => {
                    setError("");
                    const r = await previewWorkoutsImport(userId, reply);
                    if (!r.ok) setError(r.error);
                    else {
                      setText(reply);
                      setPreview(r.preview);
                    }
                  })
                }
                className={PRIMARY}
              >
                {busy ? "Checking…" : "Check it"}
              </button>
            </>
          )}
        </Modal>
      )}

      {open === "share" && (
        <Modal title="Share this plan" onClose={close}>
          {done ? (
            <p className="text-sm" aria-live="polite">
              {done}
            </p>
          ) : (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-muted">Name</span>
                <input
                  autoFocus
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Three-day strength"
                  className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-sm outline-none focus:border-accent"
                />
              </label>
              {error && <p className="text-sm text-red-700">{error}</p>}
              <button
                type="button"
                disabled={busy || name.trim().length < 2}
                onClick={() =>
                  start(async () => {
                    const r = await shareMyPlan(userId, name);
                    if (!r.ok) setError(r.error);
                    else {
                      setDone(r.status === "APPROVED" ? "Shared with the household." : "Sent to a parent to approve.");
                      setName("");
                    }
                  })
                }
                className={PRIMARY}
              >
                Share
              </button>
            </>
          )}
        </Modal>
      )}

      {open === "mine" && (
        <Modal title="My plans" onClose={close}>
          <PlanLibrary userId={userId} kind="mine" onUsed={close} />
        </Modal>
      )}

      {open === "plans" && (
        <Modal
          title={picked ? picked.name : "Household plans"}
          onClose={close}
          onBack={
            picked
              ? () => {
                  setPicked(null);
                  setPreview(null);
                  setDone("");
                  setError("");
                }
              : undefined
          }
        >
          {picked ? (
            done ? (
              <p className="text-sm" aria-live="polite">
                {done}
              </p>
            ) : preview ? (
              <ImportChoice
                preview={preview}
                busy={busy}
                error={error}
                onPick={(how) =>
                  start(async () => {
                    const r = await useHouseholdPlan(userId, picked.id, how);
                    if (!r.ok) setError(r.error);
                    else setDone(added(r.added));
                  })
                }
              />
            ) : (
              <p className="text-sm text-muted">{error || "Loading…"}</p>
            )
          ) : !plans ? (
            <p className="text-sm text-muted">{error || "Loading…"}</p>
          ) : plans.length === 0 ? (
            <p className="rounded-xl bg-ground/50 p-3 text-sm text-muted">No household plans yet.</p>
          ) : (
            <div className="space-y-2">
              {plans.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-hairline px-4 py-3">
                  <button
                    type="button"
                    disabled={p.status !== "APPROVED"}
                    onClick={() => {
                      setPicked(p);
                      setPreview(null);
                      start(async () => {
                        const r = await previewHouseholdPlan(userId, p.id);
                        if (!r.ok) setError(r.error);
                        else setPreview(r.preview);
                      });
                    }}
                    className="min-w-0 flex-1 text-left disabled:cursor-default"
                  >
                    <span className="block truncate text-sm font-semibold">{p.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {[p.by, p.summary].filter(Boolean).join(" · ")}
                    </span>
                  </button>
                  {p.status === "PENDING" && (
                    <>
                      <span className="text-xs text-muted">Waiting</span>
                      <button
                        type="button"
                        onClick={() =>
                          start(async () => {
                            await withdrawSharedPlan(userId, p.id);
                            setPlans((cur) => (cur ?? []).filter((x) => x.id !== p.id));
                          })
                        }
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Withdraw
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
