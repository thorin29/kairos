/**
 * Day extras (v0.667): mobility, stretching or an isometric workout added to
 * one day only from "+ Additional". A warm-up too (0.882.0), for a second one
 * on top of the plan's (legs and arms, say). On the day they show like plan entries,
 * under an id of their own ("extra_<id>"), and never hold up the day being
 * done. Pure.
 */
export type DayExtraKind = "warmup" | "mobility" | "stretching" | "iso" | "lifts";
/** What "+ Additional" adds. "lifts" (v0.903) comes from Lift more only. */
export const DAY_EXTRA_KINDS: readonly DayExtraKind[] = ["warmup", "mobility", "stretching", "iso"];
export const EXTRA_PREFIX = "extra_";
/** At most this many extras on one day. */
export const MAX_DAY_EXTRAS = 6;

export const isExtraId = (id: string | null | undefined): id is string => !!id && id.startsWith(EXTRA_PREFIX);
export const extraRowId = (id: string) => id.slice(EXTRA_PREFIX.length);
export const extraId = (rowId: string) => `${EXTRA_PREFIX}${rowId}`;
export const dayExtraKindOf = (v: unknown): DayExtraKind | null =>
  typeof v === "string" && (DAY_EXTRA_KINDS as readonly string[]).includes(v) ? (v as DayExtraKind) : null;
/** A stored extra's kind, Lift more's included. */
export const storedExtraKindOf = (v: unknown): DayExtraKind | null => (v === "lifts" ? "lifts" : dayExtraKindOf(v));
/** An extra with movements of its own (isometric, Lift more), shown as a plan
 *  entry; the rest are routines on their own cards. */
export const hasMoves = (kind: DayExtraKind) => kind === "iso" || kind === "lifts";

/** The plan category an extra shows under. */
export type ExtraCategory = "WARMUP" | "MOBILITY" | "STRETCHING" | "ISOMETRIC" | "WEIGHTS";
export const extraCategory = (kind: DayExtraKind): ExtraCategory =>
  kind === "warmup" ? "WARMUP" : kind === "mobility" ? "MOBILITY" : kind === "stretching" ? "STRETCHING" : kind === "lifts" ? "WEIGHTS" : "ISOMETRIC";
