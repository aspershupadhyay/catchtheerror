"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { num } from "@/lib/mdx/kit";
import { combine, type Grid, type Op } from "@/lib/mdx/maths";
import { Again, Tool, useBeats, useSeen } from "../parts";

const SIGN: Record<Op, string> = { dot: "×", times: "⊙", plus: "+" };

/**
 * Two grids and the one they make. Tap a cell of the answer and the numbers it came from light up, with the sum in
 * words. `op`: "dot" is a matrix multiply, "times" and "plus" go cell by cell, repeating a single row or column to fit.
 */
export function Combine({ label, a, b, op = "dot", names = ["a", "b", "a × b"], digits, caption }: { label: string; a: Grid; b: Grid; op?: Op; names?: string[]; digits?: number; caption?: ReactNode }) {
  const made = combine(a, b, op);
  const [rows, cols] = [made.length, made[0].length];
  const all = rows * cols;
  const d = digits ?? ([...a.flat(), ...b.flat()].every(Number.isInteger) ? 0 : 1);
  const t = copy.kit.combine;
  // which cell is being looked at, and how many are filled in so far
  const [at, setAt] = useState(-1);
  const [shown, setShown] = useState(all);
  const beats = useBeats();
  const play = () => {
    let k = 0;
    setShown(1);
    setAt(0);
    beats.start(Math.max(420, 4200 / all), () => {
      k++;
      if (k >= all) return false;
      setAt(k);
      setShown(k + 1);
      return true;
    });
  };
  const ref = useSeen<HTMLElement>(play);
  const cell = at >= 0 ? made[Math.floor(at / cols)][at % cols] : null;
  const on = (list: [number, number][] | undefined, i: number, j: number) => list?.some(([p, q]) => p === i && q === j) || undefined;
  const n = (v: number) => num(v, d);
  const wrap = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
  const sum = cell ? `${cell.parts.map(([x, y]) => (op === "plus" ? `${n(x)} + ${wrap(y)}` : `${n(x)} × ${wrap(y)}`)).join(" + ")} = ${n(cell.value)}` : "";

  const side = (g: Grid, which: "a" | "b", name: string) => {
    // a single row or column that has to stretch is shown stretched, with the copies faint
    const [gr, gc] = op === "dot" ? [g.length, g[0].length] : [rows, cols];
    return (
      <div className="cells numbers" style={{ "--n": gc } as CSSProperties}>
        <p className="cells-name">{name}</p>
        <div className="cells-box">
          {Array.from({ length: gr * gc }, (_, k) => {
            const [i, j] = [Math.floor(k / gc), k % gc];
            const [p, q] = [g.length === 1 ? 0 : i, g[0].length === 1 ? 0 : j];
            const copyOf = p !== i || q !== j;
            const here = cell && (op === "dot" ? on(cell[which], i, j) : at === i * cols + j);
            return (
              <b key={k} data-ghost={copyOf || undefined} data-lit={here || undefined}>
                {n(g[p][q])}
              </b>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Tool ref={ref} label={label} aside={<Again onClick={play} />} caption={caption} className="combine">
      <div className="grids">
        {side(a, "a", names[0])}
        <span className="sign">{SIGN[op]}</span>
        {side(b, "b", names[1])}
        <span className="sign">=</span>
        <div className="cells numbers" style={{ "--n": cols } as CSSProperties}>
          <p className="cells-name">{names[2]}</p>
          <div className="cells-box">
            {made.flat().map((m, k) => (
              <button
                key={k}
                type="button"
                data-lit={k === at || undefined}
                data-wait={k >= shown || undefined}
                aria-label={fill(t.cell, { row: Math.floor(k / cols) + 1, col: (k % cols) + 1, value: n(m.value) })}
                onClick={() => {
                  beats.stop();
                  setShown(all);
                  setAt(k);
                }}
              >
                {n(m.value)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="tool-says" aria-live="polite">
        {cell ? (
          <>
            {fill(op === "dot" ? t.dot : t.each, { row: Math.floor(at / cols) + 1, col: (at % cols) + 1 })} <b>{sum}</b>
          </>
        ) : (
          t.start
        )}
      </p>
    </Tool>
  );
}
