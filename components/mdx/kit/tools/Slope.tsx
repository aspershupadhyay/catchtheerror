"use client";

import { useMemo, useState, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { domain, num } from "@/lib/mdx/kit";
import { formula, sample, slopeAt } from "@/lib/mdx/maths";
import { Dial, Dot, Plot, Tool } from "../parts";

/**
 * A curve you can walk along: the line that just touches it says how steep it is there. With `gap`, there are two points
 * instead, and a second slider brings them together until the line between them is the slope.
 */
export function Slope({ label, f, from, to, at, gap, show = "slope", x = "x", y = "y", caption }: { label: string; f: string; from: number; to: number; at?: number; gap?: number; /** "height" only reads the curve off, with no line touching it */ show?: "slope" | "height"; x?: string; y?: string; caption?: ReactNode }) {
  const g = useMemo(() => formula(f), [f]);
  const [p, setP] = useState(at ?? from + (to - from) * 0.7);
  const [h, setH] = useState(gap ?? 0);
  const t = copy.kit.slope;
  const line = useMemo(() => sample(g, from, to), [g, from, to]);
  const box = useMemo(() => {
    const ys = line.map((q) => q[1]).filter(Number.isFinite);
    return { x: [from, to] as [number, number], y: domain(ys) };
  }, [line, from, to]);
  const here: [number, number] = [p, g(p)];
  const there: [number, number] = [p + h, g(p + h)];
  const steep = h > 0 ? (there[1] - here[1]) / h : slopeAt(g, p);
  const reach = to - from;
  const touch: [number, number][] = [[p - reach, here[1] - steep * reach], [p + reach, here[1] + steep * reach]];
  const n = (v: number) => num(Math.abs(v) < 0.005 ? 0 : v, 2);
  const step = (to - from) / 100;
  return (
    <Tool label={label} caption={caption} className="slope">
      <Plot box={box} lines={show === "height" ? [{ points: line }] : [{ points: line }, { points: touch, as: "touch" }]} x={x} y={y}>
        <Dot at={here} box={box} />
        {h > 0 ? <Dot at={there} box={box} as="two" /> : null}
      </Plot>
      {show === "height" ? (
        <p className="tool-says big-says" aria-live="polite">
          {fill(t.height, { x: n(p), y })} <b>{n(here[1])}</b>
        </p>
      ) : (
      <p className="tool-says big-says" aria-live="polite">
        {fill(h > 0 ? t.between : t.here, { x: n(p), y: n(here[1]) })} <b>{n(steep)}</b>
        <span>{fill(Math.abs(steep) < 0.05 ? t.flat : steep > 0 ? t.up : t.down, { by: num(Math.abs(steep), 2) })}</span>
      </p>
      )}
      <div className="dials">
        <Dial label={show === "height" ? x : fill(t.move, { x })} value={p} min={from} max={gap ? to - gap : to} step={step} say={n(p)} onChange={setP} />
        {gap ? <Dial label={t.gap} value={h} min={gap / 200} max={gap} step={gap / 200} say={num(h, h < 0.1 ? 3 : 2)} onChange={setH} /> : null}
      </div>
    </Tool>
  );
}
