"use client";

import { useState } from "react";

// Copies a code box: the given text (a terminal's commands only), or else the code it sits next to. Reads the DOM
// rather than a prop by default, so the source isn't shipped twice.
export default function Copy({ text }: { text?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="h-7 rounded-[6px] px-2.5 font-mono text-2xs tracking-wide text-code-faint transition-colors hover:bg-white/10 hover:text-code-ink"
      onClick={async (e) => {
        const box = e.currentTarget.closest("figure");
        const shown = box?.querySelector<HTMLElement>("[data-panel]:not([hidden]) pre code") ?? box?.querySelector<HTMLElement>("pre code");
        const code = text ?? shown?.textContent ?? "";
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
