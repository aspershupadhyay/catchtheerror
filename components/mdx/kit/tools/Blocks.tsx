"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/words.json";
import { Tool } from "../parts";

export type Part = { name: string; note?: string; key?: boolean; bad?: boolean };
type Way = { from: number; to: number; says?: string };

/**
 * How something is put together: parts from top to bottom, with an arrow between each. Parts in a list of their own
 * stand side by side. `skips` are lines that go round some of them, `loop` goes back up. Tap a part to read about it.
 */
export function Blocks({ label, parts, skips = [], loop, open = 0, caption }: { label: string; parts: (Part | Part[])[]; skips?: Way[]; loop?: Way; open?: number; caption?: ReactNode }) {
  const rows = parts.map((p) => (Array.isArray(p) ? p : [p]));
  const flat = rows.flat();
  const [at, setAt] = useState(flat[open]?.note ? open : flat.findIndex((p) => p.note));
  const id = useId();
  const start = rows.map((_, i) => rows.slice(0, i).reduce((n, r) => n + r.length, 0));
  const span = (w: Way) => ({ gridRow: `${w.from * 2 + 1} / ${w.to * 2 + 2}` }) as CSSProperties;
  return (
    <Tool label={label} caption={caption} className="blocks">
      <div className="blocks-in">
        <div className="stack" data-loop={loop ? "" : undefined} data-skips={skips.length ? "" : undefined}>
          {rows.map((r, i) => (
            <div key={i} className="contents">
              <div className="stack-row" style={{ gridRow: i * 2 + 1 }}>
                {r.map((p, k) => {
                  const me = start[i] + k;
                  const cls = `part${p.key ? " key-part" : ""}${p.bad ? " bad" : ""}`;
                  return p.note ? (
                    <button key={p.name} type="button" className={cls} aria-pressed={me === at} aria-controls={id} onClick={() => setAt(me)}>
                      {p.name}
                    </button>
                  ) : (
                    <span key={p.name} className={cls}>
                      {p.name}
                    </span>
                  );
                })}
              </div>
              {i < rows.length - 1 ? <i className="down" style={{ gridRow: i * 2 + 2 }} aria-hidden="true" /> : null}
            </div>
          ))}
          {skips.map((w, i) => (
            <span key={i} className="skip" style={span(w)}>
              <em>{w.says ?? copy.kit.blocks.skip}</em>
            </span>
          ))}
          {loop ? (
            <span className="loop" style={span(loop)}>
              <em>{loop.says}</em>
            </span>
          ) : null}
        </div>
        {at >= 0 ? (
          <div id={id} className="part-note" aria-live="polite">
            <b>{flat[at].name}</b>
            <p>{flat[at].note}</p>
          </div>
        ) : null}
      </div>
    </Tool>
  );
}
