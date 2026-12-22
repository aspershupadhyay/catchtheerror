"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import copy from "@/content/dig.json";
import { num, ticks } from "@/lib/mdx/kit";

// What the lesson kit's tools are made of: the paper they sit on, a slider, a button that plays again, and a picture of
// a line on axes. Every tool is one of these with something of its own inside, so they all look and work the same way.

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** runs `play` the first time the element is properly on screen, unless somebody has asked for less motion */
export function useSeen<T extends Element>(play: () => void) {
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

/** Runs `beat` every so many milliseconds until it says it's finished. Starting again, or leaving, stops the last one. */
export function useBeats() {
  const timer = useRef(0);
  const stop = () => clearInterval(timer.current);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = (every: number, beat: () => boolean) => {
    stop();
    timer.current = window.setInterval(() => {
      if (!beat()) stop();
    }, every);
  };
  return { start, stop };
}

export function Again({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="again" onClick={onClick}>
      <Icon name="again" size={16} />
      {copy.kit.again}
    </button>
  );
}

/** A tool on its paper: what it is, something on the right, the tool, and what to notice. */
export function Tool({ label, aside, caption, className = "", children, ref, style }: { label: string; aside?: ReactNode; caption?: ReactNode; className?: string; children: ReactNode; ref?: React.Ref<HTMLElement>; style?: CSSProperties }) {
  return (
    <figure ref={ref} className={`kit tool ${className}`} style={style}>
      <div className="kit-top">
        <p>{label}</p>
        {aside}
      </div>
      {children}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** A slider with its name and its value over it. */
export function Dial({ label, value, min, max, step = 1, onChange, say = String(value) }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; say?: string }) {
  const id = useId();
  return (
    <div className="dial">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{say}</output>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={value} aria-valuetext={say} onChange={(e) => onChange(Number(e.target.value))} style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  );
}

/** One of a few: a row of buttons, one pressed. */
export function Choose({ label, options, at, onPick, code }: { label: string; options: string[]; at: number; onPick: (i: number) => void; code?: boolean }) {
  return (
    <div className={code ? "choose code-names" : "choose"} role="group" aria-label={label}>
      {options.map((o, i) => (
        <button key={o} type="button" aria-pressed={i === at} onClick={() => onPick(i)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export type Line = { points: [number, number][]; as?: "main" | "other" | "touch" };
export type Box = { x: [number, number]; y: [number, number] };
/** where a value sits along a side, in %. Not held inside the picture: a line that leaves it is cut off by the edge */
export const along = (v: number, [lo, hi]: [number, number]) => ((v - lo) / (hi - lo || 1)) * 100;

/** Lines on axes. SVG stretched to the box, with every word and dot in HTML on top, so text stays readable on a phone. */
export function Plot({ box, lines, dots = [], x = "", y = "", children }: { box: Box; lines: Line[]; dots?: [number, number][]; x?: string; y?: string; children?: ReactNode }) {
  const [xt, yt] = [ticks(box.x[0], box.x[1], 5), ticks(box.y[0], box.y[1], 4)];
  const say = (v: number) => num(v, Number.isInteger(v) ? 0 : Math.abs(v) < 0.1 ? 2 : 1);
  return (
    <div className="plot" aria-hidden="true">
      {y ? <p className="plot-y">{y}</p> : null}
      <div className="plot-side">
        {yt.map((t) => (
          <span key={t} style={{ top: `${100 - along(t, box.y)}%` }}>
            {say(t)}
          </span>
        ))}
      </div>
      <div className="plot-in">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {yt.map((t) => (
            <line key={t} x1="0" x2="100" y1={100 - along(t, box.y)} y2={100 - along(t, box.y)} className={t === 0 ? "zero" : "rule"} />
          ))}
          {box.x[0] < 0 && box.x[1] > 0 ? <line x1={along(0, box.x)} x2={along(0, box.x)} y1="0" y2="100" className="zero" /> : null}
          {/* a line of no length with round ends is a dot that stays round however the picture is stretched */}
          {dots.length ? <path className="dots" d={dots.map((p) => `M${along(p[0], box.x).toFixed(2)} ${(100 - along(p[1], box.y)).toFixed(2)}h0.001`).join("")} /> : null}
          {lines.map((l, i) => (
            <polyline key={i} className={l.as ?? "main"} points={l.points.filter((p) => Number.isFinite(p[1])).map((p) => `${along(p[0], box.x).toFixed(2)},${Math.max(-400, Math.min(500, 100 - along(p[1], box.y))).toFixed(2)}`).join(" ")} />
          ))}
        </svg>
        {children}
      </div>
      <div className="plot-foot">
        {xt.map((t) => (
          <span key={t} style={{ left: `${along(t, box.x)}%` }}>
            {say(t)}
          </span>
        ))}
      </div>
      {x ? <p className="plot-x">{x}</p> : null}
    </div>
  );
}

/** a dot on a Plot */
export const Dot = ({ at, box, as = "" }: { at: [number, number]; box: Box; as?: string }) => <i className={`plot-dot ${as}`} style={{ left: `${along(at[0], box.x)}%`, top: `${100 - along(at[1], box.y)}%` }} />;
