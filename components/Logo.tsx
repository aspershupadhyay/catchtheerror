import { MARK, WORDMARK } from "@/lib/brand-paths";

// The logo has a mistake in it, and the red pen has already caught it: "Catch the Eror", with the missing r written in
// above and a caret below. The mark is the same idea at the size of a browser tab: an E and its caret. Both are
// outlines (scripts/logo-paths.py draws them from the reading face), ink takes currentColor, so they work on any
// surface.

const PEN = { fill: "none", stroke: "var(--color-red)", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const named = (title?: string) => ({ role: title ? "img" : undefined, "aria-hidden": title ? undefined : (true as const), "aria-label": title });

export function Mark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg className={`mark ${className}`} viewBox={`0 0 ${MARK.size} ${MARK.size}`} {...named(title)}>
      <path d={MARK.text} fill="currentColor" />
      <path d={MARK.caret} strokeWidth={MARK.stroke} {...PEN} />
    </svg>
  );
}

export function Wordmark({ className = "", title }: { className?: string; title?: string }) {
  const { x, y, w, h } = WORDMARK;
  return (
    <svg className={`wordmark overflow-visible ${className}`} viewBox={`${x} ${y} ${w} ${h}`} {...named(title)}>
      <path d={WORDMARK.text} fill="currentColor" />
      <path d={WORDMARK.r} fill="var(--color-red)" />
      <path d={WORDMARK.caret} strokeWidth={WORDMARK.stroke} {...PEN} />
    </svg>
  );
}
