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
  const [pin, setPin] = useState(3);
  const [pout, setPout] = useState(15);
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

// An address, taken apart with the browser's own parser (the URL API), so what you see is what a browser sees.
const PARTS = [
  ["scheme", "bg-sky", "how to talk"],
  ["host", "bg-butter", "who to talk to"],
  ["port", "bg-sage", "which door"],
  ["path", "bg-rose", "what to ask for"],
  ["query", "bg-lilac", "extra details"],
  ["fragment", "bg-clay", "stays in the browser"],
] as const;
const DEFAULT_PORT: Record<string, string> = { "https:": "443", "http:": "80", "ftp:": "21", "ws:": "80", "wss:": "443" };

export function UrlAnatomy() {
  const id = useId();
  const [value, setValue] = useState("https://example.com/guides/start?lang=en&page=2#install");
  let u: URL | null = null;
  try {
    u = new URL(value.trim());
  } catch {
    u = null;
  }
  const params = u ? [...u.searchParams.entries()] : [];
  const got: Record<string, string> = u
    ? {
        scheme: u.protocol.replace(/:$/, ""),
        host: u.hostname,
        port: u.port || (DEFAULT_PORT[u.protocol] ? `${DEFAULT_PORT[u.protocol]} (default)` : ""),
        path: u.pathname,
        query: u.search.replace(/^\?/, ""),
        fragment: u.hash.replace(/^#/, ""),
      }
    : {};
  return (
    <Lab id={id} title="url anatomy">
      <div className="p-5 sm:p-6">
        <label htmlFor={`${id}-u`} className="text-sm text-ink-2">
          An address
        </label>
        <input
          id={`${id}-u`}
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="mt-1.5 h-11 w-full min-w-0 rounded-sm bg-desk px-3 font-mono text-[14px] text-ink outline-none ring-1 ring-line-2 focus:ring-2 focus:ring-blue"
        />
      </div>
      <div className="border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        {u ? (
          <dl className="grid gap-x-5 gap-y-2.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            {PARTS.map(([key, bg, hint]) => (
              <div key={key} className="contents">
                <dt className="label self-center">{key}</dt>
                <dd className="min-w-0">
                  {got[key] ? (
                    <span className={`inline-block max-w-full break-all rounded-[5px] px-2 py-0.5 font-mono text-[13.5px] text-paper-ink ${bg}`}>{got[key]}</span>
                  ) : (
                    <span className="font-mono text-[13.5px] text-faint">none</span>
                  )}
                </dd>
                <dd className="hidden self-center text-xs text-muted sm:block">{hint}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-ink-2">
            <strong className="text-pen">Not a full address yet.</strong> A URL needs a scheme at the front, such as{" "}
            <code className="font-mono text-[13px]">https://</code>.
          </p>
        )}
        {params.length ? (
          <p className="mt-4 border-t border-line pt-3 text-sm text-ink-2">
            The query holds {params.length} {params.length === 1 ? "value" : "values"}:{" "}
            {params.map(([k, v], i) => (
              <span key={`${k}-${i}`} className="mr-2 font-mono text-[13px] text-ink">
                {k} = {v || "(empty)"}
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </Lab>
  );
}

// Is one score really ahead of another? Each score is a proportion of n questions. To stay honest on small tests and
// at 0% or 100%, where the plain standard error collapses to zero, it uses the Agresti–Caffo adjustment: add one
// right and one wrong answer to each score before estimating the noise.
export function LeadCheck() {
  const id = useId();
  const [n, setN] = useState(500);
  const [a, setA] = useState(82);
  const [b, setB] = useState(79);
  const pa = Math.min(100, Math.max(0, a)) / 100;
  const pb = Math.min(100, Math.max(0, b)) / 100;
  const size = Math.max(1, Math.round(n));
  const adj = (p: number) => (p * size + 1) / (size + 2);
  const se = (p: number) => Math.sqrt((adj(p) * (1 - adj(p))) / (size + 2));
  const gap = Math.abs(pa - pb) * 100;
  const noise = 1.96 * Math.sqrt(se(pa) ** 2 + se(pb) ** 2) * 100;
  const real = Math.abs(adj(pa) - adj(pb)) * 100 > noise;
  const field = (label: string, value: number, set: (v: number) => void, key: string, max: number, suffix = "") => (
    <label className="flex flex-col gap-1.5" htmlFor={`${id}-${key}`}>
      <span className="text-sm text-ink-2">{label}</span>
      <span className="flex h-11 items-center gap-1.5 rounded-sm bg-desk px-3 ring-1 ring-line-2 focus-within:ring-2 focus-within:ring-blue">
        <input
          id={`${id}-${key}`}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          value={value}
          onChange={(e) => set(Math.min(max, Math.max(0, Number(e.target.value) || 0)))}
          className="w-full min-w-0 bg-transparent font-mono text-[15px] text-ink outline-none"
        />
        {suffix ? <span className="font-mono text-sm text-muted">{suffix}</span> : null}
      </span>
    </label>
  );
  const bar = (name: string, p: number, tone: string) => {
    const m = 1.96 * se(p) * 100;
    const lo = Math.max(0, p * 100 - m);
    const hi = Math.min(100, p * 100 + m);
    return (
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_5.5rem] items-center gap-3 text-sm">
        <span className="text-ink-2">{name}</span>
        <span className="relative h-6 rounded-[4px] bg-sheet-2">
          <span className={`absolute inset-y-1 rounded-[3px] opacity-35 ${tone}`} style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.6)}%` }} />
          <span className={`absolute inset-y-0 w-[3px] -translate-x-1/2 rounded-full ${tone}`} style={{ left: `${p * 100}%` }} />
        </span>
        <span className="text-right font-mono text-[13px] text-ink">
          {(p * 100).toFixed(1)} ±{m.toFixed(1)}
        </span>
      </div>
    );
  };
  return (
    <Lab id={id} title="is the lead real?">
      <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
        {field("Questions in the test", n, setN, "n", 1_000_000)}
        {field("Model A scored", a, setA, "a", 100, "%")}
        {field("Model B scored", b, setB, "b", 100, "%")}
      </div>
      <div className="flex flex-col gap-2.5 px-5 pb-5 sm:px-6" aria-hidden="true">
        {bar("Model A", pa, "bg-ink")}
        {bar("Model B", pb, "bg-blue")}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        <span className={`font-mono text-[34px] font-semibold leading-none tracking-tight ${real ? "text-green" : "text-pen"}`}>{gap.toFixed(1)} pts</span>
        <span className="text-sm text-ink-2">
          gap, against about ±{noise.toFixed(1)} points of sampling noise:{" "}
          <strong className={real ? "text-green" : "text-pen"}>{real ? "bigger than the noise" : "within the noise"}</strong>
        </span>
      </p>
      <p className="border-t border-line px-5 py-3 text-xs leading-relaxed text-muted sm:px-6">
        Uses a 95% level, adjusted for small tests, and treats the two scores as separate samples. When both models answer the very same
        questions, a paired test can detect smaller gaps.
      </p>
    </Lab>
  );
}
