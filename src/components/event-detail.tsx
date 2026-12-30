"use client";

import { RewardTrophy } from "@/components/reward-trophy";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setSportPlaying } from "@/lib/actions/sport";
import { createPortal } from "react-dom";
import type { GridEvent } from "@/lib/queries/calendar";
import { AttendeeList } from "@/components/attendance";
import { classDueItems } from "@/lib/actions/school";
import { bgUrl } from "@/lib/event-bg";
import { SCHOOL_TYPE_LABEL } from "@/lib/school";
import {
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  SchoolIcon,
  LinkIcon,
  MapPinIcon,
} from "@/components/icons";

const KIND_LABEL: Record<string, string> = {
  CLASS: "Class",
  WORK: "Work",
  APPOINTMENT: "Appointment",
  BIRTHDAY: "Birthday",
  ANNIVERSARY: "Anniversary",
  EXTERNAL: "Subscribed",
  OTHER: "Medical / Dental",
  PAUSE: "Vacation / Break",
  HOLIDAY: "Holiday",
  SCHOOLWORK: "School work",
};

const W = 340;
const GAP = 6;

/** A small copy-of-an-svg duplicate glyph (two offset rounded rects). */
function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H6a2 2 0 0 0-2 2v7.5A1.5 1.5 0 0 0 5.5 15" />
    </svg>
  );
}

/**
 * The detail popup for a calendar event. Opens on a single click, anchored
 * beside the clicked block on whichever side has more room. Shows the category,
 * owner, time and recurrence, plus — for a class meeting — who has work due and
 * what. Edit / duplicate / delete are offered only where they apply; a
 * subscribed-feed event or a synthesized item (birthday, school-work marker) is
 * read-only.
 */
export function EventDetail({
  event,
  anchor,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  event: GridEvent;
  anchor: DOMRect;
  onClose: () => void;
  onEdit: (scope: "single" | "series" | "future") => void;
  onDuplicate: () => void;
  onDelete: (
    scope: "all" | "future" | "one",
  ) => Promise<{ error?: string | null } | void>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; maxH: number }>(
    () => place(anchor, 320),
  );
  const [confirming, setConfirming] = useState(false);
  const [editScope, setEditScope] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [banner, setBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSchoolWork = event.kind === "SCHOOLWORK";
  const noEventRow = !event.eventId || isSchoolWork;
  const readOnly = event.external || noEventRow;
  const isClass = event.kind === "CLASS";

  const actionButtons = (overlay: boolean) => (
    <>
      {!readOnly && (
        <>
          <IconBtn
            overlay={overlay}
            label="Edit"
            onClick={() =>
              event.recurring ? setEditScope(true) : onEdit("series")
            }
          >
            <PencilIcon className="h-4 w-4" />
          </IconBtn>
          <IconBtn overlay={overlay} label="Duplicate" onClick={onDuplicate}>
            <CopyIcon className="h-4 w-4" />
          </IconBtn>
          <IconBtn
            overlay={overlay}
            label="Delete"
            onClick={() => setConfirming(true)}
            danger
          >
            <TrashIcon className="h-4 w-4" />
          </IconBtn>
          {!overlay && <span className="mx-1 h-5 w-px bg-hairline" />}
        </>
      )}
      <IconBtn overlay={overlay} label="Close" onClick={onClose}>
        <CloseIcon className="h-4 w-4" />
      </IconBtn>
    </>
  );

  // Re-place once we know the real height, and again whenever the delete
  // confirm box opens or swaps size — otherwise a popup anchored near the
  // bottom would grow its options off the bottom of the screen.
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 320;
    setPos(place(anchor, h));
  }, [anchor, confirming, editScope]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const kindLabel =
    KIND_LABEL[event.kind] ?? event.calendarName ?? event.kind ?? "Event";
  const CategoryIcon = isClass ? SchoolIcon : CalendarIcon;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[60]" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          left: pos.left,
          top: pos.top,
          width: W,
          maxHeight: pos.maxH,
        }}
        className="absolute flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-xl"
      >
        {event.bgKey && (
          // Hidden probe: only reveal the banner once the art actually loads, so a
          // missing image never flashes a broken-image icon.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgUrl(event.bgKey)}
            alt=""
            aria-hidden
            onLoad={() => setBanner(true)}
            onError={() => setBanner(false)}
            style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
          />
        )}

        {banner ? (
          // Art present: a taller banner with the actions overlaid top-right, so the
          // image gets the room instead of a separate control row beneath it.
          <div className="relative aspect-video w-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bgUrl(event.bgKey!)}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/30" />
            <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5">
              {actionButtons(true)}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-0.5 px-2 pt-2">
            {actionButtons(false)}
          </div>
        )}

        <div className="overflow-y-auto px-4 pb-4 pt-1">
          <div className="flex gap-3">
            <span
              className="mt-1 w-1.5 shrink-0 self-stretch rounded-full"
              style={{ backgroundColor: event.color }}
            />
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold leading-tight">
                {event.reward && <RewardTrophy className="mr-1.5 h-5 w-5" />}
                {event.title}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {event.allDay
                  ? "All day"
                  : `${dateLong(event.dayISO)} \u00b7 ${event.timeLabel}`}
              </p>
              {event.allDay && (
                <p className="text-sm text-muted">{dateLong(event.dayISO)}</p>
              )}
              {event.recurLabel && (
                <p className="text-xs text-muted">{event.recurLabel}</p>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-hairline pt-3 text-sm">
            <div className="flex items-center gap-2 text-muted">
              <CategoryIcon className="h-4 w-4 shrink-0" />
              <span>{kindLabel}</span>
            </div>
            <div className="flex items-start gap-2 text-muted">
              <AttendeeList event={event} align="start" />
              {/* 0.920.0: a sport calendar's game — who's playing this one. */}
              {event.play && event.play.length > 0 && <PlayRows event={event} />}
            </div>
            {event.location && (
              <div className="flex items-start gap-2 text-muted">
                <MapPinIcon className="h-4 w-4 shrink-0" />
                <span className="min-w-0 break-words">{event.location}</span>
              </div>
            )}
            {event.external && event.calendarName && (
              <div className="flex items-center gap-2 text-muted">
                <LinkIcon className="h-4 w-4 shrink-0" />
                <span>{event.calendarName} (subscribed)</span>
              </div>
            )}
            {event.feedTitle && (
              <div className="text-muted">
                <span className="break-words">{event.feedTitle}</span>
              </div>
            )}
            {isSchoolWork && event.schoolType && (
              <div className="flex items-center gap-2 text-muted">
                <SchoolIcon className="h-4 w-4 shrink-0" />
                <span>
                  {(SCHOOL_TYPE_LABEL as Record<string, string>)[
                    event.schoolType
                  ] ?? "Work"}{" "}
                  due
                  {event.schoolClassName ? ` \u00b7 ${event.schoolClassName}` : ""}
                </span>
              </div>
            )}
          </div>

          {/* The note, under the details and above anything else. Shown for any
              event that has one — including a subscribed feed's description,
              which is the same field — and the popup already scrolls, so a long
              one can't push the actions off. */}
          {event.notes && (
            <div className="mt-3 border-t border-hairline pt-3">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Notes
              </p>
              <p className="whitespace-pre-wrap break-words text-sm">
                {event.notes}
              </p>
            </div>
          )}

          {isClass && (
            <ClassDue eventId={event.eventId} dayISO={event.dayISO} />
          )}


          {editScope && (
            <div className="mt-4 rounded-lg border border-hairline bg-ground p-3">
              <p className="text-sm font-medium">
                This event repeats. What should be edited?
              </p>
              <div className="mt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => onEdit("single")}
                  className="inline-flex h-9 w-full items-center justify-center rounded-full bg-accent text-xs font-medium text-on-accent transition-opacity hover:opacity-90"
                >
                  This event only
                </button>
                <button
                  type="button"
                  onClick={() => onEdit("future")}
                  className="inline-flex h-9 w-full items-center justify-center rounded-full bg-accent text-xs font-medium text-on-accent transition-opacity hover:opacity-90"
                >
                  This and future events
                </button>
                <button
                  type="button"
                  onClick={() => onEdit("series")}
                  className="inline-flex h-9 w-full items-center justify-center rounded-full bg-accent text-xs font-medium text-on-accent transition-opacity hover:opacity-90"
                >
                  All events in the series
                </button>
                <button
                  type="button"
                  onClick={() => setEditScope(false)}
                  className="inline-flex h-9 w-full items-center justify-center rounded-full border border-hairline bg-surface text-xs font-medium text-muted transition-colors hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {confirming && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
              {(() => {
                const runDelete = async (
                  scope: "all" | "future" | "one",
                ) => {
                  setDeleting(true);
                  setError(null);
                  const res = await onDelete(scope);
                  if (res && res.error) {
                    setError(res.error);
                    setDeleting(false);
                  } else {
                    onClose();
                  }
                };

                if (event.recurring) {
                  return (
                    <>
                      <p className="text-sm font-medium text-red-800">
                        This event repeats. What should be deleted?
                      </p>
                      {error && (
                        <p className="mt-1 text-xs text-red-700">{error}</p>
                      )}
                      <div className="mt-2 space-y-2">
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => runDelete("one")}
                          className="inline-flex h-9 w-full items-center justify-center rounded-full bg-red-600 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                        >
                          This event only
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => runDelete("future")}
                          className="inline-flex h-9 w-full items-center justify-center rounded-full bg-red-600 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                        >
                          This and all future events
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => runDelete("all")}
                          className="inline-flex h-9 w-full items-center justify-center rounded-full bg-red-600 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                        >
                          All events in the series
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => setConfirming(false)}
                          className="inline-flex h-9 w-full items-center justify-center rounded-full border border-hairline bg-surface text-xs font-medium text-muted transition-colors hover:text-ink disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  );
                }

                return (
                  <>
                    <p className="text-sm font-medium text-red-800">
                      Delete this event?
                    </p>
                    {error && (
                      <p className="mt-1 text-xs text-red-700">{error}</p>
                    )}
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => runDelete("all")}
                        className="inline-flex h-8 flex-1 items-center justify-center rounded-full bg-red-600 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                      >
                        {deleting ? "Deleting\u2026" : "Delete"}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirming(false)}
                        className="inline-flex h-8 flex-1 items-center justify-center rounded-full border border-hairline bg-surface text-xs font-medium text-muted transition-colors hover:text-ink disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ClassDue({
  eventId,
  dayISO,
}: {
  eventId: string;
  dayISO: string;
}) {
  const [items, setItems] = useState<
    { student: string; title: string; type: string }[] | null
  >(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    classDueItems(eventId, dayISO)
      .then((res) => {
        if (live) setItems(res?.items ?? []);
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [eventId, dayISO]);

  if (loading) {
    return (
      <p className="mt-3 border-t border-hairline pt-3 text-xs text-muted">
        Checking for work due…
      </p>
    );
  }
  if (!items || items.length === 0) return null;

  return (
    <div className="mt-3 border-t border-hairline pt-3">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        Due this class
      </p>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="text-sm">
            <span className="font-medium">{it.title}</span>
            <span className="text-muted">
              {" \u2014 "}
              {it.student}
              {it.type
                ? ` \u00b7 ${(SCHOOL_TYPE_LABEL as Record<string, string>)[it.type] ?? it.type}`
                : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  danger,
  overlay,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  overlay?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
        overlay
          ? danger
            ? "bg-black/45 text-white hover:bg-red-600/85"
            : "bg-black/45 text-white hover:bg-black/65"
          : danger
            ? "text-muted hover:bg-red-50 hover:text-red-700"
            : "text-muted hover:bg-ground hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function CloseIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/** Place the popup beside the anchor, on the side with more room, touching it. */
function place(anchor: DOMRect, height: number) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 768;
  const spaceRight = vw - anchor.right;
  const spaceLeft = anchor.left;

  let left: number;
  if (spaceRight >= W + GAP || spaceRight >= spaceLeft) {
    left = Math.min(anchor.right + GAP, vw - W - 8);
  } else {
    left = Math.max(8, anchor.left - W - GAP);
  }

  const maxH = vh - 16;
  const h = Math.min(height, maxH);
  const top = Math.max(8, Math.min(anchor.top, vh - h - 8));
  return { left, top, maxH };
}

function dateLong(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "I'm playing" / "Not playing" on a sport calendar's game (0.920.0): a row
 *  per person on the calendar, from their days unless they said otherwise. */
function PlayRows({ event }: { event: GridEvent }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [play, setPlay] = useState(event.play ?? []);
  const eventId = event.eventId;
  const flip = (userId: string, playing: boolean) =>
    start(async () => {
      setPlay((p) => p.map((x) => (x.userId === userId ? { ...x, playing } : x)));
      await setSportPlaying(eventId, userId, event.startDayISO ?? event.dayISO, playing);
      router.refresh();
    });
  return (
    <div className="mt-2 space-y-1.5">
      {play.map((p) => (
        <div key={p.userId} className="flex items-center gap-2 text-sm">
          <span className={`min-w-0 flex-1 ${p.playing ? "font-medium" : "text-muted"}`}>
            {p.name} · {p.playing ? "Playing" : "Not playing"}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => flip(p.userId, !p.playing)}
            className="shrink-0 rounded-full border border-hairline px-3 py-1 text-xs font-semibold hover:border-accent disabled:opacity-60"
          >
            {p.playing ? "Not playing" : "I'm playing"}
          </button>
        </div>
      ))}
    </div>
  );
}
