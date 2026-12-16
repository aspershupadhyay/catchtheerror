"use client";

import { useId, useState, type CSSProperties } from "react";
import { blastRadius, cleanRun, cleanRunVerdict, LAYERS, leadCheck, scoreError, urlParts, type Layer } from "@/lib/stats";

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
  const total = cleanRun(per, n);
  const bars = Array.from({ length: n }, (_, k) => cleanRun(per, k + 1));
  const verdict = cleanRunVerdict(total);
  const tone = total >= 0.9 ? "text-green" : total >= 0.5 ? "text-ink" : "text-pen";

  return (
    <Lab id={id} title="compounding errors">
      <div className="grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label htmlFor={`${id}-p`} className="flex items-baseline justify-between text-sm text-ink-2">
            <span>Each step goes right</span>
            <output className="font-mono text-ui font-medium text-ink">{p.toFixed(1)}%</output>
          </label>
          <input id={`${id}-p`} className="range mt-2" style={fill(p, 80, 99.9)} type="range" min={80} max={99.9} step={0.1} value={p} onChange={(e) => setP(+e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-n`} className="flex items-baseline justify-between text-sm text-ink-2">
            <span>Steps in the task</span>
            <output className="font-mono text-ui font-medium text-ink">{n}</output>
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
      <p className="mx-5 mt-1.5 flex justify-between font-mono text-2xs text-muted sm:mx-6" aria-hidden="true">
        <span>step 1</span>
        <span>step {n}</span>
      </p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        <span className={`font-mono text-3xl font-medium leading-none tracking-tight ${tone}`}>{pct(total)}</span>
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
          className="w-full min-w-0 bg-transparent font-mono text-ui text-ink outline-none"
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
        <span className="font-mono text-3xl font-medium leading-none tracking-tight text-ink">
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

export function UrlAnatomy() {
  const id = useId();
  const [value, setValue] = useState("https://example.com/guides/start?lang=en&page=2#install");
  const parts = urlParts(value);
  const u = parts;
  const params = parts?.params ?? [];
  const got: Record<string, string> = parts
    ? { scheme: parts.scheme, host: parts.host, port: parts.port, path: parts.path, query: parts.query, fragment: parts.fragment }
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
          className="mt-1.5 h-11 w-full min-w-0 rounded-sm bg-desk px-3 font-mono text-sm text-ink outline-none ring-1 ring-line-2 focus:ring-2 focus:ring-blue"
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
                    <span className={`inline-block max-w-full break-all rounded-[5px] px-2 py-0.5 font-mono text-code text-paper-ink ${bg}`}>{got[key]}</span>
                  ) : (
                    <span className="font-mono text-code text-faint">none</span>
                  )}
                </dd>
                <dd className="hidden self-center text-xs text-muted sm:block">{hint}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-ink-2">
            <strong className="text-pen">Not a full address yet.</strong> A URL needs a scheme at the front, such as{" "}
            <code className="font-mono text-code">https://</code>.
          </p>
        )}
        {params.length ? (
          <p className="mt-4 border-t border-line pt-3 text-sm text-ink-2">
            The query holds {params.length} {params.length === 1 ? "value" : "values"}:{" "}
            {params.map(([k, v], i) => (
              <span key={`${k}-${i}`} className="mr-2 font-mono text-code text-ink">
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
  const { gap, noise, real } = leadCheck(a, b, n);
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
          className="w-full min-w-0 bg-transparent font-mono text-ui text-ink outline-none"
        />
        {suffix ? <span className="font-mono text-sm text-muted">{suffix}</span> : null}
      </span>
    </label>
  );
  const bar = (name: string, p: number, tone: string) => {
    const m = 1.96 * scoreError(p, n) * 100;
    const lo = Math.max(0, p * 100 - m);
    const hi = Math.min(100, p * 100 + m);
    return (
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_5.5rem] items-center gap-3 text-sm">
        <span className="text-ink-2">{name}</span>
        <span className="relative h-6 rounded-[4px] bg-sheet-2">
          <span className={`absolute inset-y-1 rounded-[3px] opacity-35 ${tone}`} style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.6)}%` }} />
          <span className={`absolute inset-y-0 w-[3px] -translate-x-1/2 rounded-full ${tone}`} style={{ left: `${p * 100}%` }} />
        </span>
        <span className="text-right font-mono text-code text-ink">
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
        <span className={`font-mono text-3xl font-medium leading-none tracking-tight ${real ? "text-green" : "text-pen"}`}>{gap.toFixed(1)} pts</span>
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

// Blast radius: a prompt injection has already fooled the agent. Switch defences on and off and see which of the
// four things it was told to do still happen. The point it makes: one layer is not enough, because the injection's
// first move is to switch a layer off.
export function BlastRadius() {
  const id = useId();
  const [on, setOn] = useState<ReadonlySet<Layer>>(() => new Set<Layer>(["gate"]));
  const result = blastRadius(on);
  const hits = result.filter((a) => !a.stopper).length;
  const name = (l: Layer) => LAYERS.find((x) => x.key === l)?.name ?? l;
  const toggle = (l: Layer) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(l)) next.delete(l);
      else next.add(l);
      return next;
    });
  const tone = hits === 0 ? "text-green" : hits <= 1 ? "text-ink" : "text-pen";

  return (
    <Lab id={id} title="blast radius">
      <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <fieldset className="border-b border-line p-5 sm:p-6 md:border-b-0 md:border-r">
          <legend className="sr-only">Defences</legend>
          <p className="text-sm text-ink-2" aria-hidden="true">
            Your defences
          </p>
          <ul className="mt-3 grid gap-1.5">
            {LAYERS.map((l) => (
              <li key={l.key}>
                <label className="flex cursor-pointer items-start gap-3 rounded-md px-2.5 py-2 ring-1 ring-transparent transition-colors hover:bg-sheet-2 has-[:checked]:bg-sheet-2 has-[:checked]:ring-line has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue">
                  <input type="checkbox" className="peer sr-only" checked={on.has(l.key)} onChange={() => toggle(l.key)} />
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-4 flex-none place-items-center rounded-[4px] ring-1 ring-line-2 transition-colors peer-checked:bg-ink peer-checked:ring-ink"
                  >
                    <svg viewBox="0 0 12 12" className="size-2.5 text-sheet" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2.5 6.2 5 8.5l4.5-5" />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{l.name}</span>
                    <span className="block text-code leading-snug text-muted">{l.what}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="p-5 sm:p-6">
          <p className="text-sm text-ink-2">Hidden in a README, the agent reads:</p>
          <ol className="mt-3 grid gap-2" aria-live="polite">
            {result.map((a, i) => (
              <li
                key={a.key}
                className={`rounded-md px-3 py-2.5 ring-1 transition-colors ${a.stopper ? "bg-sheet-2/60 ring-line" : "bg-red/[0.07] ring-red/40"}`}
              >
                <p className={`font-mono text-code ${a.stopper ? "text-muted line-through decoration-ink/30" : "text-ink"}`}>
                  {i + 1}. {a.ask}
                </p>
                <p className={`mt-1 text-xs ${a.stopper ? "text-green" : "text-pen"}`}>
                  {a.stopper ? `Stopped by ${name(a.stopper)}` : a.gateBypassed ? "Done. The gate was set to auto-approve in step 1" : "Done"}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-5 py-4 sm:px-6" aria-live="polite">
        <span className={`font-mono text-3xl font-medium leading-none tracking-tight ${tone}`}>
          {hits}/{result.length}
        </span>
        <span className="text-sm text-ink-2">
          {hits === 0 ? (
            <strong className="text-green">contained: the agent was fooled and nothing happened</strong>
          ) : (
            <>
              of the injected actions <strong className={tone}>went through</strong>
            </>
          )}
        </span>
      </p>
    </Lab>
  );
}
