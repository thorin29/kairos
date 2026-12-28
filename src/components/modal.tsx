"use client";

import { useEffect, type ReactNode } from "react";

/**
 * The web's one overlay (v0.683; shared app-wide in 0.907.0): a full page,
 * like the app's FullPage — a top bar with Back and the title, the page
 * background, the content in a readable column. [small] is a centred pop-up
 * for short choices, confirmations, ⓘ and breakdowns, like the app's
 * AnimatedDialog. [footer] stays pinned under the content: on the page
 * background for a full page, under a hairline in a pop-up. [layer] lifts it
 * above another full-screen surface (a timer) when the default isn't enough.
 */
export function Modal({
  title,
  onClose,
  onBack,
  children,
  small,
  footer,
  layer = "z-50",
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  children: ReactNode;
  small?: boolean;
  footer?: ReactNode;
  layer?: string;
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
      <div className={`animate-backdrop-fade fixed inset-0 ${layer} flex items-center justify-center bg-black/40 p-4 text-left`} onClick={onClose}>
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl bg-surface shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex shrink-0 items-center gap-2 border-b border-hairline px-4 py-3">
            {onBack && (
              <button type="button" aria-label="Back" onClick={onBack} className="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-ground">
                &lsaquo;
              </button>
            )}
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
          <div className="min-h-0 space-y-4 overflow-y-auto px-4 py-4">{children}</div>
          {footer && <div className="shrink-0 border-t border-hairline px-4 py-3">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className={`fixed inset-0 ${layer} flex flex-col bg-ground text-left`}>
      <div className="shrink-0 border-b border-hairline bg-surface">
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
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 pb-10">{children}</div>
      </div>
      {footer && (
        <div className="shrink-0 border-t border-hairline bg-ground">
          <div className="mx-auto w-full max-w-3xl px-4 py-3">{footer}</div>
        </div>
      )}
    </div>
  );
}
