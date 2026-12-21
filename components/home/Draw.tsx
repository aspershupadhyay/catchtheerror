"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/SmartLink";
import { calm, Paper, percent } from "./paper";
import { Fixed, fill, HOME, Swap } from "./words";

// Draw the chance that a 20-step job works, then watch the red pen put it right. After that the page stops explaining
// and does it: the AI books your trip, step by step along the chart's own axis, until something goes wrong.

const D = HOME.draw;
const TRIP = HOME.trip;
const n = TRIP.length;
const real = D.p ** n;

type Phase = "idle" | "part" | "draw" | "pen" | "done";
/** `at`: steps finished. `broke`: the step that failed, 0 while it's fine. */
type Run = { at: number; broke: number; going: boolean };
const REST: Run = { at: 0, broke: 0, going: false };

/** how one trip goes: the step that breaks, or 0 */
const roll = () => TRIP.findIndex(() => Math.random() >= D.p) + 1;

const Tick = () => (
  <svg viewBox="0 0 24 24" className="hm-mark stroke-ink">
    <path d="M4.5 13.2C6.4 14.9 8 16.9 9.4 19.3 12 13.6 15.4 8.7 20 4.6" />
  </svg>
);
const Cross = () => (
  <svg viewBox="0 0 24 24" className="hm-mark hm-cross stroke-red">
    <path d="M5 5.4C9.8 9.7 14.4 14 19.4 19.2M18.8 4.6C14 9.4 9.6 14 5.2 19.6" />
  </svg>
);

export default function Draw({ lesson, onDone }: { lesson: { href: string; title: string }; onDone: (guess: number | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useRef<Paper | null>(null);
  const pulling = useRef(false);
  const timer = useRef(0);
  const [ph, setPh] = useState<Phase>("idle");
  const [guess, setGuess] = useState<number | null>(null);
  const [run, setRun] = useState<Run>(REST);
  const [score, setScore] = useState({ sent: 0, won: 0 });
  const [crowd, setCrowd] = useState<number | null>(null); // how many of the last 100 made it; -1 while they walk

  useEffect(() => {
    const p = new Paper(canvas.current!, n, D.p);
    paper.current = p;
    return () => {
      clearTimeout(timer.current);
      p.free();
    };
  }, []);

  const send = () => {
    clearTimeout(timer.current);
    paper.current!.clearCrowd();
    setCrowd(null);
    const broke = roll();
    const last = broke || n;
    const end = () => {
      setRun({ at: broke ? broke - 1 : n, broke, going: false });
      setScore((s) => ({ sent: s.sent + 1, won: s.won + (broke ? 0 : 1) }));
    };
    if (calm()) return end();
    const step = (k: number) => {
      if (k >= last) return end();
      setRun({ at: k, broke: 0, going: true });
      timer.current = window.setTimeout(() => step(k + 1), 170);
    };
    step(0);
  };

  const hundred = () => {
    clearTimeout(timer.current);
    const left = Array<number>(n + 1).fill(1);
    let won = 100;
    for (let i = 0; i < 100; i++) {
      const broke = roll();
      if (!broke) continue;
      won--;
      for (let k = broke; k <= n; k++) left[k] -= 0.01;
    }
    setRun(REST);
    setCrowd(-1);
    paper.current!.send(left, () => setCrowd(won));
  };

  // the red pen, then the first trip
  const mark = (g: number | null) => {
    pulling.current = false;
    setPh("pen");
    setGuess(g);
    paper.current!.truth(() => {
      setPh("done");
      onDone(g);
      timer.current = window.setTimeout(send, calm() ? 0 : 900);
    });
  };
  const finish = () => {
    paper.current!.finish();
    mark(paper.current!.end);
  };
  const pull = (e: React.PointerEvent) => {
    const p = paper.current!;
    p.at(e);
    if (p.reach >= 1) finish();
    else setPh("draw");
  };
  const redraw = () => {
    clearTimeout(timer.current);
    paper.current!.wipe();
    setPh("idle");
    setGuess(null);
    setRun(REST);
    setScore({ sent: 0, won: 0 });
    setCrowd(null);
  };

  const done = ph === "done";
  const you = guess === null ? null : Math.round(guess * 100);
  const gap = you === null ? 0 : you - Math.round(real * 100);
  const word = you === null || gap > 7 ? "" : gap < -7 ? D.gloomy : Math.abs(gap) <= 2 ? D.spot : D.close;
  const [before, after] = D.truth;
  const over = done && !run.going && (run.broke > 0 || run.at === n);
  const said = run.broke ? TRIP[run.broke - 1][1] : "";

  return (
    <section className="hm-stage" aria-labelledby="hero-h">
      <div className="wrap pb-4 pt-6 sm:pt-9">
        {/* one swap for both lines, so the chart stays put when the answer replaces the question */}
        <Swap
          on={done}
          before={
            <>
              <h1 id="hero-h" className="head text-hero">
                {D.title}
              </h1>
              <p className="mt-2 max-w-[58ch] text-lede text-ink-2 sm:mt-3">{fill(D.lead, { n, p: percent(D.p) })}</p>
            </>
          }
          after={
            // always there, just not visible: it holds its own space, so the chart doesn't jump when it appears
            <>
              <p className="hm-truth head text-hero">
                {before} {done && you !== null && Math.abs(gap) > 2 ? <Fixed was={`${you}%`} now={percent(real)} /> : done ? percent(real) : "00%"} {after}
              </p>
              <p className="mt-2 max-w-[58ch] text-lede text-ink-2 sm:mt-3">
                {done && word ? `${word} ` : ""}
                {fill(D.why, { n, p: percent(D.p) })}
              </p>
            </>
          }
        />
        <p className="sr-only" role="status">
          {done ? `${before} ${percent(real)} ${after}${you === null ? "" : ` You drew ${you}%.`}` : ""}
        </p>
      </div>

      <div className="hm-field">
        <canvas
          ref={canvas}
          className={ph === "pen" || done ? undefined : "cursor-crosshair"}
          role="img"
          aria-label={done ? `A chart. After ${n} steps the chance is ${percent(real)}.${you === null ? "" : ` You drew ${you}%.`}` : `A dotted chart of ${n} steps. Draw from left to right.`}
          onPointerDown={(e) => {
            if (ph === "pen" || done) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pulling.current = true;
            pull(e);
          }}
          onPointerMove={(e) => pulling.current && pull(e)}
          onPointerUp={() => {
            if (!pulling.current) return;
            pulling.current = false;
            if (paper.current!.reach >= 0.9) finish();
            else setPh("part");
          }}
          onPointerCancel={() => {
            pulling.current = false;
            if (ph === "draw") setPh("part");
          }}
        />
        {ph === "idle" || ph === "part" ? (
          <p className="hm-hint">
            {ph === "idle" ? D.from : fill(D.keep, { n })}
            <svg viewBox="0 0 34 14" aria-hidden="true">
              <path d="M2 7.5C11 6 21 6.6 31 7M25.5 2 31.5 7 26 12.2" />
            </svg>
          </p>
        ) : null}
      </div>

      {/* the axis: one place per step, which the trip fills in */}
      <ol className="hm-steps" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden="true">
        {TRIP.map(([doing], i) => (
          <li key={doing}>
            {done && i < run.at ? <Tick /> : done && run.broke === i + 1 ? <Cross /> : <span data-five={(i + 1) % 5 === 0 || i === 0 || undefined}>{i + 1}</span>}
          </li>
        ))}
      </ol>

      <Swap
        on={done}
        className="wrap pb-5 pt-3 sm:pt-4"
        before={
          <div className="flex flex-wrap items-center justify-between gap-x-8">
            <p className="text-sm text-muted">{D.about}</p>
            <button type="button" className="hm-text" onClick={() => mark(null)} disabled={ph === "pen"}>
              {D.skip}
            </button>
          </div>
        }
        after={
          <div className="flex min-h-[92px] flex-wrap md:min-h-[114px] lg:min-h-[92px] items-start justify-between gap-x-10 gap-y-3">
            <div className="min-w-0 flex-[1_1_22rem]">
              {run.going ? (
                <p className="head text-h2 text-ink-2" aria-hidden="true">
                  {TRIP[run.at][0]}…
                </p>
              ) : null}
              <p className="head text-h2" role="status">
                {crowd !== null && crowd >= 0 ? (
                  fill(D.crowded, { won: crowd })
                ) : over ? (
                  run.broke ? (
                    <>
                      {said} <span className="text-pen">{D.over}</span>
                    </>
                  ) : (
                    fill(D.made, { n })
                  )
                ) : null}
              </p>
              <p className="mt-1.5 text-sm text-muted">
                {crowd !== null && crowd >= 0 ? D.crowdedWhy : crowd === null && score.sent && !run.going ? `${fill(D.tally, score)} ` : ""}
                {over && crowd === null ? (
                  <Link href={lesson.href} className="link text-ink-2">
                    {lesson.title}
                  </Link>
                ) : null}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5">
              <button type="button" className="btn btn-ink" onClick={send} disabled={!done || run.going || crowd === -1}>
                {D.again}
              </button>
              <button type="button" className="hm-text" onClick={hundred} disabled={!done || run.going || crowd === -1}>
                {D.crowd}
              </button>
              <button type="button" className="hm-text" onClick={redraw} disabled={!done}>
                {D.redraw}
              </button>
            </div>
          </div>
        }
      />
    </section>
  );
}
