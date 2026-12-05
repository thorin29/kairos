import Link from "next/link";
import { redirect } from "next/navigation";
import { todayISO } from "@/lib/dates";
import { currentUser } from "@/lib/user-session";
import { loadTracker } from "@/lib/bible/tracker-core";
import { BOOKS } from "@/lib/bible/books";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

const OT = "#7C3AED";
const NT = "#2563EB";

/** Every book, a card per section: times read and this time through. One
 *  testament at a time (v0.850), so it isn't one long scroll; it opens on the
 *  one still being read (New when the Old is done and the New isn't). */
export default async function BibleBooksPage({ searchParams }: { searchParams: Promise<{ mine?: string; t?: string }> }) {
  const { mine, t } = await searchParams;
  const me = mine ? await currentUser() : null;
  if (mine && !me) redirect("/bible");
  const tracker = await loadTracker(me?.id ?? null, todayISO());
  const testament: "OT" | "NT" =
    t === "nt" ? "NT" : t === "ot" ? "OT" : tracker.ot.progress >= 100 && tracker.nt.progress < 100 ? "NT" : "OT";
  const href = (k: "ot" | "nt") => `/bible/books?${mine ? `mine=${encodeURIComponent(mine)}&` : ""}t=${k}`;

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <Link href="/bible" className="text-sm text-muted hover:text-accent">
        ← Bible reading
      </Link>
      <header className="mb-6 mt-4 border-b border-hairline pb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">All books</h1>
        <p className="mt-1 text-muted">{me ? "Your reading" : "Family reading"}</p>
      </header>
      <div className="mb-5 flex gap-2">
        {(
          [
            ["ot", "OT", "Old Testament", tracker.ot.progress, OT],
            ["nt", "NT", "New Testament", tracker.nt.progress, NT],
          ] as const
        ).map(([k, key, label, pct, color]) => (
          <Link
            key={k}
            href={href(k)}
            aria-current={testament === key ? "page" : undefined}
            className="flex-1 rounded-full border px-4 py-2 text-center text-sm font-semibold"
            style={testament === key ? { background: color, borderColor: color, color: "#fff" } : { borderColor: "var(--color-hairline, #dce3ea)" }}
          >
            {label} · {pct}%
          </Link>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {tracker.sections.filter((s) => s.testament === testament).map((s) => {
          const color = s.testament === "OT" ? OT : NT;
          return (
            <Card key={s.key} className="space-y-3 p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">{s.label}</span>
                <span className="text-xs text-muted">
                  {s.progress}% · ×{s.times}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {tracker.books
                  .filter((b) => BOOKS.find((x) => x.name === b.key)?.group === s.key)
                  .map((b) => (
                    <div key={b.key} className="space-y-1 rounded-lg border border-hairline px-2 py-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs">{b.label}</span>
                        <span className="text-[11px] font-bold" style={{ color }}>
                          ×{b.times}
                        </span>
                      </div>
                      <span className="block h-1 rounded-full bg-hairline">
                        <span className="block h-1 rounded-full" style={{ width: `${b.progress}%`, background: color }} />
                      </span>
                    </div>
                  ))}
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
