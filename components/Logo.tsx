import { MARK, WORDMARK } from "@/lib/brand-paths";

// The mark: catch (e). In code, `catch (e)` is how you catch an error and `e` is its name. Two brackets cup a red e
// that's tipping over: the error, caught mid-fall. Parens take currentColor so the mark works on any surface.
export function Mark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      className={`mark ${className}`}
      viewBox={`0 0 ${MARK.w} ${MARK.h}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path className="mark-parens" d={MARK.parens} fill="currentColor" />
      <path
        className="mark-e origin-center transition-transform duration-700 ease-spring [transform-box:fill-box] group-hover:-translate-y-[6%] group-hover:-rotate-[14deg]"
        d={MARK.e}
        fill="var(--color-red)"
      />
    </svg>
  );
}

// The wordmark: lowercase, tight, with the spell-check squiggle under "error".
export function Wordmark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      className={`wordmark ${className}`}
      viewBox={`0 ${WORDMARK.top} ${WORDMARK.w} ${WORDMARK.h}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={WORDMARK.text} fill="currentColor" />
      <path
        className="wordmark-squiggle"
        d={WORDMARK.squiggle}
        fill="none"
        stroke="var(--color-red)"
        strokeWidth={WORDMARK.sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
    </svg>
  );
}

export function Lockup({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      <Wordmark />
    </span>
  );
}
