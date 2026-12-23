import type { ReactNode } from "react";
import { curve, head, line, type Pt, type Scale } from "@/lib/draw";
import { num, ticks } from "@/lib/mdx/kit";

// Lines on axes, drawn by hand. SVG stretched to its box, with every word and dot in HTML on top, so text stays readable on
// a phone. Used by the charts drawn at build time and by the tools that redraw as you move them.

export type Pen = "main" | "other" | "third" | "fourth" | "touch";
export type Line = { points: readonly Pt[]; as?: Pen };
export type Box = { x: [number, number]; y: [number, number] };
/** where a value sits along a side, in %. Not held inside the picture: a line that leaves it is cut off by the edge */
export const along = (v: number, [lo, hi]: [number, number]) => ((v - lo) / (hi - lo || 1)) * 100;
/** what one % is in pixels, near enough: the box is about 600 by 250 */
const PX: Scale = [6, 2.5];
export const PENS: readonly Pen[] = ["main", "other", "third", "fourth"];

/** the part of a straight line that's on the picture */
function cut([a, b]: Pt[]): Pt[] {
  let [from, to] = [0, 1];
  for (const [p, d, lo, hi] of [[a[0], b[0] - a[0], 0, 100], [a[1], b[1] - a[1], -3, 103]] as const) {
    if (!d) {
      if (p < lo || p > hi) return [];
      continue;
    }
    const [s, e] = [(lo - p) / d, (hi - p) / d].sort((m, n) => m - n);
    from = Math.max(from, s);
    to = Math.min(to, e);
  }
  const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return from < to ? [at(from), at(to)] : [];
}

const say = (v: number) => num(v, Number.isInteger(v) ? 0 : Math.abs(v) < 0.1 ? 2 : 1);

export function Plot({ box, lines, dots = [], x = "", y = "", children }: { box: Box; lines: Line[]; dots?: readonly Pt[]; x?: string; y?: string; children?: ReactNode }) {
  const [xt, yt] = [ticks(box.x[0], box.x[1], 5), ticks(box.y[0], box.y[1], 4)];
  const X = (v: number) => along(v, box.x);
  const Y = (v: number) => 100 - along(v, box.y);
  const floor = box.y[0] < 0 && box.y[1] > 0 ? Y(0) : 100;
  const wall = box.x[0] < 0 && box.x[1] > 0 ? X(0) : 0;
  const at = (points: readonly Pt[]) => points.filter((p) => Number.isFinite(p[1])).map((p): Pt => [X(p[0]), Math.max(-6, Math.min(106, Y(p[1])))]);
  // a line that leaves the picture is lifted off the paper where it does
  const inside = (points: readonly Pt[]) => {
    const p = points.filter((q) => Number.isFinite(q[1]));
    const [first, last] = [p.findIndex((q) => Y(q[1]) >= -6 && Y(q[1]) <= 106), p.findLastIndex((q) => Y(q[1]) >= -6 && Y(q[1]) <= 106)];
    return first < 0 ? [] : at(p.slice(Math.max(0, first - 1), last + 2));
  };
  const widest = yt.map(say).reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <div className="plot" aria-hidden="true">
      {y ? <p className="plot-y">{y}</p> : null}
      <div className="plot-side">
        <span className="widest">{widest}</span>
        {yt.map((t) => (
          <span key={t} style={{ top: `${Y(t)}%` }}>
            {say(t)}
          </span>
        ))}
      </div>
      <div className="plot-in">
        <svg className="stretch" viewBox="0 0 100 100" preserveAspectRatio="none">
          {yt.map((t) => (t === box.y[0] || Math.abs(Y(t) - floor) < 0.5 ? null : <path key={t} data-pen="soft" className="rule" d={line([0, Y(t)], [100, Y(t)], { seed: Math.round(Y(t)) + 3, scale: PX, wobble: 0.6 })} />))}
          <path data-pen="ink" className="axis" d={line([-0.6, floor], [101, floor], { seed: 11, scale: PX }) + head([0, floor], [101, floor], { seed: 2, scale: PX, size: 8 })} />
          <path data-pen="ink" className="axis" d={line([wall, 101], [wall, -3], { seed: 23, scale: PX }) + head([wall, 100], [wall, -3], { seed: 6, scale: PX, size: 8 })} />
          {/* a line of no length with round ends is a dot that stays round however the picture is stretched */}
          {dots.length ? <path data-pen="ink" className="dots" d={dots.map((p) => `M${X(p[0]).toFixed(2)} ${Y(p[1]).toFixed(2)}h0.001`).join("")} /> : null}
          {lines.map((l, i) => {
            const p = l.as === "touch" ? cut(l.points.map((q): Pt => [X(q[0]), Y(q[1])])) : inside(l.points);
            return p.length > 1 ? <path key={i} data-pen="ink" className={l.as ?? "main"} pathLength={(l.as ?? "main") === "main" ? 1 : undefined} d={l.as === "touch" ? line(p[0], p[1], { seed: 31, scale: PX }) : curve(p, { seed: 5 + i * 17, scale: PX })} /> : null;
          })}
        </svg>
        {children}
      </div>
      <div className="plot-foot">
        {xt.map((t, i) => (
          <span key={t} className={i === xt.length - 1 && X(t) > 94 ? "last" : undefined} style={{ left: `${X(t)}%` }}>
            {say(t)}
          </span>
        ))}
      </div>
      {x ? <p className="plot-x">{x}</p> : null}
    </div>
  );
}

/** a dot on a Plot */
export const Dot = ({ at, box, as = "" }: { at: Pt; box: Box; as?: string }) => <i className={`plot-dot ${as}`} style={{ left: `${along(at[0], box.x)}%`, top: `${100 - along(at[1], box.y)}%` }} />;

/** which line is which, by the pen it's drawn with */
export function Key({ names }: { names: { name: string; as: Pen }[] }) {
  return (
    <p className="fig-key plot-in" style={{ height: "auto" }} aria-hidden="true">
      {names.map((k, i) => (
        <span key={k.name}>
          <svg viewBox="0 0 34 10" style={{ position: "static", width: 34, height: 10 }}>
            <path data-pen="ink" className={k.as} d={line([1, 5], [33, 5], { seed: i + 2 })} />
          </svg>
          {k.name}
        </span>
      ))}
    </p>
  );
}
