"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { num } from "@/lib/mdx/kit";
import { alike, dot, size, type Vec } from "@/lib/mdx/maths";
import { Tool } from "../parts";

const snap = (v: number, most: number) => Math.max(-most, Math.min(most, Math.round(v * 2) / 2));
const KEYS: Record<string, Vec> = { ArrowUp: [0, 0.5], ArrowDown: [0, -0.5], ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0] };

/**
 * Arrows on squared paper, moved by dragging the ends or with the arrow keys. `show`: "dot" is how alike two of them are,
 * "length" is the two ways to say how long one is, "sum" is where you end up by following one and then the other.
 */
export function Arrows({ label, a, b, names = ["a", "b"], show = "dot", most = 5, caption }: { label: string; a: Vec; b?: Vec; names?: string[]; show?: "dot" | "length" | "sum"; most?: number; caption?: ReactNode }) {
  if (show !== "length" && !b) throw new Error(`<Arrows>: show="${show}" needs two arrows`);
  const [v, setV] = useState<Vec[]>(b ? [a, b] : [a]);
  const board = useRef<HTMLDivElement>(null);
  const t = copy.kit.arrows;
  const move = (i: number, to: Vec) => setV((all) => all.map((x, k) => (k === i ? [snap(to[0], most), snap(to[1], most)] : x)));
  const drag = (i: number) => (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !board.current) return;
    const r = board.current.getBoundingClientRect();
    move(i, [((e.clientX - r.left) / r.width) * 2 * most - most, most - ((e.clientY - r.top) / r.height) * 2 * most]);
  };
  const key = (i: number) => (e: KeyboardEvent) => {
    const k = KEYS[e.key];
    if (!k) return;
    e.preventDefault();
    move(i, [v[i][0] + k[0], v[i][1] + k[1]]);
  };
  const at = (p: Vec) => [((p[0] + most) / (2 * most)) * 100, ((most - p[1]) / (2 * most)) * 100];
  const n = (x: number) => num(x, Number.isInteger(x) ? 0 : 2);
  const pair = (p: Vec) => `[${n(p[0])}, ${n(p[1])}]`;
  const [one, two = [0, 0] as Vec] = v;
  const c = alike(one, two);
  const sum: Vec = [one[0] + two[0], one[1] + two[1]];
  // the shadow the second arrow drops on the first
  const shade: Vec = size(one) ? [(one[0] * dot(one, two)) / size(one) ** 2, (one[1] * dot(one, two)) / size(one) ** 2] : [0, 0];
  const arrow = (from: Vec, to: Vec, cls: string) => {
    const [x1, y1] = at(from);
    const [x2, y2] = at(to);
    const l = Math.hypot(x2 - x1, y2 - y1);
    if (l < 1) return null;
    const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
    const [bx, by] = [x2 - ux * 5, y2 - uy * 5];
    return (
      <g className={cls}>
        <line x1={x1} y1={y1} x2={bx} y2={by} />
        <polygon points={`${x2},${y2} ${bx - uy * 2.4},${by + ux * 2.4} ${bx + uy * 2.4},${by - ux * 2.4}`} />
      </g>
    );
  };
  const words = c > 0.985 ? t.same : c > 0.5 ? t.near : c > 0.12 ? t.bit : c > -0.12 ? t.square : c > -0.985 ? t.away : t.opposite;
  return (
    <Tool label={label} caption={caption} className="arrows">
      <div className="arrows-in">
        <div className="board" ref={board}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {Array.from({ length: 2 * most + 1 }, (_, i) => {
              const p = (i / (2 * most)) * 100;
              const cls = i === most ? "zero" : "rule";
              return (
                <g key={i}>
                  <line x1={p} x2={p} y1="0" y2="100" className={cls} />
                  <line x1="0" x2="100" y1={p} y2={p} className={cls} />
                </g>
              );
            })}
            {show === "length" ? <polyline className="walk" points={[[0, 0], [one[0], 0], one].map((p) => at(p as Vec).join(",")).join(" ")} /> : null}
            {show === "dot" ? (
              <>
                <line className="drop" x1={at(two)[0]} y1={at(two)[1]} x2={at(shade)[0]} y2={at(shade)[1]} />
                <line className="shade" x1={at([0, 0])[0]} y1={at([0, 0])[1]} x2={at(shade)[0]} y2={at(shade)[1]} />
              </>
            ) : null}
            {show === "sum" ? (
              <>
                {arrow(one, sum, "b copy")}
                {arrow([0, 0], sum, "sum")}
              </>
            ) : null}
            {arrow([0, 0], one, "a")}
            {b ? arrow([0, 0], two, "b") : null}
          </svg>
          {v.map((p, i) => (
            <button
              key={i}
              type="button"
              className={i ? "end b" : "end"}
              style={{ left: `${at(p)[0]}%`, top: `${at(p)[1]}%` }}
              aria-label={fill(t.end, { name: names[i], at: pair(p) })}
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={drag(i)}
              onKeyDown={key(i)}
            >
              <span>{names[i]}</span>
            </button>
          ))}
        </div>
        <div className="arrows-said" aria-live="polite">
          {v.map((p, i) => (
            <p key={i}>
              {names[i]} = {pair(p)}
            </p>
          ))}
          {show === "dot" ? (
            <>
              <p>
                {n(one[0])} × {n(two[0])} + {n(one[1])} × {n(two[1])} = <b>{n(dot(one, two))}</b>
              </p>
              <p>
                {t.cosine} <b>{num(c, 2)}</b>
              </p>
              <p className="verdict">{words}</p>
            </>
          ) : show === "length" ? (
            <>
              <p>
                {t.l1} |{n(one[0])}| + |{n(one[1])}| = <b>{n(Math.abs(one[0]) + Math.abs(one[1]))}</b>
              </p>
              <p>
                {t.l2} √({n(one[0])}² + {n(one[1])}²) = <b>{num(size(one), 2)}</b>
              </p>
            </>
          ) : (
            <p>
              {fill(t.sum, { a: names[0], b: names[1] })} <b>{pair(sum)}</b>
            </p>
          )}
          <p className="hint">{t.hint}</p>
        </div>
      </div>
    </Tool>
  );
}
