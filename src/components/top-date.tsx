"use client";

import { usePathname } from "next/navigation";

/**
 * Today's date, quietly pinned to the top-right corner. It reads the live path
 * on the client (the root layout doesn't re-render on in-app navigation), so it
 * reliably hides on the calendar — which shows its own month/year — and on the
 * full-screen auth pages.
 */
export function TopDate({ label }: { label: string }) {
  const path = usePathname();
  if (
    // The shared home's schedule card shows the date (v0.802).
    path === "/" ||
    path.startsWith("/calendar") ||
    path.startsWith("/bible") ||
    // Family map: the map runs to the corner, and a day has its own date (0.879.1).
    path.startsWith("/places") ||
    path.startsWith("/login") ||
    path.startsWith("/unlock")
  ) {
    return null;
  }
  return (
    <div className="tabular pointer-events-none fixed right-4 top-3 z-20 hidden text-sm font-medium text-muted md:block">
      {label}
    </div>
  );
}
