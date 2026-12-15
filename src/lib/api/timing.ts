import { AsyncLocalStorage } from "node:async_hooks";
import { recordRequest } from "@/lib/health";

/**
 * Slow and large /api/v1 responses, logged (v0.872). `requireDevice` starts
 * the clock (before its first await, so the rest of the route shares it);
 * `apiOk` / `apiError` end it. Nothing is logged under the thresholds.
 * In the container log: `[slow] POST /api/v1/books/update 4210 ms · 200 · 2 KB`.
 */
type Clock = { start: number; method: string; path: string; device: { id: string; personId: string; personName: string } | null };
const clock = new AsyncLocalStorage<Clock>();

export const SLOW_MS = 1000;
export const BIG_BYTES = 512 * 1024;

export function startTiming(method: string, path: string): void {
  try {
    clock.enterWith({ start: performance.now(), method, path, device: null });
  } catch {
    // Timing is best-effort; never break a request over it.
  }
}

/** The phone making this request, once authenticated (v0.873: Health). */
export function timingDevice(device: { id: string; personId: string; personName: string }): void {
  const t = clock.getStore();
  if (t) t.device = device;
}

/** Ends the clock; the server's own time in ms (v0.876.3: sent to the
 *  phone as `Server-Timing`, so its slow-call notes tell the server's share
 *  from the network's), or null when nothing was timed. */
export function endTiming(status: number, bytes: number | null): number | null {
  const t = clock.getStore();
  if (!t) return null;
  const ms = Math.round(performance.now() - t.start);
  // Every response feeds Admin → Health (v0.873).
  recordRequest({ method: t.method, path: t.path, ms, status, bytes, device: t.device, slowMs: SLOW_MS });
  const big = bytes != null && bytes >= BIG_BYTES;
  if (ms < SLOW_MS && !big) return ms;
  const size = bytes != null ? ` · ${Math.round(bytes / 1024)} KB` : "";
  console.warn(`[${ms >= SLOW_MS ? "slow" : "big"}] ${t.method} ${t.path} ${ms} ms · ${status}${size}`);
  return ms;
}

/** `Server-Timing: app;dur=<ms>` (v0.876.3). */
export function serverTiming(ms: number | null): Record<string, string> {
  return ms == null ? {} : { "Server-Timing": `app;dur=${ms}` };
}
