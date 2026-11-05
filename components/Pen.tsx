"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The red pen: every emphasis on the site is a hand-drawn gesture that draws itself when it scrolls into view.
const GESTURES = {
  underline: { box: "0 0 200 20", d: "M4 13 C40 9 80 14 118 10 S180 8 196 12" },
  circle: { box: "0 0 120 80", d: "M92 12 C62 2 14 10 8 38 C3 62 38 76 68 74 C100 72 117 56 114 36 C111 16 88 6 58 8 C44 9 32 14 24 21" },
  strike: { box: "0 0 200 20", d: "M4 11 C50 8 120 13 196 9" },
  tick: { box: "0 0 80 70", d: "M6 38 C14 44 22 52 28 62 C38 40 54 18 76 6" },
} as const;

export type Gesture = keyof typeof GESTURES;

export function PenMark({ kind, className = "" }: { kind: Gesture; className?: string }) {
  const g = GESTURES[kind];
  return (
    <svg className={`pen pen-${kind} ${className}`} viewBox={g.box} preserveAspectRatio="none" aria-hidden="true">
      <path d={g.d} pathLength={1} />
    </svg>
  );
}

// Wraps words with a pen gesture drawn over (or under) them.
export function Marked({ kind, children }: { kind: Gesture; children: ReactNode }) {
  return (
    <span className={`marked marked-${kind}`}>
      {children}
      <PenMark kind={kind} />
    </span>
  );
}

// Adds .drawn to every [data-draw] element once it is on screen, so the pen draws as you read.
export function DrawOnView() {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const els = document.querySelectorAll("[data-draw]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("drawn"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("drawn");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.4 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
