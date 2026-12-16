"use client";

import { useState } from "react";

// Copies the text of the code block it sits in. Reads the DOM (not a prop) so the source isn't shipped twice.
export default function Copy() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="h-7 rounded-[6px] px-2.5 font-mono text-2xs tracking-wide text-muted transition-colors hover:bg-sheet hover:text-ink"
      onClick={async (e) => {
        const code = e.currentTarget.closest("figure")?.querySelector("code")?.textContent ?? "";
        try {
          await navigator.clipboard.writeText(code);
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
    >
      <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
    </button>
  );
}
