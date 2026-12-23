"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { line } from "@/lib/draw";
import { Again, Tool, useSeen } from "../parts";

export type NetLayer = { name: string; n: number; /** what's written in each circle, top to bottom */ says?: (string | number)[]; /** circles that are switched off, counted from 0 */ off?: number[] };
const MOST = 7;

/** Layers of neurons, wired up. A signal runs through it left to right; with `back`, the blame then runs back in red. */
export function Network({ label, layers, back, caption }: { label: string; layers: NetLayer[]; back?: boolean; caption?: ReactNode }) {
  if (layers.length < 2 || layers.length > 6) throw new Error("<Network>: two to six layers");
  const [run, setRun] = useState(0);
  const play = () => setRun((n) => n + 1);
  const ref = useSeen<HTMLElement>(play);
  // a layer too tall to draw shows its first and last few, with a gap
  const shown = layers.map((l) => (l.n <= MOST ? Array.from({ length: l.n }, (_, i) => i) : [0, 1, 2, -1, l.n - 2, l.n - 1]));
  const tall = Math.max(...shown.map((s) => s.length));
  const X = (i: number) => ((i + 0.5) / layers.length) * 100;
  const Y = (i: number, k: number) => ((k + (tall - shown[i].length) / 2 + 0.5) / tall) * 100;
  const off = (i: number, k: number) => layers[i].off?.includes(shown[i][k]);
  return (
    <Tool ref={ref} label={label} aside={<Again onClick={play} />} caption={caption} className="network" style={{ "--tall": tall, "--wide": layers.length } as CSSProperties}>
      <div key={run} className={run ? `net run${back ? " back" : ""}` : "net"} aria-hidden="true">
        <svg className="stretch" viewBox="0 0 100 100" preserveAspectRatio="none">
          {layers.slice(1).map((_, i) => (
            <g key={i} style={{ "--at": i } as CSSProperties}>
              {shown[i].flatMap((p, k) =>
                shown[i + 1].map((q, m) => (p < 0 || q < 0 ? null : <path key={`${k}-${m}`} data-pen="ink" d={line([X(i), Y(i, k)], [X(i + 1), Y(i + 1, m)], { seed: i * 97 + k * 11 + m, scale: [6, 3], wobble: 0.7 })} className={off(i, k) || off(i + 1, m) ? "dead" : undefined} />)),
              )}
            </g>
          ))}
        </svg>
        {shown.map((s, i) =>
          s.map((p, k) => (
            <i key={`${i}-${k}`} className={p < 0 ? "gap" : off(i, k) ? "off" : undefined} style={{ left: `${X(i)}%`, top: `${Y(i, k)}%`, "--at": i, "--back": layers.length - 1 - i } as CSSProperties}>
              {p < 0 ? "⋮" : layers[i].says?.[p]}
            </i>
          )),
        )}
      </div>
      <ul className="net-names">
        {layers.map((l, i) => (
          <li key={i}>
            <b>{l.name}</b>
            <span>{l.n.toLocaleString("en")}</span>
          </li>
        ))}
      </ul>
    </Tool>
  );
}
