"use client";

import { useMemo, useState, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { domain, num } from "@/lib/mdx/kit";
import { descend, formula, sample } from "@/lib/mdx/maths";
import { calm, Dial, Dot, Plot, Tool, useBeats } from "../parts";

/** Gradient descent on a curve, worked out for real. You set the size of a step and let it go. */
export function Descend({
  label,
  f,
  from,
  to,
  start,
  rate,
  rates,
  momentum = 0,
  steps = 20,
  x = "x",
  y = "loss",
  caption,
}: {
  label: string;
  f: string;
  from: number;
  to: number;
  start: number;
  rate: number;
  rates: [number, number];
  momentum?: number;
  steps?: number;
  x?: string;
  y?: string;
  caption?: ReactNode;
}) {
  const g = useMemo(() => formula(f), [f]);
  const line = useMemo(() => sample(g, from, to), [g, from, to]);
  const box = useMemo(() => ({ x: [from, to] as [number, number], y: domain(line.map((q) => q[1]).filter(Number.isFinite)) }), [line, from, to]);
  const lowest = useMemo(() => Math.min(...line.map((q) => q[1])), [line]);
  const [r, setR] = useState(rate);
  const [k, setK] = useState(0);
  const beats = useBeats();
  const path = useMemo(() => descend(g, start, r, steps, momentum), [g, start, r, steps, momentum]);
  const t = copy.kit.descend;
  const now = Math.min(k, path.length - 1);
  const at = path[now];
  const out = at < from || at > to;
  const height = g(at);
  const span = box.y[1] - lowest || 1;
  const done = k >= steps || out;
  const said = k === 0 ? t.start : out ? t.out : !done ? t.going : (height - lowest) / span < 0.01 ? t.there : Math.abs(path[now] - path[Math.max(0, now - 1)]) > (to - from) * 0.05 ? t.bouncing : t.short;
  const run = () => {
    // to the end at once, or to where it leaves the page
    const gone = path.findIndex((v) => v < from || v > to);
    if (calm()) return setK(gone < 0 ? steps : gone);
    let i = 0;
    setK(0);
    beats.start(Math.max(110, 2600 / steps), () => {
      i++;
      setK(i);
      return i < steps && path[i] !== undefined && path[i] >= from && path[i] <= to;
    });
  };
  const digits = rates[1] < 0.1 ? 3 : 2;
  const seen = path.slice(0, now + 1);
  return (
    <Tool label={label} caption={caption} className="descend">
      <Plot box={box} lines={[{ points: line }, { points: seen.map((v): [number, number] => [v, g(v)]), as: "other" }]} x={x} y={y}>
        {seen.map((v, i) => (i === now ? null : <Dot key={i} at={[v, g(v)]} box={box} as="old" />))}
        {out ? null : <Dot at={[at, height]} box={box} as="ball" />}
      </Plot>
      <p className="tool-says" aria-live="polite">
        <b>{fill(t.step, { k: now })}</b> {said}
      </p>
      <div className="dials with-go">
        <Dial
          label={t.rate}
          value={r}
          min={rates[0]}
          max={rates[1]}
          step={(rates[1] - rates[0]) / 100}
          say={num(r, digits)}
          onChange={(v) => {
            beats.stop();
            setK(0);
            setR(v);
          }}
        />
        <button type="button" className="btn btn-ink" onClick={run}>
          {k === 0 ? t.go : t.again}
        </button>
      </div>
    </Tool>
  );
}
