"use client";

import { useEffect } from "react";

/**
 * A page left open across an update reloads itself (0.879.8). Moving around
 * inside Kairos never loads its code again, so the app's Family map (kept
 * open while the app is) and a wall tablet kept running the old version
 * after a deploy: a fix didn't show until the app was closed.
 *
 * Asks the server's version when the page comes back on screen and every
 * 15 minutes. A new one reloads the page, but not while someone is typing
 * into a field, so nothing half-written is lost; it's tried again later.
 */
const EVERY_MS = 15 * 60_000;

export function StaleReload({ version }: { version: string }) {
  useEffect(() => {
    let busy = false;
    const typing = () => {
      const el = document.activeElement;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || (el as HTMLElement).isContentEditable);
    };
    const check = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/v1/meta", { cache: "no-store" });
        if (!res.ok) return;
        const v = ((await res.json()) as { appVersion?: unknown }).appVersion;
        if (typeof v === "string" && v && v !== version && !typing()) window.location.reload();
      } catch {
        // Offline or restarting: try again next time.
      } finally {
        busy = false;
      }
    };
    const t = setInterval(check, EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", check);
    };
  }, [version]);
  return null;
}
