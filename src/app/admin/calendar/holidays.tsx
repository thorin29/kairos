"use client";

import { useState, useTransition } from "react";
import type { HolidayRow, HolidayGroup } from "@/lib/holidays";
import { saveHolidays, setHolidayColor, setHolidayImageAction } from "@/lib/actions/holidays";
import { avatarUrl } from "@/lib/avatars";
import { Card } from "@/components/ui";

const GROUP_ORDER: HolidayGroup[] = [
  "Federal",
  "Texas",
  "Religious",
  "Observance",
  "Seasonal",
];

/** Per-holiday on/off toggles, grouped, saving the whole set on each change. */
export function Holidays({
  rows,
  color,
}: {
  rows: HolidayRow[];
  color: string;
}) {
  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(rows.filter((r) => r.enabled).map((r) => r.key)),
  );
  const [swatch, setSwatch] = useState(color);
  const [, start] = useTransition();

  const toggle = (key: string) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      start(() => void saveHolidays([...next]));
      return next;
    });
  };

  const setMany = (keys: string[], on: boolean) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      for (const k of keys) {
        if (on) next.add(k);
        else next.delete(k);
      }
      start(() => void saveHolidays([...next]));
      return next;
    });
  };

  const groups = GROUP_ORDER.map((g) => ({
    group: g,
    items: rows.filter((r) => r.group === g),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        Holidays are computed for every year, so they never stop at year&rsquo;s
        end. Turn on exactly the ones you want; they show as all-day items in a
        shared color.
      </p>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Holiday color</span>
        <input
          type="color"
          value={swatch}
          onChange={(e) => {
            const c = e.target.value;
            setSwatch(c);
            start(() => void setHolidayColor(c));
          }}
          aria-label="Holiday color"
          className="h-8 w-12 cursor-pointer rounded border border-hairline bg-surface p-0.5"
        />
        <span className="tabular text-xs text-muted">{swatch}</span>
      </div>

      {groups.map(({ group, items }) => {
        const keys = items.map((i) => i.key);
        const allOn = items.every((i) => enabled.has(i.key));
        return (
          <div key={group}>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="font-display text-sm font-semibold uppercase tracking-widest text-muted">
                {group}
              </h4>
              <button
                type="button"
                onClick={() => setMany(keys, !allOn)}
                className="text-xs font-medium text-accent hover:underline"
              >
                {allOn ? "Turn all off" : "Turn all on"}
              </button>
            </div>
            <Card className="divide-y divide-hairline">
              {items.map((h) => {
                const on = enabled.has(h.key);
                return (
                  <div key={h.key} className="flex items-center gap-2 pr-3">
                  <button
                    type="button"
                    onClick={() => toggle(h.key)}
                    className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left"
                  >
                    <span
                      className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        on ? "bg-accent" : "bg-ink/15"
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          on ? "translate-x-4" : ""
                        }`}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        {h.label}
                      </span>
                      {h.greeting && (
                        <span className="block truncate text-xs text-muted">{h.greeting.replace("{name}", "Name")}</span>
                      )}
                    </span>
                    <span className="tabular shrink-0 text-xs text-muted">
                      {formatNext(h.nextISO)}
                    </span>
                  </button>
                  {(h.icon || h.image || h.greeting) && <HolidayPicture row={h} color={swatch} />}
                  </div>
                );
              })}
            </Card>
          </div>
        );
      })}
    </div>
  );
}

function formatNext(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The greeting's picture (v0.897): the drawn icon, or the owner's own image
 * (an emblem, a photo) in its place. Upload replaces; Use drawn icon goes back.
 */
function HolidayPicture({ row, color }: { row: HolidayRow; color: string }) {
  const [image, setImage] = useState(row.image);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const send = (file: File | null) =>
    start(async () => {
      const fd = new FormData();
      fd.set("key", row.key);
      if (file) fd.set("photo", file);
      const res = await setHolidayImageAction(fd);
      setError(res.error);
      if (!res.error) setImage(file ? URL.createObjectURL(file) : null);
    });
  const src = image ? (image.startsWith("blob:") ? image : avatarUrl(image, 128)) : null;
  return (
    <div className="flex shrink-0 items-center gap-2">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-8 w-8 object-contain" />
      ) : row.icon ? (
        <svg viewBox="0 0 24 24" aria-hidden className="h-7 w-7" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d={row.icon} />
        </svg>
      ) : null}
      <label className={`cursor-pointer text-xs font-semibold text-accent hover:underline ${busy ? "opacity-50" : ""}`}>
        {image ? "Change" : "Upload image"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) send(f);
            e.target.value = "";
          }}
        />
      </label>
      {image && (
        <button type="button" disabled={busy} onClick={() => send(null)} className="text-xs text-muted hover:underline">
          {row.icon ? "Use drawn icon" : "Remove"}
        </button>
      )}
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
