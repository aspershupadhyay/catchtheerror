import type { CSSProperties, ReactNode } from "react";
import { num } from "@/lib/mdx/kit";

// Numbers in rows and columns, drawn at build time: a matrix, a table of attention, a picture made of pixels. Colour
// says how big a number is and which side of zero it's on; the number itself is there too, unless it's a picture.

export type GridOf = {
  name?: string;
  rows: (number | string)[][];
  /** words along the top and down the side */
  top?: string[];
  side?: string[];
  /** "numbers" is plain, "heat" colours each cell by its size, "pixels" is a picture with no words in it */
  as?: "numbers" | "heat" | "pixels";
  digits?: number;
  /** cells to light: "row 1", "col 2" or "0,3", counted from 0 */
  mark?: string[];
  /** what 0 and full colour stand for, when it isn't the smallest and largest number here */
  range?: [number, number];
};

const lit = (marks: string[] = [], i: number, j: number) => marks.some((m) => m === `row ${i}` || m === `col ${j}` || m.replace(/\s/g, "") === `${i},${j}`);

export function Cells({ name, rows, top, side, as = "numbers", digits, mark, range }: GridOf) {
  const nums = rows.flat().filter((v): v is number => typeof v === "number");
  const most = range ? Math.max(Math.abs(range[0]), Math.abs(range[1])) : Math.max(...nums.map(Math.abs), 1e-9);
  const [lo, hi] = range ?? [Math.min(...nums), Math.max(...nums)];
  const d = digits ?? (nums.every(Number.isInteger) ? 0 : 2);
  const n = Math.max(...rows.map((r) => r.length));
  const shade = (v: number | string) => (typeof v !== "number" ? 0 : as === "pixels" ? (v - lo) / (hi - lo || 1) : Math.abs(v) / most);
  const cell = (v: number | string | undefined, i: number, j: number) => (
    <b key={j} data-lit={lit(mark, i, j) || undefined} data-under={typeof v === "number" && v < 0 ? "" : undefined} data-none={v === undefined || v === "" ? "" : undefined} style={as === "numbers" ? undefined : ({ "--v": shade(v ?? "").toFixed(3) } as CSSProperties)}>
      {as === "pixels" ? null : typeof v === "number" ? num(v, d) : v}
    </b>
  );
  // one row with words over it can wrap, so each word stays with its number
  const strip = rows.length === 1 && top && !side && as !== "pixels";
  return (
    <div className={`cells ${as}`} style={{ "--n": n } as CSSProperties}>
      {name ? <p className="cells-name">{name}</p> : null}
      {strip ? (
        <div className="cells-strip" aria-hidden="true">
          {top.map((t, j) => (
            <span key={j}>
              <span className="cells-word">{t}</span>
              {cell(rows[0][j], 0, j)}
            </span>
          ))}
        </div>
      ) : (
      <div className={side ? "cells-box sided" : "cells-box"} aria-hidden="true">
        {top ? (
          <>
            {side ? <span /> : null}
            {top.map((t, j) => (
              <span key={j} className="cells-word">
                {t}
              </span>
            ))}
          </>
        ) : null}
        {rows.map((r, i) => (
          <div key={i} className="contents">
            {side ? <span className="cells-word side">{side[i]}</span> : null}
            {Array.from({ length: n }, (_, j) => cell(r[j], i, j))}
          </div>
        ))}
      </div>
      )}
      {as === "pixels" ? null : (
        <div className="sr-only">
          <table>
            {top ? (
              <thead>
                <tr>
                  {side ? <td /> : null}
                  {top.map((t, j) => (
                    <th key={j}>{t}</th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {side ? <th scope="row">{side[i]}</th> : null}
                  {r.map((v, j) => (
                    <td key={j}>{typeof v === "number" ? num(v, d) : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** One grid or a few in a row, with the signs between them: a × b = c. */
export function Grid({ label, grids, signs = [], caption, source }: { label: string; grids: GridOf[]; signs?: string[]; caption?: ReactNode; source?: string }) {
  if (!grids?.length) throw new Error("<Grid>: needs at least one grid");
  return (
    <figure className="kit tool">
      <div className="kit-top">
        <p>{label}</p>
      </div>
      <div className="grids" data-alone={(grids.length === 1 && grids[0].as === "pixels") || undefined} tabIndex={0} role="group" aria-label={label}>
        {grids.map((g, i) => (
          <div key={i} className="contents">
            {i && signs[i - 1] ? <span className="sign">{signs[i - 1]}</span> : null}
            <Cells {...g} />
          </div>
        ))}
      </div>
      {caption || source ? (
        <figcaption>
          {caption}
          {source ? <span className="src">Source: {source}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
