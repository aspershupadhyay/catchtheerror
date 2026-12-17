"use client";

import Link from "next/link";
import { Children, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { num, softmax } from "@/lib/mdx/kit";

// The parts of the lesson kit that respond to the reader. Each works with a keyboard and a screen reader, and nothing
// is stored or sent anywhere.

/* ------------------------------------------------------------------------------------------- step-through */

export function Step({ children }: { title: string; children: ReactNode }) {
  return <>{children}</>;
}

/** A process one step at a time: a rail of segments shows where you are; Back and Next move along it. */
export function Steps({ children, label = "Step-through" }: { children: ReactNode; label?: string }) {
  const steps = Children.toArray(children).filter(isValidElement) as React.ReactElement<{ title: string; children: ReactNode }>[];
  const [at, setAt] = useState(0);
  const id = useId();
  const s = steps[at];
  if (!s) return null;
  return (
    <section
      className="kit rounded-lg bg-sheet px-5 py-5 shadow-paper ring-1 ring-line sm:px-6"
      aria-label={label}
      aria-roledescription="step-through"
    >
      <div className="flex gap-1.5" aria-hidden="true">
        {steps.map((x, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            onClick={() => setAt(i)}
            className={`h-1 flex-1 rounded-full transition-colors ${i <= at ? "bg-tone-vivid" : "bg-line-2 hover:bg-faint"}`}
          />
        ))}
      </div>
      <p className="mt-4 font-mono text-2xs uppercase tracking-[0.08em] text-muted" aria-live="polite" id={`${id}-n`}>
        Step {at + 1} of {steps.length}
      </p>
      <h4 className="mt-1.5 text-lg font-medium leading-snug tracking-snug text-ink">{s.props.title}</h4>
      <div className="mt-2 min-h-[4.5em] text-[0.96em] leading-relaxed text-ink-2 [&>*+*]:mt-2.5">{s.props.children}</div>
      <div className="mt-5 flex items-center gap-2">
        <button type="button" className="btn btn-sm btn-line h-10 disabled:opacity-40" disabled={at === 0} onClick={() => setAt(at - 1)}>
          <Icon name="prev" size={14} /> Back
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ink h-10 disabled:opacity-40"
          disabled={at === steps.length - 1}
          onClick={() => setAt(at + 1)}
          aria-describedby={`${id}-n`}
        >
          Next step <Icon name="next" size={14} />
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------- checkpoints */

const CP_EVENT = "cte:checkpoint";

/** How many checkpoints this page has, and how many the reader has answered. Counts the page itself, so it never drifts. */
export function useCheckpoints() {
  const [n, set] = useState({ done: 0, total: 0 });
  useEffect(() => {
    const count = () =>
      set({
        done: document.querySelectorAll("[data-checkpoint][data-answered]").length,
        total: document.querySelectorAll("[data-checkpoint]").length,
      });
    count();
    window.addEventListener(CP_EVENT, count);
    return () => window.removeEventListener(CP_EVENT, count);
  }, []);
  return n;
}

/** Answered checkpoints as a row of tiles and a count: for the "On this page" rail and the end of the lesson. */
export function CheckpointCount({ className = "" }: { className?: string }) {
  const { done, total } = useCheckpoints();
  if (!total) return null;
  return (
    <p className={`flex items-center gap-2.5 font-mono text-2xs text-muted ${className}`} aria-live="polite">
      <span aria-hidden="true" className="flex gap-1">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={`size-2.5 rounded-[2.5px] ${i < done ? "bg-tone-vivid" : "ring-[1.5px] ring-line-2 ring-inset"}`} />
        ))}
      </span>
      {done} of {total} checkpoints
    </p>
  );
}

/** Tells the counters a checkpoint was answered. Quiz uses it too. */
export const announceCheckpoint = () => window.dispatchEvent(new Event(CP_EVENT));

/**
 * A one-tap question between sections. Pick an option and it locks: the right one ticks green, a wrong pick gets the red
 * pen, and the explanation says why. Numbered by its place on the page.
 */
export function Checkpoint({ question, options, answer, explain }: { question: string; options: string[]; answer: number; explain: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [place, setPlace] = useState<{ i: number; of: number } | null>(null);
  const id = useId();

  useEffect(() => {
    const all = Array.from(document.querySelectorAll("[data-checkpoint]"));
    setPlace({ i: all.indexOf(ref.current!) + 1, of: all.length });
  }, []);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    ref.current?.setAttribute("data-answered", "");
    announceCheckpoint();
  };
  const right = picked === answer;

  return (
    <section
      ref={ref}
      data-checkpoint
      className="kit rounded-lg bg-sheet px-5 py-5 shadow-paper ring-1 ring-line sm:px-6"
      aria-labelledby={`${id}-q`}
    >
      <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.08em] text-muted">
        <span aria-hidden="true" className="size-2 rotate-[14deg] rounded-[2px] bg-tone-vivid" />
        Checkpoint{place ? ` ${place.i} of ${place.of}` : ""}
      </p>
      <p id={`${id}-q`} className="mt-2 text-lg leading-snug tracking-snug text-ink">
        {question}
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Answers">
        {options.map((o, i) => {
          const isAnswer = picked !== null && i === answer;
          const isMiss = picked === i && i !== answer;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={picked === i}
              aria-disabled={picked !== null && picked !== i ? true : undefined}
              onClick={() => pick(i)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3.5 py-2 text-left text-[0.94em] leading-snug ring-1 transition-colors ${
                isAnswer
                  ? "bg-green-wash text-ink ring-green/50"
                  : isMiss
                    ? "bg-red-wash text-ink ring-red/50"
                    : picked !== null
                      ? "cursor-default bg-sheet text-muted ring-line"
                      : "bg-sheet-2/60 text-ink ring-line hover:bg-tone-wash hover:ring-tone-edge"
              }`}
            >
              {isAnswer ? (
                <Icon name="check" size={14} className="flex-none text-green" />
              ) : isMiss ? (
                <Icon name="cross" size={14} className="flex-none text-pen" />
              ) : null}
              <span className={isMiss ? "line-through decoration-red decoration-[1.5px]" : ""}>{o}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {picked !== null ? (
          <p className="mt-4 border-t border-line pt-3.5 text-[0.94em] leading-relaxed text-ink-2">
            <strong className={`font-medium ${right ? "text-green" : "text-pen"}`}>{right ? "Right. " : "Not quite. "}</strong>
            {explain}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------- glossary term */

/**
 * A glossary word inside a sentence: dotted underline; hover, focus or tap opens its meaning without leaving the page.
 * Escape or a tap elsewhere closes it. The text comes from the glossary (lib/glossary.ts), via <Term>.
 */
export function TermPop({ term, def, href, children }: { term: string; def: string; href: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const hover = useRef<number | undefined>(undefined);
  const id = useId();

  const place = useCallback(() => {
    const r = pop.current?.getBoundingClientRect();
    if (!r) return;
    const pad = 12;
    if (r.right > window.innerWidth - pad) setShift((s) => s - (r.right - (window.innerWidth - pad)));
    else if (r.left < pad) setShift((s) => s + (pad - r.left));
  }, []);
  useLayoutEffect(() => {
    if (open) place();
    else setShift(0);
  }, [open, place]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const fine = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return (
    <span
      ref={box}
      className="relative"
      onPointerEnter={() => {
        if (!fine()) return;
        window.clearTimeout(hover.current);
        hover.current = window.setTimeout(() => setOpen(true), 120);
      }}
      onPointerLeave={() => {
        if (!fine()) return;
        window.clearTimeout(hover.current);
        hover.current = window.setTimeout(() => setOpen(false), 160);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="cursor-help text-ink underline decoration-faint decoration-dotted decoration-[1.5px] underline-offset-[0.22em] hover:decoration-tone-vivid aria-expanded:decoration-tone-vivid"
      >
        {children}
      </button>
      <span
        ref={pop}
        id={id}
        role="note"
        hidden={!open}
        style={{ transform: `translateX(calc(-50% + ${shift}px))` }}
        className="absolute left-1/2 top-full z-30 mt-2 block w-72 max-w-[calc(100vw-24px)] rounded-lg bg-sheet px-4 py-3.5 text-left text-sm leading-relaxed text-ink-2 shadow-float ring-1 ring-line"
      >
        <span className="flex items-baseline gap-2">
          <strong className="font-medium text-ink">{term}</strong>
          <span className="font-mono text-2xs text-muted">glossary</span>
        </span>
        <span className="mt-1.5 block">{def}</span>
        <Link href={href} className="mt-2.5 inline-flex items-center gap-1 font-mono text-2xs text-muted no-underline hover:text-ink">
          In the glossary <Icon name="arrow" size={12} />
        </Link>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------------------------------- labs */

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
export function TemperatureDial({ words, scores, start = 1 }: { words: string[]; scores: number[]; start?: number }) {
  const [t, setT] = useState(start);
  const id = useId();
  const p = softmax(scores, t);
  const top = Math.max(...p);
  const MIN = 0.1;
  const MAX = 3;
  return (
    <section className="calc kit rounded-lg bg-sheet px-5 py-5 shadow-paper ring-1 ring-line sm:px-6" aria-label="Temperature dial">
      <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.08em] text-muted">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-green" /> Live · drag the dial
      </p>
      <ul className="mt-4 grid gap-2.5">
        {words.map((w, i) => (
          <li key={w} className="grid grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm">
            <span className={p[i] === top ? "font-medium text-ink" : "text-ink-2"}>{w}</span>
            <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-sheet-2 ring-1 ring-line ring-inset">
              <span
                className={`block h-full rounded-full transition-[width] duration-200 ${p[i] === top ? "bg-tone-vivid" : "bg-tone-edge"}`}
                style={{ width: `${Math.max(0.6, p[i] * 100)}%` }}
              />
            </span>
            <span className="text-right font-mono text-xs tabular-nums text-ink">{num(p[i] * 100)}%</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center gap-4 border-t border-line pt-4">
        <label htmlFor={id} className="flex-none text-sm text-ink">
          Temperature
        </label>
        <input
          id={id}
          type="range"
          min={MIN}
          max={MAX}
          step={0.05}
          value={t}
          onChange={(e) => setT(Number(e.target.value))}
          aria-valuetext={`${t.toFixed(2)}: ${tempNote(t)}`}
          className="range min-w-0 flex-1"
          style={{
            ["--fill" as string]: `${((t - MIN) / (MAX - MIN)) * 100}%`,
          }}
        />
        <output htmlFor={id} className="w-12 flex-none text-right font-mono text-lg tabular-nums text-ink">
          {t.toFixed(2)}
        </output>
      </div>
      <p className="mt-2.5 text-sm text-ink-2" aria-live="polite">
        {tempNote(t)}
      </p>
    </section>
  );
}
