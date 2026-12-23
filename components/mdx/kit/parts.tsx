"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import copy from "@/content/words.json";

// What the lesson's tools are made of: the figure they sit in, a slider, a row of choices and a button that plays again. Every
// tool is one of these with something of its own inside, so they all look and work the same way.

export { Fig as Tool } from "./Fig";
export { along, Dot, Plot, type Box, type Line } from "./Plot";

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

export function Again({ onClick, children = copy.kit.again }: { onClick: () => void; children?: string }) {
  return (
    <button type="button" className="again" onClick={onClick}>
      <Icon name="again" size={16} />
      {children}
    </button>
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
