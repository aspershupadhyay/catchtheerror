"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/SmartLink";
import { toneVars } from "@/lib/color";
import type { PlanPart } from "@/lib/plan";

// The course as a pile of books, one per part, the first at the bottom: it's built from the ground up. A book is as
// long as its part, with a dot for every lesson. Coloured books hold lessons you can read today; the rest are still in
// pencil. Pull one out to see what's in it: beside the pile on wide screens, tucked under the book on a phone.

// a real pile is never straight, but it's crooked the same way every time
const wobble = (i: number, k: number) => {
  const x = Math.sin(i * 78.233 + k * 37.719) * 43758.5453;
  return x - Math.floor(x);
};
const useEarly = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Pile({ parts, first }: { parts: PlanPart[]; first: number }) {
  const [open, setOpen] = useState(first);
  const [touched, setTouched] = useState(false);
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  const longest = Math.max(...parts.map((p) => p.lessons.length));

  // on a phone the pile starts closed, so you see all of it
  useEffect(() => {
    if (matchMedia("(width < 64rem)").matches) setOpen(-1);
  }, []);
  // opening one book closes another above it: keep the one you touched under your finger
  useEarly(() => {
    const h = held.current;
    held.current = null;
    if (h) scrollBy({ top: h.el.getBoundingClientRect().top - h.top, behavior: "instant" });
  }, [open]);

  return (
    <ul className="hm-pile" data-fresh={!touched || undefined} style={{ "--count": parts.length } as CSSProperties}>
      {parts.map((p, i) => {
        const on = open === i;
        return (
          <li key={p.title} style={toneVars(p.tone)}>
            <button
              type="button"
              className="hm-book"
              data-written={p.written > 0 || undefined}
              aria-expanded={on}
              aria-controls={`part-${i}`}
              style={{ "--n": (p.lessons.length / longest).toFixed(3), "--x": wobble(i, 1).toFixed(3), "--row": parts.length - i, rotate: `${((wobble(i, 2) - 0.5) * 0.7).toFixed(2)}deg` } as CSSProperties}
              onClick={(e) => {
                held.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top };
                setTouched(true);
                setOpen(on && matchMedia("(width < 64rem)").matches ? -1 : i);
              }}
            >
              <span>{p.title}</span>
              <span className="hm-dots" aria-hidden="true">
                {p.lessons.map((l) => (
                  <i key={l.title} data-on={l.href ? "" : undefined} />
                ))}
              </span>
              <span className="sr-only">
                , {p.lessons.length} lessons, {p.written ? `${p.written} to read now` : "not written yet"}
              </span>
            </button>
            <div id={`part-${i}`} className="hm-part" hidden={!on}>
              <h3 className="head text-h2">{p.title}</h3>
              <p className="mt-1 text-ink-2">{p.blurb}</p>
              <ol className="mt-4">
                {p.lessons.map((l) => (
                  <li key={l.title}>
                    {l.href ? (
                      <Link href={l.href}>
                        <b>{l.title}</b>
                        <span>{l.question}</span>
                        <em>{l.minutes} min</em>
                      </Link>
                    ) : (
                      <div>
                        <b>{l.title}</b>
                        <span>{l.question}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
