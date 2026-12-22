"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { Choose, Tool } from "../parts";

export type View = {
  /** the code that makes it */
  code: string;
  shape: number[];
  /** which of the original numbers sits in each place, in reading order. Left out, they stay in the order they were in */
  cells?: number[];
  /** light these places (counted in reading order) and fade the others: for picking some out */
  pick?: number[];
  says?: string;
};

const GAP = 0.5; // between the slabs of a three-sided shape, in cells

/** The same numbers under different shapes: each square glides to its new place, so you can see what really moved. */
export function Reshape({ label, values, views, caption }: { label: string; values: (number | string)[]; views: View[]; caption?: ReactNode }) {
  for (const v of views) {
    const n = v.shape.reduce((a, b) => a * b, 1);
    if (v.shape.length > 3) throw new Error(`<Reshape>: "${v.code}" has more than three sides`);
    if ((v.cells?.length ?? values.length) !== n) throw new Error(`<Reshape>: "${v.code}" has room for ${n} numbers and gets ${v.cells?.length ?? values.length}`);
  }
  const [at, setAt] = useState(0);
  const t = copy.kit.reshape;
  const place = (v: View) => {
    const [d, r, c] = [...Array(3 - v.shape.length).fill(1), ...v.shape] as [number, number, number];
    const wide = d * c + (d - 1) * GAP;
    return { wide, tall: r, spot: (k: number) => ({ x: Math.floor(k / (r * c)) * (c + GAP) + (k % c), y: Math.floor((k % (r * c)) / c) }) };
  };
  const all = views.map(place);
  const wide = Math.max(...all.map((p) => p.wide), 4);
  const tall = Math.max(...all.map((p) => p.tall));
  const v = views[at];
  const order = v.cells ?? values.map((_, i) => i);
  // a number that's used twice has a second square, which comes out of the first
  const most = Math.max(...views.map((x) => x.cells?.length ?? values.length), values.length);
  const squares: { value: number; to: number }[] = [];
  const used = new Set<number>();
  values.forEach((_, i) => {
    const to = order.indexOf(i);
    if (to >= 0) used.add(to);
    squares.push({ value: i, to });
  });
  order.forEach((value, to) => {
    if (!used.has(to)) squares.push({ value, to });
  });
  while (squares.length < most) squares.push({ value: 0, to: -1 });
  const p = all[at];
  return (
    <Tool label={label} caption={caption} className="reshape">
      <Choose label={t.pick} options={views.map((x) => x.code)} at={at} onPick={setAt} code />
      <div className="tiles" style={{ "--wide": wide, "--tall": tall } as CSSProperties} aria-hidden="true">
        {squares.map((q, i) => {
          const s = q.to >= 0 ? p.spot(q.to) : { x: 0, y: 0 };
          return (
            <b key={i} data-gone={q.to < 0 || undefined} data-faint={(v.pick && !v.pick.includes(q.to)) || undefined} data-lit={v.pick?.includes(q.to) || undefined} style={{ "--x": s.x, "--y": s.y } as CSSProperties}>
              {values[q.value]}
            </b>
          );
        })}
      </div>
      <p className="tool-says" aria-live="polite">
        <b>{fill(t.shape, { shape: v.shape.join(" × ") })}</b> {v.says}
      </p>
    </Tool>
  );
}
