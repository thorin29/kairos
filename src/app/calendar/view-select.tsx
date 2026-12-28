"use client";

import { Select } from "@/components/select";

import { useRouter } from "next/navigation";

/** Day/Week/Month as a compact dropdown that navigates on change. */
export function CalendarViewSelect({
  view,
  options,
}: {
  view: string;
  options: { key: string; label: string; href: string }[];
}) {
  const router = useRouter();
  return (
    <Select
      aria-label="Calendar view"
      value={view}
      onChange={(e) => {
        const next = options.find((o) => o.key === e.target.value);
        if (next) router.push(next.href);
      }}
      className="h-8 rounded-full border border-hairline bg-surface px-3 text-sm font-medium text-ink outline-none transition-colors hover:border-accent focus:border-accent"
    >
      {options.map((o) => (
        <option key={o.key} value={o.key}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
