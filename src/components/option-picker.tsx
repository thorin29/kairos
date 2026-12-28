"use client";

import { useState } from "react";
import { PickerChevron, PickerList } from "@/components/picker-list";

/** A choice from a list (0.911.0): a button showing the pick, and the site's picker. */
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
        <PickerChevron />
      </button>
      {open && (
        <PickerList
          title={title}
          value={value}
          options={options.map((o) => ({ value: o.key, label: o.label }))}
          onPick={onChange}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
