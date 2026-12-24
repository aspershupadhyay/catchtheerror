"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";
import { num } from "@/lib/mdx/kit";
import { formula } from "@/lib/mdx/maths";
import { Dial, Tool } from "../parts";

const BENDS = { none: "x", relu: "relu(x)", sigmoid: "sigmoid(x)", tanh: "tanh(x)" } as const;
export type Input = { name: string; value: number; weight: number };

/** One neuron, taken apart: each input times its weight, added up, then bent. You set the weights. */
export function Neuron({ label, inputs, bias = 0, bend = "sigmoid", most = 3, says, caption }: { label: string; inputs: Input[]; bias?: number; bend?: keyof typeof BENDS; most?: number; /** what a low and a high answer mean */ says?: [string, string]; caption?: ReactNode }) {
  if (!inputs?.length || inputs.length > 4) throw new Error("<Neuron>: one to four inputs");
  const t = copy.kit.neuron;
  const [w, setW] = useState(inputs.map((i) => i.weight));
  const [b, setB] = useState(bias);
  const sums = inputs.map((x, i) => x.value * w[i]);
  const total = sums.reduce((s, v) => s + v, b);
  const out = formula(BENDS[bend])(total);
  // the bias goes as far as this one needs, which may be much further than a weight; and the bars are measured by the neuron as it started
  const far = Math.max(most, Math.ceil(Math.abs(bias) * 1.5));
  const widest = 1.5 * Math.max(...inputs.map((i) => Math.abs(i.value * i.weight)), Math.abs(bias)) || most;
  const bar = (v: number) => ({ "--w": `${Math.min(50, (Math.abs(v) / widest) * 50)}%` }) as CSSProperties;
  const n = (v: number) => num(v, 2);
  return (
    <Tool label={label} caption={caption} className="neuron">
      <div className="neuron-rows">
        {inputs.map((x, i) => (
          <div key={x.name} className="neuron-row">
            <Dial label={fill(t.weight, { name: x.name, value: x.value })} value={w[i]} min={-most} max={most} step={0.1} say={`× ${num(w[i], 1)}`} onChange={(v) => setW(w.map((q, k) => (k === i ? v : q)))} />
            <span className="pull" data-under={sums[i] < 0 || undefined} style={bar(sums[i])} aria-hidden="true" />
            <span className="made">{n(sums[i])}</span>
          </div>
        ))}
        <div className="neuron-row">
          <Dial label={t.bias} value={b} min={-far} max={far} step={0.1} say={`${b < 0 ? "−" : "+"} ${num(Math.abs(b), 1)}`} onChange={setB} />
          <span className="pull" data-under={b < 0 || undefined} style={bar(b)} aria-hidden="true" />
          <span className="made">{n(b)}</span>
        </div>
      </div>
      <p className="tool-says big-says" aria-live="polite">
        {fill(bend === "none" ? t.plain : t.bent, { sum: n(total), bend })} <b>{n(out)}</b>
        {says ? <span>{total > 0 ? says[1] : says[0]}</span> : null}
      </p>
    </Tool>
  );
}
