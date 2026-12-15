import type { ReactNode } from "react";

// Proofreader's marks: the house signature. An editor's red pen strikes the word that's wrong, writes the right one
// above a caret, and circles the thing worth looking at. Used sparingly: a headline gets one mark, not three.
// Screen readers get the corrected sentence; the marks themselves are decoration.

/** A struck word with its correction written above it. Reads as `right` to assistive tech. */
export function Correct({ wrong, right }: { wrong: string; right: string }) {
  return (
    <span className="proof-correct">
      <span className="sr-only">{right}</span>
      <span aria-hidden="true" className="proof-wrong">
        {wrong}
      </span>
      <span aria-hidden="true" className="proof-right">
        {right}
      </span>
    </span>
  );
}

/** A word circled in red pen. The loop is drawn by hand: open at the end, a little crooked. */
export function Circled({ children }: { children: ReactNode }) {
  return (
    <span className="proof-circle">
      {children}
      <svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path
          d="M168 14C140 4 62 3 28 16 4 25 2 50 26 62c32 16 118 16 152 2 22-9 22-34 4-47-16-11-58-14-96-9"
          pathLength={1}
        />
      </svg>
    </span>
  );
}

/** A note in the margin, in the pen's hand. */
export function PenNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`pen-note ${className}`}>{children}</span>;
}

/** The squiggle every spell-checker draws: "look again". */
export function Squiggle({ children }: { children: ReactNode }) {
  return <span className="squiggle">{children}</span>;
}
