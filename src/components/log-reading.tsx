"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";
import { logReadingAction } from "@/lib/actions/bible-history";

/** "Log a reading" (0.886.0): something read outside any plan. Counts toward
 *  times read and totals; never moves a plan. */
export function LogReading({ userId, todayISO }: { userId: string; todayISO: string }) {
  const router = useRouter();
  const [passage, setPassage] = useState("");
  const [date, setDate] = useState(todayISO);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();
  return (
    <Card className="p-5">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await logReadingAction(userId, passage, date);
            if (r.error) return setMsg(r.error);
            setMsg(`Logged ${r.chapters} ${r.chapters === 1 ? "chapter" : "chapters"}.`);
            setPassage("");
            router.refresh();
          });
        }}
      >
        <label className="block min-w-[12rem] flex-1 text-sm">
          <span className="mb-1 block font-medium">Passage</span>
          <input
            value={passage}
            onChange={(e) => setPassage(e.target.value)}
            placeholder="John 3-4"
            maxLength={200}
            className="h-10 w-full rounded-lg border border-hairline bg-surface px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Read on</span>
          <input type="date" value={date} max={todayISO} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-lg border border-hairline bg-surface px-3" />
        </label>
        <button
          type="submit"
          disabled={busy || !passage.trim()}
          className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Log
        </button>
      </form>
      <p className="mt-2 text-xs text-muted">{msg ?? "Counts toward times read. It doesn't change your plan."}</p>
    </Card>
  );
}
