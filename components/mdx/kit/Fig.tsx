import type { CSSProperties, ReactNode, Ref } from "react";
import { swing, type Pt } from "@/lib/draw";

// The template for everything drawn in a lesson: its name in handwriting, the drawing straight on the page, and what to
// notice under it. No box. Charts, grids, photos and tools all come through here, so they look like one hand drew them.

export type FigProps = {
  label: string;
  /** a control on the right of the name */
  aside?: ReactNode;
  caption?: ReactNode;
  /** whose picture or numbers these are, where a licence asks or they aren't ours */
  credit?: ReactNode;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
  style?: CSSProperties;
};

export function Fig({ label, aside, caption, credit, className = "", children, ref, style }: FigProps) {
  return (
    <figure ref={ref} className={`fig ${className}`} style={style}>
      <div className="fig-top">
        <p className="fig-name">{label}</p>
        {aside}
      </div>
      {children}
      {caption || credit ? (
        <figcaption>
          {caption}
          {credit ? <span className="credit">{credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Words and an arrow from them to a spot, given in % of the drawing. They go to whichever side has the room. */
export function PointAt({ x, y, children, seed = 3 }: { x: number; y: number; children: ReactNode; seed?: number }) {
  const [left, up] = [x > 55, y > 46];
  const from: Pt = [left ? -22 : 22, up ? -30 : 30];
  const to: Pt = [left ? -4 : 4, up ? -10 : 10];
  return (
    <span className="point-at" style={{ left: `${x}%`, top: `${y}%` }} data-left={left || undefined} data-up={up || undefined}>
      <svg aria-hidden="true">
        <path data-pen="ink" strokeWidth={1.6} d={swing(from, to, left === up ? -9 : 9, { seed, size: 8 })} />
      </svg>
      <em>{children}</em>
    </span>
  );
}

/** The same numbers as a table, for anybody who can't see the drawing. */
export function SrTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    // tables size to their content whatever their width, so the box around it is what's hidden
    <div className="sr-only">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
