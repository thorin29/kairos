import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Slow and large /api/v1 responses, logged (v0.872). `requireDevice` starts
 * the clock (before its first await, so the rest of the route shares it);
 * `apiOk` / `apiError` end it. Nothing is logged under the thresholds.
 * In the container log: `[slow] POST /api/v1/books/update 4210 ms · 200 · 2 KB`.
 */
const clock = new AsyncLocalStorage<{ start: number; method: string; path: string }>();

export const SLOW_MS = 1000;
export const BIG_BYTES = 512 * 1024;

export function startTiming(method: string, path: string): void {
  try {
    clock.enterWith({ start: performance.now(), method, path });
  } catch {
    // Timing is best-effort; never break a request over it.
  }
}

export function endTiming(status: number, bytes: number | null): void {
  const t = clock.getStore();
  if (!t) return;
  const ms = Math.round(performance.now() - t.start);
  const big = bytes != null && bytes >= BIG_BYTES;
  if (ms < SLOW_MS && !big) return;
  const size = bytes != null ? ` · ${Math.round(bytes / 1024)} KB` : "";
  console.warn(`[${ms >= SLOW_MS ? "slow" : "big"}] ${t.method} ${t.path} ${ms} ms · ${status}${size}`);
}
