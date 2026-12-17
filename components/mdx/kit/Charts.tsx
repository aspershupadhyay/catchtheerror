import type { ReactNode } from "react";
import { domain, num, overlapNote, pct, ticks, type Score } from "@/lib/mdx/kit";

// Charts drawn at build time: no chart library in the browser. Lines are SVG stretched to the box (strokes keep their
// width), while every label is HTML placed by percentage, so text stays at reading size on a phone. Each chart carries
// the same numbers as a table for screen readers.

function Frame({
  label,
  caption,
  source,
  example,
  children,
}: {
  label: string;
  caption?: ReactNode;
  source?: ReactNode;
  example?: boolean;
  children: ReactNode;
}) {
  return (
    <figure className="kit-figure rounded-lg bg-sheet px-4 pb-4 pt-4 shadow-paper ring-1 ring-line sm:px-6 sm:pb-5 sm:pt-5">
      <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.08em] text-muted">
        <span aria-hidden="true" className="size-2 rotate-[14deg] rounded-[2px] bg-tone-vivid" />
        {label}
        {example ? <span className="ml-auto rounded-[5px] bg-sheet-2 px-1.5 py-0.5 normal-case tracking-normal">example data</span> : null}
      </p>
      {children}
      {caption || source ? (
        <figcaption className="mt-4 border-t border-line pt-3 text-sm leading-relaxed text-ink-2">
          {caption}
          {source ? <span className="mt-1 block font-mono text-2xs text-muted">Source: {source}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function SrTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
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

type Series = { name: string; data: [number, number][] };

/** A line chart: one line in the course colour (more in grey), and one note on the moment that matters. */
export function LineChart({
  data,
  series,
  x = "x",
  y = "y",
  note,
  from,
  to,
  digits = 1,
  caption,
  source,
  example,
  label = "Chart",
}: {
  data?: [number, number][];
  series?: Series[];
  x?: string;
  y?: string;
  note?: { at: number; text: string };
  from?: number;
  to?: number;
  digits?: number;
  caption?: ReactNode;
  source?: ReactNode;
  example?: boolean;
  label?: string;
}) {
  const all: Series[] = series ?? [{ name: y, data: data ?? [] }];
  const points = all.flatMap((s) => s.data);
  if (!points.length) throw new Error("LineChart needs data");
  const xd: [number, number] = [Math.min(...points.map((p) => p[0])), Math.max(...points.map((p) => p[0]))];
  const yd = domain(
    points.map((p) => p[1]),
    from,
    to,
  );
  const X = (v: number) => pct(v, xd);
  const Y = (v: number) => 100 - pct(v, yd);
  const yt = ticks(yd[0], yd[1], 4);
  const xt = ticks(xd[0], xd[1], 5);
  const main = all[0].data;
  const hit = note ? main.reduce((b, p) => (Math.abs(p[0] - note.at) < Math.abs(b[0] - note.at) ? p : b), main[0]) : null;
  const right = hit ? X(hit[0]) > 60 : false;

  return (
    <Frame label={label} caption={caption} source={source} example={example}>
      {all.length > 1 ? (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2" aria-hidden="true">
          {all.map((s, i) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <i className={`h-0.5 w-4 rounded ${i === 0 ? "bg-tone-vivid" : "bg-faint"}`} />
              {s.name}
            </span>
          ))}
        </p>
      ) : null}
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2" aria-hidden="true">
        <div className="relative w-8 font-mono text-2xs text-muted sm:w-9">
          {yt.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ top: `${Y(t)}%` }}>
              {num(t, digits === 0 || Number.isInteger(t) ? 0 : digits)}
            </span>
          ))}
        </div>
        <div className="relative h-44 sm:h-56">
          <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            {yt.map((t) => (
              <line key={t} x1="0" x2="100" y1={Y(t)} y2={Y(t)} className="stroke-line" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {all
              .slice()
              .reverse()
              .map((s, ri) => {
                const first = ri === all.length - 1;
                return (
                  <polyline
                    key={s.name}
                    points={s.data.map((p) => `${X(p[0])},${Y(p[1])}`).join(" ")}
                    fill="none"
                    className={first ? "stroke-tone-vivid" : "stroke-faint"}
                    strokeWidth={first ? 2 : 1.5}
                    strokeDasharray={first ? undefined : "4 4"}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            {hit ? (
              <line
                x1={X(hit[0])}
                x2={X(hit[0])}
                y1="0"
                y2="100"
                className="stroke-ink-2"
                strokeWidth="1"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </svg>
          {hit && note ? (
            <>
              <span
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sheet ring-2 ring-tone-vivid"
                style={{ left: `${X(hit[0])}%`, top: `${Y(hit[1])}%` }}
              />
              <span
                className={`absolute top-1 max-w-[46%] rounded-[6px] bg-sheet/95 px-2 py-1 text-xs leading-snug text-ink shadow-paper ring-1 ring-line ${right ? "-translate-x-full -ml-2.5" : "ml-2.5"}`}
                style={{ left: `${X(hit[0])}%` }}
              >
                {note.text}
              </span>
            </>
          ) : null}
        </div>
        <span />
        <div className="relative mt-2 h-4 font-mono text-2xs text-muted">
          {xt.map((t, i) => (
            <span
              key={t}
              className={`absolute tabular-nums ${i === 0 ? "" : i === xt.length - 1 && X(t) > 95 ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: `${X(t)}%` }}
            >
              {num(t, Number.isInteger(t) ? 0 : 1)}
            </span>
          ))}
        </div>
        <span />
        <p className="mt-1 text-right font-mono text-2xs text-muted">{x} →</p>
      </div>
      <SrTable head={[x, ...all.map((s) => s.name)]} rows={main.map((p, i) => [p[0], ...all.map((s) => s.data[i]?.[1] ?? "")])} />
    </Frame>
  );
}

/**
 * Bars: a score per row, longest in the course colour. With `ci` on the rows, each bar carries its error range and the
 * chart says in words whether the lead is real (overlapNote). `unit` follows the number, `from` and `to` fix the scale.
 */
export function Bars({
  rows,
  unit = "",
  digits = 1,
  from = 0,
  to,
  note,
  caption,
  source,
  example,
  label = "Scores",
}: {
  rows: Score[];
  unit?: string;
  digits?: number;
  from?: number;
  to?: number;
  note?: string;
  caption?: ReactNode;
  source?: ReactNode;
  example?: boolean;
  label?: string;
}) {
  if (!rows.length) throw new Error("Bars needs rows");
  const d: [number, number] = [from, to ?? Math.max(...rows.map((r) => r.value + (r.ci ?? 0)))];
  const top = Math.max(...rows.map((r) => r.value));
  const verdict = note ?? overlapNote(rows);

  return (
    <Frame label={label} caption={caption} source={source} example={example}>
      <div className="mt-4 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 sm:gap-x-4" aria-hidden="true">
        {rows.map((r) => {
          const lead = r.value === top;
          return (
            <div key={r.label} className="contents">
              <span className={`max-w-[9rem] truncate text-sm ${lead ? "font-medium text-ink" : "text-ink-2"}`}>{r.label}</span>
              <span className="relative h-3 rounded-full bg-sheet-2 ring-1 ring-line ring-inset">
                <span
                  className={`absolute inset-y-0 left-0 rounded-full ${lead ? "bg-tone-vivid" : "bg-tone-edge"}`}
                  style={{ width: `${pct(r.value, d)}%` }}
                />
                {r.ci !== undefined ? (
                  <span
                    className="absolute -inset-y-1 border-x-2 border-ink before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-ink"
                    style={{
                      left: `${pct(r.value - r.ci, d)}%`,
                      width: `${pct(r.value + r.ci, d) - pct(r.value - r.ci, d)}%`,
                    }}
                  />
                ) : null}
              </span>
              <span className="text-right font-mono text-xs tabular-nums text-ink">
                {num(r.value, digits)}
                {unit}
                {r.ci !== undefined ? <span className="block text-2xs text-muted">±{num(r.ci, digits)}</span> : null}
              </span>
            </div>
          );
        })}
      </div>
      {verdict ? <p className="mt-4 rounded-md bg-hl/40 px-3 py-2 text-sm text-ink ring-1 ring-hl">{verdict}</p> : null}
      <SrTable
        head={["", `Score${unit ? ` (${unit})` : ""}`, ...(rows.some((r) => r.ci !== undefined) ? ["Error range ±"] : [])]}
        rows={rows.map((r) => [r.label, r.value, ...(r.ci !== undefined ? [r.ci] : [])])}
      />
    </Frame>
  );
}

/**
 * A worked-numbers table: numbers right-aligned in mono, one column drawn as bars (`bar`, a column index holding
 * percentages), one row lit (`mark`), and an optional total row.
 */
export function DataTable({
  cols,
  rows,
  bar,
  mark,
  total,
  caption,
}: {
  cols: string[];
  rows: (string | number)[][];
  bar?: number;
  mark?: number;
  total?: (string | number)[];
  caption?: ReactNode;
}) {
  const isNum = (v: string | number) => typeof v === "number" || /^[−-]?[\d.,]+\s?%?$/.test(String(v).trim());
  const numeric = cols.map((_, j) => rows.every((r) => isNum(r[j] ?? "")));
  const cell = (v: string | number, j: number) => (typeof v === "number" ? num(v, Number.isInteger(v) ? 0 : 2) : v);
  return (
    <figure className="kit-figure">
      <div
        className="overflow-x-auto rounded-lg bg-sheet shadow-paper ring-1 ring-line"
        tabIndex={0}
        role="region"
        aria-label={typeof caption === "string" ? caption : "Table"}
      >
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-sheet-2/70">
              {cols.map((c, j) => (
                <th
                  key={c}
                  scope="col"
                  className={`border-b border-line px-4 py-2.5 font-mono text-2xs font-medium uppercase tracking-[0.06em] text-muted ${numeric[j] ? "text-right" : "text-left"}`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={i === mark ? "bg-tone-wash" : undefined}>
                {r.map((v, j) => {
                  const p = j === bar ? parseFloat(String(v).replace("−", "-")) : NaN;
                  return (
                    <td
                      key={j}
                      className={`whitespace-nowrap border-b border-line px-4 py-2.5 ${numeric[j] ? "text-right font-mono tabular-nums text-ink" : "text-ink"} ${i === mark && j === 0 ? "font-medium" : ""}`}
                    >
                      {j === bar && Number.isFinite(p) ? (
                        <span className="inline-flex items-center justify-end gap-2.5">
                          <span aria-hidden="true" className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-sheet-2 sm:block">
                            <span
                              className={`block h-full rounded-full ${i === mark ? "bg-tone-vivid" : "bg-tone-edge"}`}
                              style={{
                                width: `${Math.min(100, Math.max(1.5, p))}%`,
                              }}
                            />
                          </span>
                          {cell(v, j)}
                        </span>
                      ) : (
                        cell(v, j)
                      )}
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
                  <td key={j} className={`px-4 py-2.5 font-medium text-ink ${numeric[j] ? "text-right font-mono tabular-nums" : ""}`}>
                    {cell(v, j)}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      {caption ? <figcaption className="mt-2.5 text-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
