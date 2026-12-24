import type { CSSProperties, ReactNode } from "react";
import { box as rect, corners, hatch, line, seedOf, type Pt } from "@/lib/draw";
import { byX, domain, num, overlapNote, pct, type Score } from "@/lib/mdx/kit";
import { roomFor } from "@/lib/mdx/room";
import { Fig, PointAt, SrTable } from "./Fig";
import { Open } from "./Open";
import { along, Key, PENS, Plot } from "./Plot";

// Charts drawn at build time: no chart library in the browser, and nothing to download but the page. Each carries the same
// numbers as a table for screen readers.

type Series = { name: string; data: [number, number][] };
type Told = { label?: string; caption?: ReactNode; credit?: ReactNode; /** the numbers are made up, to show the idea */ example?: boolean };
const told = (example?: boolean) => (example ? <span className="made-up">made-up numbers</span> : null);

/** A line chart: one line that matters, up to three to compare it with, and a note pointing at the moment to look at. */
export function LineChart({
  data,
  series,
  x = "x",
  y = "y",
  note,
  from,
  to,
  caption,
  credit,
  example,
  label = "Chart",
}: Told & {
  data?: [number, number][];
  series?: Series[];
  x?: string;
  y?: string;
  note?: { at: number; text: string };
  from?: number;
  to?: number;
  /** kept for older lessons: the axis works out its own */
  digits?: number;
}) {
  const all: Series[] = series ?? [{ name: y, data: data ?? [] }];
  const points = all.flatMap((s) => s.data);
  if (!points.length) throw new Error("LineChart needs data");
  const b = {
    x: [Math.min(...points.map((p) => p[0])), Math.max(...points.map((p) => p[0]))] as [number, number],
    y: domain(
      points.map((p) => p[1]),
      from,
      to,
    ),
  };
  const hit = note ? all[0].data.reduce((q, p) => (Math.abs(p[0] - note.at) < Math.abs(q[0] - note.at) ? p : q)) : null;
  /** where a point is on the picture, in % from its top left */
  const spot = (p: readonly [number, number]): Pt => [along(p[0], b.x), 100 - along(p[1], b.y)];
  return (
    <Fig label={label} aside={told(example)} caption={caption} credit={credit} className="chart">
      {all.length > 1 ? <Key names={all.map((s, i) => ({ name: s.name, as: PENS[i % 4] }))} /> : null}
      {/* the line that matters goes on last, over the others */}
      <Plot box={b} x={x} y={all.length > 1 ? "" : y} lines={all.map((s, i) => ({ points: s.data, as: PENS[i % 4] })).reverse()}>
        {hit && note ? (
          <>
            <i className="plot-dot" style={{ left: `${spot(hit)[0]}%`, top: `${spot(hit)[1]}%` }} />
            <PointAt x={spot(hit)[0]} y={spot(hit)[1]} to={roomFor(note.text, spot(hit), all.map((s) => s.data.map(spot)))}>
              {note.text}
            </PointAt>
          </>
        ) : null}
      </Plot>
      <SrTable head={[x, ...all.map((s) => s.name)]} rows={byX(all).map((r) => r.map((v) => v ?? ""))} />
    </Fig>
  );
}

/** a bar's row is about this many pixels across; the drawing is stretched to fit */
const WIDE = 360;

/**
 * Bars: a score to a row, the best one in colour. With `ci` on the rows, each bar carries its error range and the chart says
 * in words whether the lead is real (overlapNote). `unit` follows the number, `from` and `to` fix the scale. best="low" picks
 * the shortest, for times, costs and losses.
 */
export function Bars({
  rows,
  unit = "",
  digits = 1,
  from = 0,
  to,
  note,
  caption,
  credit,
  example,
  label = "Scores",
  best = "high",
}: Told & {
  best?: "high" | "low";
  rows: Score[];
  unit?: string;
  digits?: number;
  from?: number;
  to?: number;
  note?: string;
}) {
  if (!rows.length) throw new Error("Bars needs rows");
  const d: [number, number] = [from, to ?? Math.max(...rows.map((r) => r.value + (r.ci ?? 0)))];
  const top = Math[best === "low" ? "min" : "max"](...rows.map((r) => r.value));
  const verdict = note ?? overlapNote(rows);
  const at = (v: number) => (pct(v, d) / 100) * WIDE;
  return (
    <Fig label={label} aside={told(example)} caption={caption} credit={credit} className="chart">
      <div className="bars-in" aria-hidden="true">
        {rows.map((r) => {
          const lead = r.value === top;
          const w = Math.max(2, at(r.value));
          const seed = seedOf(r.label);
          const whisker = r.ci === undefined ? null : ([at(r.value - r.ci), at(r.value + r.ci)] as const);
          return (
            <div key={r.label}>
              <span className="who" data-lead={lead || undefined}>
                {r.label}
              </span>
              <span className="track">
                <svg className="stretch" viewBox={`0 0 ${WIDE} 26`} preserveAspectRatio="none">
                  {w > 7 ? <path data-pen={lead ? "blue" : "soft"} strokeWidth={1.4} d={hatch(corners(1, 3, w - 2, 20), { seed, gap: 6 })} /> : null}
                  <path data-pen="ink" strokeWidth={1.6} d={rect(0, 2, w, 22, { seed })} />
                  {whisker ? (
                    <path
                      data-pen="ink"
                      strokeWidth={2}
                      d={([[[whisker[0], 13], [whisker[1], 13]], [[whisker[0], 6], [whisker[0], 20]], [[whisker[1], 6], [whisker[1], 20]]] as [Pt, Pt][]).map(([a, b], i) => line(a, b, { seed: seed + i, wobble: 0.6 })).join("")}
                    />
                  ) : null}
                </svg>
              </span>
              <span className="num">
                {num(r.value, digits)}
                {unit}
                {r.ci !== undefined ? <small>± {num(r.ci, digits)}</small> : null}
              </span>
            </div>
          );
        })}
      </div>
      {verdict ? <p className="verdict">{verdict}</p> : null}
      <SrTable
        head={["", `Score${unit ? ` (${unit})` : ""}`, ...(rows.some((r) => r.ci !== undefined) ? ["Error range ±"] : [])]}
        rows={rows.map((r) => [r.label, r.value, ...(r.ci !== undefined ? [r.ci] : [])])}
      />
    </Fig>
  );
}

/**
 * Numbers worked through: right-aligned, one column with a small bar beside it (`bar`, a column index holding percentages),
 * one row marked (`mark`), and an optional total row.
 */
export function DataTable({ cols, rows, bar, mark, total, caption, credit }: { cols: string[]; rows: (string | number)[][]; bar?: number; mark?: number; total?: (string | number)[]; caption?: ReactNode; credit?: ReactNode }) {
  const isNum = (v: string | number) => typeof v === "number" || /^[+−-]?[$€£]?[\d.,]+\s?%?$/.test(String(v).trim());
  const numeric = cols.map((_, j) => rows.every((r) => isNum(r[j] ?? "")));
  const cell = (v: string | number, j: number) => (typeof v === "number" ? num(v, Number.isInteger(v) ? 0 : 2) : v);
  return (
    <figure className="fig">
      <Open says={typeof caption === "string" ? caption : cols.join(", ")} />
      <div className="sums" tabIndex={0} role="region" aria-label={typeof caption === "string" ? caption : "Table"}>
        <table>
          <thead>
            <tr>
              {cols.map((c, j) => (
                <th key={c} scope="col" className={numeric[j] ? "num" : undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} data-mark={i === mark || undefined}>
                {r.map((v, j) => {
                  const p = j === bar ? parseFloat(String(v).replace("−", "-")) : NaN;
                  return (
                    <td key={j} className={numeric[j] ? "num" : String(v).length < 11 ? "short" : undefined}>
                      {Number.isFinite(p) ? (
                        <span className="mini" aria-hidden="true">
                          <i className="hatched" style={{ "--w": `${Math.min(100, Math.max(1.5, p))}%`, "--fill": i === mark ? "var(--pen-blue)" : "var(--pen-soft)" } as CSSProperties} />
                        </span>
                      ) : null}
                      {cell(v, j)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          {total ? (
            <tfoot>
              <tr>
                {total.map((v, j) => (
                  <td key={j} className={numeric[j] ? "num" : undefined}>
                    {cell(v, j)}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      {caption || credit ? (
        <figcaption>
          {caption}
          {credit ? <span className="credit">{credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
