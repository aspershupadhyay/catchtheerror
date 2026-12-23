"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";
import { num, softmax } from "@/lib/mdx/kit";
import { draw, shortlist } from "@/lib/mdx/maths";
import { Dial, Tool } from "../parts";

/** How the next word gets picked: the scores, three settings that change the odds, and a button that rolls the dice. */
export function Sampler({ label, prompt, words, scores, credit, caption }: { label: string; prompt: string; words: string[]; scores: number[]; credit?: string; caption?: ReactNode }) {
  if (words.length !== scores.length) throw new Error("<Sampler>: a score for every word");
  const t = copy.kit.sampler;
  const [temp, setTemp] = useState(1);
  const [k, setK] = useState(words.length);
  const [p, setP] = useState(1);
  const [got, setGot] = useState<number[]>([]);
  const odds = shortlist(softmax(scores, temp), k, p);
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setGot([]);
  };
  const times = words.map((_, i) => got.filter((g) => g === i).length);
  const last = got.at(-1);
  return (
    <Tool label={label} className="sampler" caption={caption} credit={credit}>
      <p className="prompt">
        {prompt} <b>{last === undefined ? "…" : words[last]}</b>
      </p>
      <ul className="odds">
        {words.map((w, i) => (
          <li key={w} data-out={odds[i] === 0 || undefined} data-last={i === last || undefined}>
            <span>{w}</span>
            <i aria-hidden="true" className="hatched" style={{ "--w": `${(odds[i] * 100).toFixed(2)}%`, "--fill": i === last ? "var(--color-red)" : "var(--pen-blue)" } as CSSProperties} />
            <span className="num">{odds[i] === 0 ? t.out : `${num(odds[i] * 100)}%`}</span>
            <span className="num tally">{got.length ? times[i] : ""}</span>
          </li>
        ))}
      </ul>
      <div className="dials three">
        <Dial label={t.temperature} value={temp} min={0.1} max={2} step={0.05} say={num(temp, 2)} onChange={change(setTemp)} />
        <Dial label={t.topk} value={k} min={1} max={words.length} say={k === words.length ? t.all : String(k)} onChange={change(setK)} />
        <Dial label={t.topp} value={p} min={0.1} max={1} step={0.05} say={p === 1 ? t.all : num(p, 2)} onChange={change(setP)} />
      </div>
      <div className="runs-said">
        <p aria-live="polite">{got.length ? fill(t.said, { n: got.length, word: words[last!] }) : t.start}</p>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ink" onClick={() => setGot([...got, draw(odds, Math.random())].slice(-999))}>
            {t.one}
          </button>
          <button type="button" className="btn btn-line" onClick={() => setGot([...got, ...Array.from({ length: 50 }, () => draw(odds, Math.random()))].slice(-999))}>
            {t.many}
          </button>
        </div>
      </div>
    </Tool>
  );
}
