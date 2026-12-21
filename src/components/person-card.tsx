import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/colors";
import { PersonAvatar } from "@/components/person-filter";
import type { PersonSummary } from "@/lib/queries/overview";
import { CompletionBar } from "./completion-bar";
/**
 * A person on the shared home. Every card the same size (v0.801). Since
 * v0.838 what's waiting on them (questions after a class or a sport, money
 * to approve, a new term, a shopping run) isn't stacked on the card: a pill
 * says how many, and their page lists them as Action items.
 */
export function PersonCard({
  person,
  actionCount = 0,
}: {
  person: PersonSummary;
  actionCount?: number;
}) {
  const href = `/person/${person.id}`;
  const dense = person.categories.length >= 5;
  // Every card the same size (v0.801), whatever it holds. Five or more areas
  // go one per line so they fit; only a seven-area day would still scroll.
  return (
    <div className="hover-bounce group relative flex h-[21rem] flex-col rounded-xl border border-hairline bg-surface p-5 transition-colors hover:border-accent">
      {/* Stretched link: the whole card navigates, except the interactive
          prompts, which sit above it. */}
      <Link href={href} aria-label={person.name} className="absolute inset-0 z-0 rounded-xl" />

      <div className="pointer-events-none relative z-[1] flex shrink-0 items-start justify-between gap-3">
        <PersonAvatar
          name={person.name}
          color={person.color}
          avatarPath={person.avatarPath}
          avatarPosition={person.avatarPosition}
        />
        <span className="tabular text-lg font-medium">
          {person.percent === null ? <span className="text-base text-muted">&mdash;</span> : `${person.percent}%`}
        </span>
      </div>

      <div className="relative z-[1] mt-3 min-h-0 flex-1 overflow-y-auto">
        <Link href={href} className="block" tabIndex={-1}>
          {person.paused ? (
            <p className="text-sm text-muted">
              <span className="font-medium text-accent">Paused</span> for {person.paused}.
              {person.categories.length === 0 && " Nothing due while you're away."}
            </p>
          ) : person.categories.length === 0 ? (
            <p className="text-sm text-muted">Nothing scheduled today.</p>
          ) : null}

          {person.categories.length > 0 && !dense && (
            <ul className="space-y-3">
              {person.categories.map((c) => (
                <li key={c.category}>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span>{CATEGORY_LABELS[c.category]}</span>
                    <Count c={c} />
                  </div>
                  <CompletionBar percent={c.percent} overdue={c.overdue} total={c.total} />
                </li>
              ))}
            </ul>
          )}
          {/* Five or more areas don't fit the fixed card stacked, so each becomes
              one line — label, bar, count — instead of scrolling (v0.879.9). */}
          {dense && (
            <ul className={person.categories.length >= 6 ? "space-y-2" : "space-y-3"}>
              {person.categories.map((c) => (
                <li key={c.category} className="flex items-center gap-3 text-sm">
                  <span className="w-[6.5rem] shrink-0 truncate">{CATEGORY_LABELS[c.category]}</span>
                  <span className="min-w-0 flex-1">
                    <CompletionBar percent={c.percent} overdue={c.overdue} total={c.total} />
                  </span>
                  <span className="w-[5.5rem] shrink-0 text-right">
                    <Count c={c} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Link>

      </div>

      {(person.total > 0 || actionCount > 0) && (
        <div className="relative z-[1] mt-3 flex shrink-0 items-center justify-between gap-2">
          <p className="pointer-events-none text-xs text-muted">
            {person.total > 0 ? `${person.complete} of ${person.total} done` : ""}
          </p>
          {actionCount > 0 && (
            <Link
              href={`${href}#actions`}
              className="tabular shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:border-amber-500"
            >
              {actionCount} action {actionCount === 1 ? "item" : "items"} &rsaquo;
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function Count({ c }: { c: PersonSummary["categories"][number] }) {
  return (
    <span className="tabular shrink-0 whitespace-nowrap text-xs text-muted">
      {c.complete}/{c.total}
      {c.overdue > 0 && <span className="ml-2 font-medium text-red-700">{c.overdue} late</span>}
    </span>
  );
}
