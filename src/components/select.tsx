"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useState,
  type ChangeEvent,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { PickerChevron, PickerList, type PickerOption } from "@/components/picker-list";

/** Plain text of a label, for the pop-up's title fallback and empty checks. */
function textOf(n: ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (isValidElement(n)) return textOf((n.props as { children?: ReactNode }).children);
  return "";
}

/** The <option>s and <optgroup>s written as children, in order. */
function optionsOf(children: ReactNode, group?: string): PickerOption[] {
  const out: PickerOption[] = [];
  for (const c of Children.toArray(children)) {
    if (!isValidElement(c)) continue;
    const el = c as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean; label?: string }>;
    if (el.type === "option") {
      out.push({
        value: el.props.value != null ? String(el.props.value) : textOf(el.props.children),
        label: el.props.children,
        disabled: el.props.disabled,
        group,
      });
    } else if (el.type === "optgroup") {
      out.push(...optionsOf(el.props.children, el.props.label));
    } else if (el.type === Fragment) {
      out.push(...optionsOf(el.props.children, group));
    }
  }
  return out;
}

/**
 * A drop-in for <select> (0.912.0): same props and <option> children, and
 * onChange still gets `e.target.value`, but it opens the site's picker
 * instead of the browser's own list, which matches nothing else. With a
 * `name` it writes a hidden input, so it works in plain forms.
 */
export function Select({
  value,
  defaultValue,
  onChange,
  name,
  id,
  className = "",
  disabled,
  children,
  "aria-label": ariaLabel,
  title,
}: SelectHTMLAttributes<HTMLSelectElement> & { "aria-label"?: string }) {
  const options = optionsOf(children);
  const [inner, setInner] = useState<string>(defaultValue != null ? String(defaultValue) : (options.find((o) => !o.disabled)?.value ?? ""));
  const current = value != null ? String(value) : inner;
  const [open, setOpen] = useState(false);
  const picked = options.find((o) => o.value === current);
  const heading = () => {
    if (ariaLabel) return ariaLabel;
    if (title) return title;
    if (id && typeof document !== "undefined") {
      const l = document.querySelector(`label[for="${CSS.escape(id)}"]`)?.textContent?.trim();
      if (l) return l;
    }
    return "Choose";
  };
  const pick = (v: string) => {
    if (value == null) setInner(v);
    const target = { value: v, name: name ?? "", id: id ?? "" };
    onChange?.({ target, currentTarget: target } as unknown as ChangeEvent<HTMLSelectElement>);
  };
  const placeholder = picked && picked.value === "" && !textOf(picked.label).trim() ? "Choose" : null;
  return (
    <>
      <button
        type="button"
        id={id}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-between gap-2 text-left disabled:opacity-50 ${className}`}
      >
        <span className={`min-w-0 truncate ${placeholder || !picked ? "text-muted" : ""}`}>{placeholder ?? picked?.label ?? "Choose"}</span>
        <PickerChevron />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      {open && <PickerList title={heading()} value={current} options={options} onPick={pick} onClose={() => setOpen(false)} />}
    </>
  );
}
