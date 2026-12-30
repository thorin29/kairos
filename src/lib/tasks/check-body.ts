/** A request's check-and-replace part (0.918.0): `{ checks: [6, 9], replace:
 *  12, lastReplaced: "YYYY-MM-DD" }`, or null when it isn't one. */
export function checkBody(
  v: unknown,
  top?: { dueMinute?: unknown; reminders?: unknown },
): { checks: number[]; replace: number; lastReplaced: string | null; dueMinute?: number | null; reminders?: number[] } | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  // The app (0.673) leaves `replace` out when it's 12, its default, so a
  // missing one is 12 (0.919.1): without this the whole check was dropped and
  // the edit saved a plain task due today.
  const replace = o.replace == null ? 12 : Number(o.replace);
  if (!Number.isFinite(replace) || replace <= 0) return null;
  return {
    checks: Array.isArray(o.checks) ? o.checks.map(Number).filter((n) => Number.isFinite(n)) : [],
    replace,
    lastReplaced: typeof o.lastReplaced === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.lastReplaced) ? o.lastReplaced : null,
    // 0.919.0: reminders in `check`, or the request's own (older shape).
    ...(Array.isArray(o.reminders) || Array.isArray(top?.reminders)
      ? {
          reminders: ((Array.isArray(o.reminders) ? o.reminders : top!.reminders) as unknown[]).map(Number).filter((n) => Number.isFinite(n)),
          dueMinute: typeof o.dueMinute === "number" ? o.dueMinute : typeof top?.dueMinute === "number" ? (top.dueMinute as number) : null,
        }
      : {}),
  };
}
