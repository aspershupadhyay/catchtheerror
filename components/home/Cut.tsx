"use client";

import { useId, useRef, useState } from "react";
import Link from "@/components/SmartLink";
import { loadCutter, type Piece } from "./cutter";
import { fill, HOME, Swap } from "./words";

// Two goes with the scissors: cut a word where you think an AI would, then see how it cuts your own name.

const C = HOME.cut;
const LETTERS = [...C.word];
/** where the real cuts are: the index of the first letter of each piece after the first */
const REAL = C.pieces.slice(0, -1).reduce<number[]>((a, [t]) => [...a, (a.at(-1) ?? 0) + t.length], []);
const starts = [0, ...REAL];

export function CutWord({ lesson, onDone }: { lesson: { href: string; title: string }; onDone: (right: boolean) => void }) {
  const [cuts, setCuts] = useState<number[]>([]);
  const [marked, setMarked] = useState(false);
  const shown = marked ? REAL : cuts;
  const right = cuts.join() === REAL.join();
  const parts = [0, ...cuts].map((k, i) => C.word.slice(k, cuts[i] ?? C.word.length)).join(", ");

  return (
    <div>
      <Swap on={marked} before={<h2 className="head text-display">{C.title}</h2>} after={<p className="head text-display" role="status">{marked ? C.truth : " "}</p>} />
      <Swap
        on={marked}
        className="mt-3 max-w-[58ch] text-lede text-ink-2"
        before={<p>{C.lead}</p>}
        after={
          <p>
            {right ? C.right : cuts.length ? fill(C.wrong, { parts }) : C.whole} {C.why}{" "}
            <Link href={lesson.href} className="link text-ink">
              {lesson.title}
            </Link>
          </p>
        }
      />
      <div className="hm-word" role="group" aria-label={C.word}>
        {LETTERS.map((ch, i) => {
          const moved = shown.filter((k) => k <= i).length;
          const real = marked && REAL.includes(i);
          const at = starts.indexOf(i);
          return (
            <span key={i} style={{ translate: `${moved * 0.17}em ${marked ? (moved % 2 ? 0.035 : -0.02) : 0}em` }}>
              {ch}
              {i > 0 ? (
                <button
                  type="button"
                  className="hm-slit"
                  aria-label={`Cut after ${C.word.slice(0, i)}`}
                  aria-pressed={cuts.includes(i)}
                  data-real={real || undefined}
                  disabled={marked}
                  onClick={() => setCuts((c) => (c.includes(i) ? c.filter((k) => k !== i) : [...c, i].sort((a, b) => a - b)))}
                >
                  {real ? (
                    <svg viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M7 0C4 22 8 46 5 72 4 84 6 94 4 100 9 95 8 85 9 73 11 48 7 22 9 1Z" />
                    </svg>
                  ) : (
                    <i />
                  )}
                </button>
              ) : null}
              {marked && at >= 0 ? <small>{C.pieces[at][1]}</small> : null}
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex min-h-11 items-center">
        {marked ? (
          <p className="text-sm text-muted">{C.source}</p>
        ) : (
          <button
            type="button"
            className="btn btn-ink"
            onClick={() => {
              setMarked(true);
              onDone(right);
            }}
          >
            {C.go}
          </button>
        )}
      </div>
    </div>
  );
}

const N = HOME.name;
const SAMPLE: Piece[] = N.sample.map(([text, id]) => ({ text, ids: [Number(id)] }));
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export function CutName() {
  const id = useId();
  const [name, setName] = useState("");
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  const latest = useRef("");

  const type = (v: string) => {
    setName(v);
    latest.current = v;
    if (!v.trim()) {
      setPieces(null);
      setState("ready");
      return;
    }
    const slow = window.setTimeout(() => latest.current === v && setState("loading"), 120);
    loadCutter(N.file)
      .then((cut) => {
        if (latest.current !== v) return;
        setPieces(cut(v));
        setState("ready");
      })
      .catch(() => latest.current === v && setState("failed"))
      .finally(() => clearTimeout(slow));
  };

  const shown = pieces ?? SAMPLE;
  const total = pieces ? pieces.reduce((k, p) => k + p.ids.length, 0) : 0;
  const say =
    state === "failed" ? N.failed : state === "loading" ? N.loading : !pieces ? N.sampleSay : total === 1 ? N.one : total === 2 ? N.two : total === 3 ? N.three : fill(N.many, { n: COUNT[total] ?? total });
  // wide scripts take about twice the room; the pieces shrink to stay on one line for as long as they can
  const room = shown.reduce((w, p) => w + [...p.text].reduce((k, ch) => k + (ch > "\u2e7f" ? 1.02 : 0.56), 0) + 0.28, 0.2);

  return (
    <div className="mt-14 grid items-start gap-x-16 gap-y-8 border-t border-line pt-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:pt-14">
      <div>
        <label htmlFor={id} className="head block text-display">
          {N.label}
        </label>
        <input
          id={id}
          className="hm-name"
          type="text"
          dir="auto"
          maxLength={28}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={N.placeholder}
          aria-describedby={`${id}-hint`}
          value={name}
          onFocus={() => void loadCutter(N.file).catch(() => {})}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        <p id={`${id}-hint`} className="mt-2.5 text-sm text-muted">
          {N.hint}
        </p>
      </div>
      <div className="@container min-w-0">
        <p className="hm-pieces" dir="auto" style={{ fontSize: `clamp(30px, ${(100 / room).toFixed(2)}cqw, 92px)` }} data-sample={!pieces || undefined}>
          {shown.map((p, i) => (
            <span key={`${i}-${p.ids.join()}`}>
              {p.text}
              <small>{p.ids.join(" ")}</small>
            </span>
          ))}
        </p>
        <p className="mt-4 max-w-[44ch] text-lede text-ink-2" aria-live="polite">
          {say}
        </p>
      </div>
    </div>
  );
}
