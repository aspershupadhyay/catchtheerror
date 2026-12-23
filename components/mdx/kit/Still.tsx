import type { CSSProperties, ReactNode } from "react";
import { Fig } from "./Fig";

// Pictures of things that take time, and pictures of anything: drawn at build time, nothing sent to the browser but the
// page itself.

/* ------------------------------------------------------------------------------------------- what runs when */
export type Span = { from: number; to: number; says?: string; is?: "work" | "wait" | "key" | "bad" };

/** Who's busy when: a row each, and a bar for each thing they do. */
export function Schedule({ label, rows, unit = "", to, caption, credit }: { label: string; rows: { name: string; spans: Span[] }[]; unit?: string; to?: number; caption?: ReactNode; credit?: string }) {
  const end = to ?? Math.max(...rows.flatMap((r) => r.spans.map((s) => s.to)));
  if (!(end > 0)) throw new Error("<Schedule>: needs at least one bar");
  const at = (v: number) => `${(v / end) * 100}%`;
  const time = (v: number) => `${v}${unit ? ` ${unit}` : ""}`;
  return (
    <Fig label={label} caption={caption} credit={credit} className="schedule">
      <div className="lanes-of" aria-hidden="true">
        {rows.map((r) => (
          <div key={r.name} className="contents">
            <span className="who">{r.name}</span>
            <span className="lane-of">
              {r.spans.map((s, i) => (
                <i key={i} className="hatched" data-is={s.is ?? "work"} style={{ left: at(s.from), width: at(s.to - s.from) }}>
                  <span>{s.says}</span>
                </i>
              ))}
            </span>
          </div>
        ))}
        <span />
        <span className="span-ends">
          <span>0</span>
          <span>{time(end)}</span>
        </span>
      </div>
      <ul className="sr-only">
        {rows.map((r) => (
          <li key={r.name}>
            {r.name}: {r.spans.map((s) => `${s.says ? `${s.says}, ` : ""}${time(s.from)} to ${time(s.to)}${s.is === "wait" ? " (waiting)" : ""}`).join("; ")}
          </li>
        ))}
      </ul>
    </Fig>
  );
}

/* ------------------------------------------------------------------------------------------- one thing after another */
/** What happened, in order, with the time of each. */
export function Timeline({ label, rows, caption, credit }: { label: string; rows: { when: string; what: string; bad?: boolean }[]; caption?: ReactNode; credit?: string }) {
  return (
    <Fig label={label} caption={caption} credit={credit} className="timeline">
      <ol>
        {rows.map((r, i) => (
          <li key={i} className={r.bad ? "bad" : undefined}>
            <b>{r.when}</b>
            <span>{r.what}</span>
          </li>
        ))}
      </ol>
    </Fig>
  );
}

/* ------------------------------------------------------------------------------------------- pictures */
export type Photo = { src: string; alt: string; w: number; h: number; note?: string };

/** Pictures side by side: what a program was given, and what it made. `pixels` keeps small ones sharp when they're enlarged. */
export function Photos({ label, items, pixels, caption, credit }: { label: string; items: Photo[]; pixels?: boolean; caption?: ReactNode; credit?: string }) {
  for (const p of items) if (!p.alt?.trim() || !p.src?.startsWith("/lessons/") || !p.w || !p.h) throw new Error("<Photos>: each needs src (in /lessons/), alt, w and h");
  return (
    <Fig label={label} caption={caption} credit={credit} className="photos" style={{ "--n": items.length } as CSSProperties}>
      <ul>
        {items.map((p) => (
          <li key={p.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" className={pixels ? "sharp" : undefined} />
            {p.note ? <span>{p.note}</span> : null}
          </li>
        ))}
      </ul>
    </Fig>
  );
}
