"use client";

import { useEffect, type ReactNode } from "react";

/**
 * A centred pop-up of a fixed size (v0.803): it doesn't grow or shrink as
 * its content changes, so stepping through it doesn't make it jump. The body
 * scrolls; the footer stays put.
 *
 * [page] (0.906.0) shows it as a full page instead, the way the app shows
 * the same flows: a top bar with Back, the content on one white card, the
 * footer pinned on the page background. For anything you fill in or step
 * through; the pop-up stays for short choices.
 */
export function Popup({
  title,
  onClose,
  onBack,
  footer,
  children,
  page,
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  footer?: ReactNode;
  children: ReactNode;
  page?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (onBack ?? onClose)();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, onClose]);
  if (page) {
    return (
      <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex flex-col bg-ground text-left">
        <div className="shrink-0 border-b border-hairline bg-surface">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-2 py-2 sm:px-4">
            <button
              type="button"
              aria-label="Back"
              onClick={onBack ?? onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-ink hover:bg-ground"
            >
              &lsaquo;
            </button>
            <h3 className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{title}</h3>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-4 pb-10">
            <div className="rounded-2xl border border-hairline bg-surface p-4">{children}</div>
          </div>
        </div>
        {footer && (
          <div className="shrink-0 border-t border-hairline bg-ground">
            <div className="mx-auto w-full max-w-3xl px-4 py-3">{footer}</div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 text-left" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-[min(34rem,90dvh)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-hairline px-4 py-3">
          {onBack && (
            <button type="button" aria-label="Back" onClick={onBack} className="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-ground">
              &lsaquo;
            </button>
          )}
          <h2 className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-ink">
            &#10005;
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-hairline px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}
