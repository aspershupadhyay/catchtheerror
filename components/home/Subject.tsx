"use client";

import { useEffect, useState } from "react";
import { toneVars } from "@/lib/color";
import type { Tone } from "@/lib/courses";

// The headline's moving part: a selector that cycles through what the library teaches, each in its course colour.
// All the words share one grid cell, so the box is always as wide as the longest one: nothing around it moves
// (no layout shift). Screen readers and search engines get the plain sentence; reduced motion keeps the first word.
const WORDS: { w: string; tone: Tone | null }[] = [
  { w: "tech", tone: null },
  { w: "AI", tone: "sky" },
  { w: "the web", tone: "butter" },
  { w: "Git", tone: "sage" },
  { w: "security", tone: "rose" },
  { w: "systems", tone: "lilac" },
];

export default function Subject() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((k) => (k + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);
  const t = WORDS[i].tone;
  return (
    <>
      <span className="sr-only">tech</span>
      <span
        aria-hidden="true"
        style={t ? toneVars(t) : undefined}
        className={`relative inline-grid justify-items-start text-left translate-y-[0.06em] items-center rounded-[0.22em] py-[0.02em] pl-[0.22em] pr-[0.9em] align-baseline leading-[1.05] transition-colors duration-500 ${
          t ? "bg-tone-card text-tone-ink" : "bg-ink text-desk"
        }`}
      >
        {WORDS.map((x, k) => (
          <span
            key={x.w}
            data-w={x.w}
            className={`[grid-area:1/1] whitespace-nowrap before:content-[attr(data-w)] transition-[opacity,translate] duration-500 ease-out ${
              k === i ? "translate-y-0 opacity-100" : k === (i + WORDS.length - 1) % WORDS.length ? "-translate-y-[0.35em] opacity-0" : "translate-y-[0.35em] opacity-0"
            }`}
          >
            {/* drawn by CSS, so the heading's text stays the plain sentence for search engines and screen readers */}
          </span>
        ))}
        {/* the selector's caret */}
        <svg viewBox="0 0 10 10" className="absolute right-[0.28em] top-1/2 size-[0.3em] -translate-y-1/2 opacity-60" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1.5 3.5 5 7l3.5-3.5" />
        </svg>
      </span>
    </>
  );
}
