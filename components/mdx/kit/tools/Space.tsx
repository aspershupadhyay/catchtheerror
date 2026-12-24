"use client";

import { useState, type ReactNode } from "react";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";
import { domain } from "@/lib/mdx/kit";
import { along, Tool } from "../parts";

export type Place = { name: string; at: [number, number]; group?: number };

type Spot = { x: number; name: string };

/** How wide a name is with its dot, as a share of the picture, on the narrowest phone. */
const wide = (s: Spot) => 7 + s.name.length * 2.8;

/** A name with no room to the right of its dot is written on the left of it. */
const flips = (s: Spot) => s.x > 50 && s.x + wide(s) > 100;

/** Names that would sit on top of each other on a phone are moved apart, up or down, by a hair: each needs room for a finger. */
function apart(spots: (Spot & { y: number })[]) {
  const ROOM = 6.6; // % of the picture's height a name needs
  const ends = (s: Spot) => (flips(s) ? [s.x - wide(s), s.x + 4] : [s.x - 4, s.x + wide(s)]);
  const ys = spots.map((s) => s.y);
  for (let turn = 0; turn < 40; turn++)
    spots.forEach((a, i) => {
      for (let j = i + 1; j < spots.length; j++) {
        const [al, ar] = ends(a);
        const [bl, br] = ends(spots[j]);
        const gap = Math.abs(ys[i] - ys[j]);
        if (gap >= ROOM || ar < bl || br < al) continue;
        const push = ((ROOM - gap) / 2) * (ys[i] <= ys[j] ? 1 : -1);
        ys[i] -= push;
        ys[j] += push;
      }
    });
  return ys.map((y) => Math.min(97, Math.max(3, y)));
}

/** Things placed so that alike ones are close: words, pictures, songs. Tap one to see what's nearest. */
export function Space({ label, points, groups = [], near = 3, credit, caption }: { label: string; points: Place[]; /** what each colour stands for */ groups?: string[]; near?: number; credit?: string; caption?: ReactNode }) {
  const [at, setAt] = useState(-1);
  const t = copy.kit.space;
  const xs = points.map((p) => p.at[0]);
  const ys = points.map((p) => p.at[1]);
  // a margin all round, so a name at the edge stays inside
  const roomy = (v: number[]): [number, number] => {
    const [lo, hi] = domain(v);
    const m = (hi - lo) * 0.06;
    return [lo - m, hi + m];
  };
  const [bx, by] = [roomy(xs), roomy(ys)];
  const X = (p: Place) => along(p.at[0], bx);
  const down = apart(points.map((p) => ({ x: X(p), y: 100 - along(p.at[1], by), name: p.name })));
  const Y = (p: Place) => down[points.indexOf(p)];
  const me = points[at];
  const closest = me
    ? points
        .map((p, i) => ({ p, i, d: Math.hypot(p.at[0] - me.at[0], p.at[1] - me.at[1]) }))
        .filter((x) => x.i !== at)
        .sort((a, b) => a.d - b.d)
        .slice(0, near)
    : [];
  return (
    <Tool label={label} className="space" caption={caption} credit={credit}>
      <div className="space-in">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {closest.map(({ p, i }) => (
            <line key={i} x1={X(me)} y1={Y(me)} x2={X(p)} y2={Y(p)} />
          ))}
        </svg>
        {points.map((p, i) => (
          <button key={p.name} type="button" aria-pressed={i === at} className={flips({ x: X(p), name: p.name }) ? "flip" : undefined} data-group={p.group ?? 0} data-near={closest.some((c) => c.i === i) || undefined} style={{ left: `${X(p)}%`, top: `${Y(p)}%` }} onClick={() => setAt(i === at ? -1 : i)}>
            <i aria-hidden="true" />
            {p.name}
          </button>
        ))}
      </div>
      {groups.length ? (
        <ul className="space-key">
          {groups.map((g, i) => (
            <li key={g} data-group={i}>
              <i aria-hidden="true" />
              {g}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="tool-says" aria-live="polite">
        {me ? (
          <>
            {fill(t.near, { name: me.name })} <b>{closest.map((c) => c.p.name).join(", ")}</b>
          </>
        ) : (
          t.start
        )}
      </p>
    </Tool>
  );
}
