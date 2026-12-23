"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";
import { num } from "@/lib/mdx/kit";
import { surprise } from "@/lib/mdx/maths";
import { Dial, Tool } from "../parts";

/**
 * What a wrong guess costs. The truth is a share for each option; the reader sets their own, and sees how surprised
 * they'd be on average (cross-entropy), how surprised anybody has to be (entropy), and the gap between them (KL divergence).
 */
export function Wager({ label, options, truth, start, unit = "bits", caption }: { label: string; options: string[]; /** how often each really happens, in any units */ truth: number[]; start?: number[]; unit?: "bits" | "nats"; caption?: ReactNode }) {
  if (options.length !== truth.length || options.length > 6) throw new Error("<Wager>: up to six options, and a truth for each");
  const share = (v: number[]) => {
    const all = v.reduce((a, b) => a + b, 0);
    return v.map((x) => (all ? x / all : 1 / v.length));
  };
  const t = copy.kit.wager;
  const [mine, setMine] = useState(start ?? options.map(() => 50));
  const p = share(truth);
  const q = share(mine);
  const { cross, least, extra } = surprise(p, q, unit === "bits" ? 2 : Math.E);
  const say = (v: number) => (Number.isFinite(v) ? num(v, 2) : t.forever);
  return (
    <Tool
      label={label}
      caption={caption}
      className="wager"
      aside={
        <button type="button" className="again" onClick={() => setMine(p.map((x) => Math.round(x * 100)))}>
          {t.match}
        </button>
      }
    >
      <ul>
        {options.map((o, i) => (
          <li key={o}>
            <Dial label={o} value={mine[i]} min={0} max={100} say={`${Math.round(q[i] * 100)}%`} onChange={(v) => setMine(mine.map((x, k) => (k === i ? v : x)))} />
            <span className="real" style={{ "--p": `${(p[i] * 100).toFixed(2)}%`, "--q": `${(q[i] * 100).toFixed(2)}%` } as CSSProperties} aria-hidden="true">
              <i />
              <b />
            </span>
            <span className="num">{fill(t.really, { p: Math.round(p[i] * 100) })}</span>
          </li>
        ))}
      </ul>
      <div className="tool-says wager-sum" aria-live="polite">
        <p>
          {t.yours} <b>{say(cross)}</b>
        </p>
        <p>
          {t.least} <b>{say(least)}</b>
        </p>
        <p className="gap">
          {t.extra} <b>{Number.isFinite(extra) ? `${num(extra, 2)} ${unit}` : t.forever}</b>
        </p>
      </div>
    </Tool>
  );
}
