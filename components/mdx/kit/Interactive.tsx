"use client";

import { Children, isValidElement, useState, type CSSProperties, type ReactNode } from "react";
import { num, softmax } from "@/lib/mdx/kit";
import { Fig } from "./Fig";
import { Dial } from "./parts";

// The parts of the lesson kit that respond to the reader. Each works with a keyboard and a screen reader, and nothing
// is stored or sent anywhere.

/* ------------------------------------------------------------------------------------------- step-through */

export function Step({ children }: { title: string; children: ReactNode }) {
  return <>{children}</>;
}

/** A process one step at a time. The numbers along the top are the steps, and any of them can be opened. */
export function Steps({ children, label = "Step by step" }: { children: ReactNode; label?: string }) {
  const steps = Children.toArray(children).filter(isValidElement) as React.ReactElement<{ title: string; children: ReactNode }>[];
  const [at, setAt] = useState(0);
  const s = steps[at];
  if (!s) return null;
  const last = at === steps.length - 1;
  return (
    <Fig label={label} className="steps">
      <ol className="step-row">
        {steps.map((x, i) => (
          <li key={i}>
            <button type="button" aria-current={i === at ? "step" : undefined} data-past={i < at || undefined} aria-label={`Step ${i + 1} of ${steps.length}: ${x.props.title}`} onClick={() => setAt(i)}>
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="step-in" aria-live="polite">
        <p className="step-name">{s.props.title}</p>
        {s.props.children}
      </div>
      <button type="button" className="again" onClick={() => setAt(last ? 0 : at + 1)}>
        {last ? "From the start" : "Next step"}
      </button>
    </Fig>
  );
}

/* ------------------------------------------------------------------------------------------- temperature */
const tempNote = (t: number) =>
  t < 0.45
    ? "Low: the favourite takes almost everything."
    : t < 0.85
      ? "Below 1: the favourite pulls ahead."
      : t <= 1.15
        ? "Around 1: the chances are the plain softmax of the scores."
        : t <= 2
          ? "Above 1: the chances even out."
          : "High: nearly a coin toss between every option.";

/**
 * Temperature, live: the same scores turned into chances at whatever temperature you drag to. The maths is softmax(z / T),
 * from lib/mdx/kit.ts, the same function the tests check.
 */
export function TemperatureDial({ words, scores, start = 1, label = "Turn the temperature" }: { words: string[]; scores: number[]; start?: number; label?: string }) {
  const [t, setT] = useState(start);
  const p = softmax(scores, t);
  const top = Math.max(...p);
  return (
    <Fig label={label} className="calc">
      <ul className="odds plain">
        {words.map((w, i) => (
          <li key={w}>
            <span>{w}</span>
            <i aria-hidden="true" className="hatched" style={{ "--w": `${Math.max(0.6, p[i] * 100)}%`, "--fill": p[i] === top ? "var(--pen-blue)" : "var(--pen-soft)" } as CSSProperties} />
            <span className="num">{num(p[i] * 100)}%</span>
          </li>
        ))}
      </ul>
      <div className="dials">
        <Dial label="Temperature" value={t} min={0.1} max={3} step={0.05} say={t.toFixed(2)} onChange={setT} />
      </div>
      <p className="tool-says" aria-live="polite">
        {tempNote(t)}
      </p>
    </Fig>
  );
}
