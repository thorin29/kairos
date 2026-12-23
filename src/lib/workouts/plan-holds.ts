// What a weekday holds besides one kind of entry, for "moves to Tuesday
// (Upper body)" lines (stretching, splits, parts). Pure.

type HoldRow = { dayOfWeek: number; name: string; isRest: boolean };

export function holdsOf<R extends HoldRow>(rows: R[], dow: number, counts: (r: R) => boolean): string {
  const own = rows.filter((r) => r.dayOfWeek === dow && counts(r));
  if (own.some((r) => r.isRest)) return "Rest";
  const names = [...new Set(own.map((r) => r.name.split(" · ")[0]))];
  return names.length ? names.join(" · ").slice(0, 40) : "Nothing planned";
}
