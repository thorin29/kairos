import type { ReactNode } from "react";
import { HomeTile } from "@/components/home-tile";

/**
 * The Bible home tile (v0.829): never more than two lines — today's family
 * reading, then how many days to catch up (red) or the person's own plan's
 * reading. Tapping it opens Today's reading, where readings are ticked.
 */
export function BibleTile({
  icon,
  color,
  href,
  family,
  late,
  personal,
}: {
  icon: ReactNode;
  color: string;
  href: string;
  /** Today's family reading, if the plan has one today. */
  family: { passage: string; done: boolean } | null;
  /** Family readings missed and not yet read. */
  late: number;
  personal: { passage: string; read: boolean } | null;
}) {
  const allDone = late === 0 && (family?.done ?? true) && (personal?.read ?? true) && (family != null || personal != null);
  const first = family ?? (personal ? { passage: personal.passage, done: personal.read } : null);
  return (
    <HomeTile
      icon={icon}
      color={color}
      label="Bible"
      state={allDone ? "done" : late > 0 ? "overdue" : "normal"}
      badge={late > 0 ? String(late) : null}
      href={href}
    >
      {allDone ? (
        <>
          <span className="text-[15px] font-semibold text-[#16a34a]">All read today</span>
          <span className="truncate text-xs text-muted">{[family?.passage, personal?.passage].filter(Boolean).join(" · ")}</span>
        </>
      ) : (
        <>
          <span className={`truncate text-[15px] font-semibold ${first?.done ? "text-muted line-through" : ""}`}>
            {first?.passage ?? "Catch up"}
          </span>
          {late > 0 ? (
            <span className="text-xs font-semibold text-red-700">
              +{late} day{late === 1 ? "" : "s"} to catch up
            </span>
          ) : family && personal ? (
            <span className="truncate text-xs text-muted">
              <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#7c3aed] align-middle" />
              Mine: <span className={personal.read ? "line-through" : ""}>{personal.passage}</span>
            </span>
          ) : null}
        </>
      )}
    </HomeTile>
  );
}
