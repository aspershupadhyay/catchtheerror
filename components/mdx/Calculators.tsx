"use client";

import { useId, useState, type CSSProperties } from "react";

// Labs: small instruments inside a lesson. Each is a sheet with a header strip, controls, a readout and a verdict,
// so the number is felt before it's memorised.

const pct = (x: number) => (x >= 0.1 ? (x * 100).toFixed(1) : (x * 100).toFixed(x >= 0.001 ? 2 : 3)) + "%";

function Lab({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div className="calc overflow-hidden rounded-lg bg-sheet shadow-paper ring-1 ring-line" role="group" aria-labelledby={`${id}-t`}>
      <div className="flex h-10 items-center justify-between border-b border-line bg-sheet-2/60 px-4">
        <p className="label" id={`${id}-t`}>
          lab · {title}
        </p>
        <span className="label inline-flex items-center gap-1.5" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-green" /> live
        </span>
      </div>
      {children}
    </div>
  );
}

const fill = (v: number, min: number, max: number) => ({ "--fill": `${((v - min) / (max - min)) * 100}%` }) as CSSProperties;

// p^n, felt: drag per-step reliability and the number of steps, watch the chance of a clean run fall.
export function CompoundingCalc() {
  const id = useId();
  const [p, setP] = useState(95);
  const [n, setN] = useState(20);
  const per = p / 100;
  const total = Math.pow(per, n);
  const bars = Array.from({ length: n }, (_, k) => Math.pow(per, k + 1));
  const verdict = total >= 0.9 ? "ship it" : total >= 0.5 ? "a coin flip, roughly" : total >= 0.1 ? "mostly fails" : "almost never finishes";
  const tone = total >= 0.9 ? "text-green" : total >= 0.5 ? "text-ink" : "text-pen";

  return (
    <Lab id={id} title="compounding errors">
      <div className="grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label htmlFor={`${id}-p`} className="flex items-baseline justify-between text-sm text-ink-2">
            <span>Each step goes right</span>
            <output className="font-mono text-[15px] font-semibold text-ink">{p.toFixed(1)}%</output>
          </label>
          <input id={`${id}-p`} className="range mt-2" style={fill(p, 80, 99.9)} type="range" min={80} max={99.9} step={0.1} value={p} onChange={(e) => setP(+e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-n`} className="flex items-baseline justify-between text-sm text-ink-2">
            <span>Steps in the task</span>
            <output className="font-mono text-[15px] font-semibold text-ink">{n}</output>
          </label>
          <input id={`${id}-n`} className="range mt-2" style={fill(n, 1, 100)} type="range" min={1} max={100} step={1} value={n} onChange={(e) => setN(+e.target.value)} />
        </div>
      </div>
      <div className="mx-5 flex h-28 items-end gap-[2px] border-b border-l border-line pb-px pl-px sm:mx-6" aria-hidden="true">
        {bars.map((b, i) => (
          <span
            key={i}
            className={`min-w-px flex-1 rounded-t-[2px] transition-[height] duration-300 ease-out ${b < 0.5 ? "bg-red/70" : "bg-ink/80"}`}
            style={{ height: `${Math.max(b * 100, 1.5)}%` }}
          />
        ))}
      </div>
      <p className="mx-5 mt-1.5 flex justify-between font-mono text-[10px] text-muted sm:mx-6" aria-hidden="true">
        <span>step 1</span>
        <span>step {n}</span>
      </p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        <span className={`font-mono text-[34px] font-semibold leading-none tracking-tight ${tone}`}>{pct(total)}</span>
        <span className="text-sm text-ink-2">
          chance of a run with no errors: <strong className={tone}>{verdict}</strong>
        </span>
      </p>
    </Lab>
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
    <label className="flex flex-col gap-1.5" htmlFor={`${id}-${key}`}>
      <span className="text-sm text-ink-2">{label}</span>
      <span className="flex h-11 items-center gap-1.5 rounded-sm bg-desk px-3 ring-1 ring-line-2 focus-within:ring-2 focus-within:ring-blue">
        {prefix ? <span className="font-mono text-sm text-muted">{prefix}</span> : null}
        <input
          id={`${id}-${key}`}
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={value}
          onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
          className="w-full min-w-0 bg-transparent font-mono text-[15px] text-ink outline-none"
        />
      </span>
    </label>
  );
  return (
    <Lab id={id} title="tokens to money">
      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        {field("Words you send", words, setWords, "w", 100)}
        {field("Words it writes back", out, setOut, "o", 100)}
        {field("$ per million input tokens", pin, setPin, "pi", 0.5, "$")}
        {field("$ per million output tokens", pout, setPout, "po", 0.5, "$")}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        <span className="font-mono text-[34px] font-semibold leading-none tracking-tight text-ink">
          ${cost < 0.01 ? cost.toFixed(4) : cost.toFixed(3)}
        </span>
        <span className="text-sm text-ink-2">
          for one request: ≈{tin.toLocaleString("en")} tokens in, ≈{tout.toLocaleString("en")} out. A thousand of them:{" "}
          <strong className="text-ink">${(cost * 1000).toFixed(2)}</strong>
        </span>
      </p>
    </Lab>
  );
}
