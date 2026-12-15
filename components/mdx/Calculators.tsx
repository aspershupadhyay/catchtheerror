"use client";

import { useId, useState } from "react";

const pct = (x: number) => (x >= 0.995 ? (x * 100).toFixed(1) : x >= 0.1 ? (x * 100).toFixed(1) : (x * 100).toFixed(x >= 0.001 ? 2 : 3)) + "%";

// p^n, felt: drag per-step reliability and the number of steps, watch the chance of a clean run fall.
export function CompoundingCalc() {
  const id = useId();
  const [p, setP] = useState(95);
  const [n, setN] = useState(20);
  const per = p / 100;
  const total = Math.pow(per, n);
  const bars = Array.from({ length: n }, (_, k) => Math.pow(per, k + 1));
  const verdict = total >= 0.9 ? "ship it" : total >= 0.5 ? "a coin flip, roughly" : total >= 0.1 ? "mostly fails" : "almost never finishes";

  return (
    <div className="calc" role="group" aria-labelledby={`${id}-t`}>
      <p className="calc-title mono" id={`${id}-t`}>
        compounding.calc
      </p>
      <div className="calc-controls">
        <label htmlFor={`${id}-p`}>
          <span>Each step goes right</span>
          <output className="calc-val">{p.toFixed(1)}%</output>
        </label>
        <input id={`${id}-p`} type="range" min={80} max={99.9} step={0.1} value={p} onChange={(e) => setP(+e.target.value)} />
        <label htmlFor={`${id}-n`}>
          <span>Steps in the task</span>
          <output className="calc-val">{n}</output>
        </label>
        <input id={`${id}-n`} type="range" min={1} max={100} step={1} value={n} onChange={(e) => setN(+e.target.value)} />
      </div>
      <div className="calc-chart" aria-hidden="true">
        {bars.map((b, i) => (
          <span key={i} style={{ height: `${Math.max(b * 100, 1.5)}%` }} />
        ))}
      </div>
      <p className="calc-out" aria-live="polite">
        <span className="calc-big">{pct(total)}</span>
        <span>
          chance of a run with no errors: <strong>{verdict}</strong>
        </span>
      </p>
    </div>
  );
}

// Words to tokens to money. Uses the rough English rule: one token ≈ 0.75 words.
export function TokenCost() {
  const id = useId();
  const [words, setWords] = useState(2000);
  const [out, setOut] = useState(500);
  const [pin, setPin] = useState(8);
  const [pout, setPout] = useState(40);
  const tin = Math.round(words / 0.75);
  const tout = Math.round(out / 0.75);
  const cost = (tin * pin + tout * pout) / 1_000_000;
  const field = (label: string, value: number, set: (n: number) => void, key: string, step = 1, prefix = "") => (
    <label className="calc-field" htmlFor={`${id}-${key}`}>
      <span>{label}</span>
      <span className="calc-input">
        {prefix ? <span className="mono">{prefix}</span> : null}
        <input
          id={`${id}-${key}`}
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={value}
          onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
        />
      </span>
    </label>
  );
  return (
    <div className="calc" role="group" aria-labelledby={`${id}-t`}>
      <p className="calc-title mono" id={`${id}-t`}>
        tokens.calc
      </p>
      <div className="calc-grid">
        {field("Words you send", words, setWords, "w", 100)}
        {field("Words it writes back", out, setOut, "o", 100)}
        {field("$ per million input tokens", pin, setPin, "pi", 0.5, "$")}
        {field("$ per million output tokens", pout, setPout, "po", 0.5, "$")}
      </div>
      <p className="calc-out" aria-live="polite">
        <span className="calc-big">${cost < 0.01 ? cost.toFixed(4) : cost.toFixed(3)}</span>
        <span>
          for one request: ≈{tin.toLocaleString("en")} tokens in, ≈{tout.toLocaleString("en")} out. A thousand of them:{" "}
          <strong>${(cost * 1000).toFixed(2)}</strong>
        </span>
      </p>
    </div>
  );
}
