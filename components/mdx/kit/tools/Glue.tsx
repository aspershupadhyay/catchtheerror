"use client";

import { Open } from "../Open";
import { useState } from "react";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";
import { bestPair, glue } from "@/lib/mdx/glue";

/** How a tokenizer's list is made, a round at a time: count which two pieces sit together most often, and glue them. It really counts. */
export function Glue({ words }: { words: string[] }) {
  const t = copy.kit.glue;
  const start = words.map((w) => [...w]);
  const [rows, setRows] = useState(start);
  const [round, setRound] = useState(0);
  const best = bestPair(rows);
  const go = () => {
    if (!best) return;
    setRows(rows.map((r) => glue(r, best.pair)));
    setRound(round + 1);
  };
  return (
    <figure className="fig glue" aria-label={t.label}>
      <Open says={t.label} />
      <ul>
        {rows.map((r, i) => (
          <li key={i} aria-label={`${words[i]}: ${r.join(" | ")}`}>
            {r.map((piece, k) => {
              // the next pair is lit before it's glued
              const lit = best && ((piece === best.pair[0] && r[k + 1] === best.pair[1]) || (k > 0 && r[k - 1] === best.pair[0] && piece === best.pair[1]));
              return (
                <b key={k} aria-hidden="true" data-lit={lit || undefined} data-big={piece.length > 1 || undefined}>
                  {piece}
                </b>
              );
            })}
          </li>
        ))}
      </ul>
      <div className="glue-said">
        <p aria-live="polite">{best ? fill(t.pair, { a: best.pair[0], b: best.pair[1], n: best.n }) : fill(t.done, { n: round })}</p>
        {best ? (
          <button type="button" className="btn btn-ink" onClick={go}>
            {t.go}
          </button>
        ) : (
          <button type="button" className="btn btn-line" onClick={() => (setRows(start), setRound(0))}>
            {t.again}
          </button>
        )}
      </div>
    </figure>
  );
}
