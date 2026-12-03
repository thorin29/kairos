"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * An area page's Back (v0.836). A page that has its own screen open inside it
 * (a workout opened from Today's workouts) can take the press and go back one
 * screen there: it listens for "kairos:back" and cancels it. Otherwise this
 * is a plain link up a level.
 */
export const STEP_BACK_EVENT = "kairos:back";

export function StepBackLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        const ev = new Event(STEP_BACK_EVENT, { cancelable: true });
        if (!window.dispatchEvent(ev)) e.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
