"use client";

import { useState } from "react";

/** Copies the Health page as plain text in one tap (v0.874), to paste where it's needed. */
export function CopySummary({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className="inline-flex h-10 items-center rounded-full border border-hairline bg-surface px-4 text-sm font-semibold text-ink hover:border-accent"
    >
      {copied ? "Copied" : "Copy summary"}
    </button>
  );
}
