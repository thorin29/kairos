"use client";

import type { ReactNode } from "react";
import { Modal } from "@/components/modal";

export type PickerOption = { value: string; label: ReactNode; disabled?: boolean; group?: string };

/**
 * The web's one way to choose from a list (0.912.0), like the app's option
 * picker: a small pop-up of rows, the current one marked, headings between
 * groups. Every select on the site opens this.
 */
export function PickerList({
  title,
  value,
  options,
  onPick,
  onClose,
}: {
  title: string;
  value: string;
  options: readonly PickerOption[];
  onPick: (value: string) => void;
  onClose: () => void;
}) {
  let lastGroup: string | undefined;
  return (
    <Modal small title={title} onClose={onClose}>
      <div role="radiogroup" aria-label={title} className="-my-1">
        {options.map((o, i) => {
          const heading = o.group && o.group !== lastGroup ? o.group : null;
          lastGroup = o.group;
          const on = o.value === value;
          return (
            <div key={`${o.group ?? ""}:${o.value}:${i}`}>
              {heading && <p className="pb-1 pt-3 text-[11px] font-bold uppercase tracking-widest text-muted">{heading}</p>}
              <button
                type="button"
                role="radio"
                aria-checked={on}
                disabled={o.disabled}
                onClick={() => {
                  onPick(o.value);
                  onClose();
                }}
                className="flex w-full items-center gap-3 border-b border-hairline py-2.5 text-left text-[15px] last:border-b-0 disabled:opacity-40"
              >
                <span
                  aria-hidden
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-accent" : "border-hairline"}`}
                >
                  {on && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                </span>
                <span className="min-w-0 flex-1">{o.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

/** The chevron a picker's button ends with. */
export function PickerChevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted" aria-hidden>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
