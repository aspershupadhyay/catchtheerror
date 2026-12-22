"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { Choose, Tool } from "../parts";

export type Head = { name: string; rows: number[][] };

/** Tap a word to see which words it looks at, and how much. Each row of `rows` is one word's shares of the others. */
export function Attend({ label, words, heads, start = 0, source, caption }: { label: string; words: string[]; heads: Head[]; start?: number; source?: string; caption?: ReactNode }) {
  for (const h of heads) if (h.rows.length !== words.length || h.rows.some((r) => r.length !== words.length)) throw new Error(`<Attend>: "${h.name}" needs ${words.length} rows of ${words.length}`);
  const [at, setAt] = useState(start);
  const [head, setHead] = useState(0);
  const t = copy.kit.attend;
  const row = heads[head].rows[at];
  const most = Math.max(...row, 1e-9);
  const top = row
    .map((v, i) => ({ v, i }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 3)
    .filter((x) => x.v >= 0.03);
  return (
    <Tool label={label} className="attend" caption={caption || source ? <>{caption}{source ? <span className="src">Source: {source}</span> : null}</> : null}>
      {heads.length > 1 ? <Choose label={t.pick} options={heads.map((h) => h.name)} at={head} onPick={setHead} /> : null}
      <div className="attend-words" role="group" aria-label={t.words}>
        {words.map((w, i) => (
          <button key={i} type="button" aria-pressed={i === at} style={{ "--v": (row[i] / most).toFixed(3) } as CSSProperties} onClick={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
            {w}
            <span aria-hidden="true">{row[i] >= 0.01 ? `${Math.round(row[i] * 100)}%` : " "}</span>
          </button>
        ))}
      </div>
      <p className="tool-says" aria-live="polite">
        {fill(t.says, { word: words[at] })} {top.map((x) => `${x.i === at ? t.itself : `“${words[x.i]}”`} (${Math.round(x.v * 100)}%)`).join(", ")}.
      </p>
    </Tool>
  );
}
