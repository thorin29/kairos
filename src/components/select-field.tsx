"use client";

import { useState } from "react";
import { PickerChevron, PickerList } from "@/components/picker-list";

/**
 * A choice field for the calendar's forms: a rounded field that opens the
 * site's picker (0.912.0; it was a list hanging under the field). Writes a
 * hidden input of `value` when given a `name`, so it drops into a plain form.
 */
export function SelectField({
  name,
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Choose",
  className = "",
}: {
  name?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex h-11 w-full items-center justify-between rounded-full border border-hairline bg-surface px-5 text-left outline-none focus:border-accent"
      >
        <span className={current ? "" : "text-muted"}>{current ? current.label : placeholder}</span>
        <PickerChevron />
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {open && options.length > 0 && (
        <PickerList title={ariaLabel ?? placeholder} value={value} options={options} onPick={onChange} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}
