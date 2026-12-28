"use client";

import { useState } from "react";
import { Modal } from "@/components/modal";

/**
 * A choice from a list (0.911.0), the way the app's option picker works:
 * a button showing the pick, and a pop-up list to choose from, in place of
 * the browser's own drop-down, which draws a list that matches nothing else.
 */
export function OptionPicker({
  title,
  value,
  options,
  onChange,
  className = "",
}: {
  title: string;
  value: string;
  options: readonly { key: string; label: string }[];
  onChange: (key: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.key === value);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`inline-flex h-9 max-w-full items-center gap-2 rounded-full border border-hairline bg-surface px-3 text-sm hover:border-accent ${className}`}
      >
        <span className="truncate">{current?.label ?? title}</span>
        <span aria-hidden className="text-muted">
          ›
        </span>
      </button>
      {open && (
        <Modal small title={title} onClose={() => setOpen(false)}>
          <div role="radiogroup" aria-label={title} className="-my-1 divide-y divide-hairline">
            {options.map((o) => (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={o.key === value}
                onClick={() => {
                  onChange(o.key);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 py-2.5 text-left text-[15px]"
              >
                <span
                  aria-hidden
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${o.key === value ? "border-accent" : "border-hairline"}`}
                >
                  {o.key === value && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                </span>
                {o.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
