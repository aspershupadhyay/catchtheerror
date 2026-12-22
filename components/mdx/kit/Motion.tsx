"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { runOnce, type Run } from "@/lib/mdx/kit";

// The parts of a lesson that move. Each is complete and readable before any code runs, plays once when it scrolls into
// view, and can be played again. Motion is CSS on transform and opacity only (styles/kit.css), so nothing on the page
// shifts while it runs, and people who've asked for less motion get the finished picture.

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** runs `play` the first time the element is properly on screen */
function useSeen<T extends Element>(play: () => void) {
  const ref = useRef<T>(null);
  const go = useRef(play);
  go.current = play;
  useEffect(() => {
    if (!ref.current || calm()) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        go.current();
      },
      { threshold: 0.45 },
    );
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);
  return ref;
}

function Again({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="again" onClick={onClick}>
      <Icon name="again" size={16} />
      {copy.kit.again}
    </button>
  );
}

/* ------------------------------------------------------------------------------------------- who talks to whom */
export type FlowStep = { from: number; to: number; says: string; bad?: boolean };
const BEAT = 1.05; // seconds a step takes

/** Two to four parts side by side, and the messages that pass between them, one after another. */
export function Flow({ label, lanes, steps, caption }: { label: string; lanes: string[]; steps: FlowStep[]; caption?: ReactNode }) {
  if (lanes.length < 2 || lanes.length > 4) throw new Error("<Flow>: two to four lanes");
  if (steps.some((s) => !lanes[s.from] || !lanes[s.to])) throw new Error("<Flow>: a step goes to a lane that isn't there");
  const [run, setRun] = useState(0);
  const play = () => setRun((n) => n + 1);
  const ref = useSeen<HTMLElement>(play);
  return (
    <figure ref={ref} className="kit flow" style={{ "--n": lanes.length } as CSSProperties}>
      <div className="kit-top">
        <p>{label}</p>
        <Again onClick={play} />
      </div>
      {/* a new key starts the animation from the top */}
      <div key={run} className={run ? "flow-in run" : "flow-in"}>
        <ul className="lanes" aria-hidden="true">
          {lanes.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <ol>
          {steps.map((s, i) => {
            const a = Math.min(s.from, s.to);
            const span = Math.abs(s.from - s.to);
            const way = span ? (s.to > s.from ? "on" : "back") : "self";
            return (
              <li key={i} className={s.bad ? `${way} bad` : way} style={{ "--a": a, "--s": span, "--at": `${i * BEAT}s`, "--mid": (s.from + s.to + 1) / 2 / lanes.length } as CSSProperties}>
                <span className="sr-only">{span ? `${lanes[s.from]} → ${lanes[s.to]}: ` : `${lanes[s.from]}: `}</span>
                <span className="says">{s.says}</span>
                <i aria-hidden="true">
                  <b />
                </i>
              </li>
            );
          })}
        </ol>
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------------------------------------- a hundred tries */
const ALL = 100;

/**
 * A hundred tries at a job of so many steps, where each step works `each` percent of the time. Every egg is one try;
 * it cracks at the step where it goes wrong. The dice are real, so each press comes out a little different.
 */
export function Runs({ each, steps, what, caption }: { each: number; steps: number; what: string; caption?: ReactNode }) {
  if (!(each > 0 && each <= 100) || !(steps >= 1 && steps <= 100)) throw new Error("<Runs>: each is 1 to 100 (%), steps 1 to 100");
  const t = copy.kit.runs;
  const [run, setRun] = useState<Run | null>(null);
  const [step, setStep] = useState(0);
  const timer = useRef(0);
  const going = run !== null && step < steps;
  useEffect(() => () => clearInterval(timer.current), []);

  const send = () => {
    clearInterval(timer.current);
    setRun(runOnce(ALL, steps, each / 100, Math.random));
    if (calm()) return setStep(steps);
    setStep(0);
    const pace = Math.max(60, 3600 / steps);
    let at = 0;
    timer.current = window.setInterval(() => {
      setStep(++at);
      if (at >= steps) clearInterval(timer.current);
    }, pace);
  };
  const left = run ? run.filter((d) => d > step).length : ALL;
  const words = { all: ALL, what, step, steps, left, each, sum: Math.round(ALL * (each / 100) ** steps) };

  return (
    <figure className="kit runs">
      <div className="kit-top">
        <p>{fill(t.title, words)}</p>
      </div>
      <div className="eggs" aria-hidden="true">
        {Array.from({ length: ALL }, (_, i) => (
          <i key={i} className={run && run[i] <= step ? "gone" : undefined} />
        ))}
      </div>
      <div className="runs-said">
        <p aria-live="polite">
          <b>{left}</b> {run === null ? fill(t.ready, words) : going ? fill(t.going, words) : fill(t.done, words)}
        </p>
        <button type="button" className="btn btn-ink" onClick={send} disabled={going}>
          {run === null ? fill(t.go, words) : t.again}
        </button>
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------------------------------------- cut into pieces */
export type PiecesRow = { cut: string[]; note?: string };

/** Text that comes apart where something cuts it: a word into tokens, an address into its parts. */
export function Pieces({ label, rows, caption }: { label: string; rows: PiecesRow[]; caption?: ReactNode }) {
  const [run, setRun] = useState(0);
  const play = () => setRun((n) => n + 1);
  const ref = useSeen<HTMLElement>(play);
  return (
    <figure ref={ref} className="kit pieces">
      <div className="kit-top">
        <p>{label}</p>
        <Again onClick={play} />
      </div>
      <ul key={run} className={run ? "run" : undefined}>
        {rows.map((r, i) => (
          <li key={i} style={{ "--at": `${i * 0.5}s` } as CSSProperties}>
            <span className="sr-only">{r.cut.join(" | ")}</span>
            <span className="cut" aria-hidden="true">
              {r.cut.map((c, k) => (
                <b key={k} style={{ "--k": k } as CSSProperties}>
                  {c}
                </b>
              ))}
            </span>
            {r.note ? <span className="note">{r.note}</span> : null}
          </li>
        ))}
      </ul>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
