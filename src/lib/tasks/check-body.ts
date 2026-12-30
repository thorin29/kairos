/** A request's check-and-replace part (0.918.0): `{ checks: [6, 9], replace:
 *  12, lastReplaced: "YYYY-MM-DD" }`, or null when it isn't one. */
export function checkBody(v: unknown): { checks: number[]; replace: number; lastReplaced: string | null } | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const replace = Number(o.replace);
  if (!Number.isFinite(replace) || replace <= 0) return null;
  return {
    checks: Array.isArray(o.checks) ? o.checks.map(Number).filter((n) => Number.isFinite(n)) : [],
    replace,
    lastReplaced: typeof o.lastReplaced === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.lastReplaced) ? o.lastReplaced : null,
  };
}
