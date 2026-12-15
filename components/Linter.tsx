"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

export type LintItem = { slug: string; claim: string; catch: string; sources: number; date: string };

type Phase = "typing" | "flagged" | "explained";

// The hero: the latest claims from the channel, typed into an editor and linted. The squiggle lands, then the
// diagnostic explains it: the catch, in one sentence, with a link to the receipts. Reduced motion shows each claim
// fully linted at once and never advances by itself.
export default function Linter({ items }: { items: LintItem[] }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [still, setStill] = useState(false);
  const timer = useRef<number>(0);
  const item = items[i];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const go = useCallback(
    (to: number) => {
      window.clearTimeout(timer.current);
      setI((to + items.length) % items.length);
      setTyped(0);
      setPhase("typing");
    },
    [items.length],
  );

  // the sequence: type, flag, explain, hold, next
  useEffect(() => {
    if (!item) return;
    const full = item.claim.length;
    if (still) {
      setTyped(full);
      setPhase("explained");
      return;
    }
    if (phase === "typing") {
      if (typed < full) {
        const ch = item.claim[typed];
        const delay = /[.,:?!]/.test(ch) ? 140 : 26 + Math.random() * 30;
        timer.current = window.setTimeout(() => setTyped((t) => t + 1), delay);
      } else timer.current = window.setTimeout(() => setPhase("flagged"), 380);
    } else if (phase === "flagged") {
      timer.current = window.setTimeout(() => setPhase("explained"), 650);
    } else if (!paused && !userPaused) {
      timer.current = window.setTimeout(() => go(i + 1), 6200);
    }
    return () => window.clearTimeout(timer.current);
  }, [item, typed, phase, paused, userPaused, still, go, i]);

  if (!item) return null;
  const done = phase !== "typing";

  const ctl = "grid size-9 place-items-center rounded-full text-ink-2 ring-1 ring-line transition-colors hover:bg-sheet-2 hover:text-ink";
  return (
    <section
      className="overflow-hidden rounded-xl bg-sheet text-left shadow-lift ring-1 ring-line"
      aria-label="The latest claims, linted"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="flex h-11 items-center gap-3 border-b border-line bg-sheet-2/60 px-4">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-line-2" />
          <i className="size-2.5 rounded-full bg-line-2" />
          <i className="size-2.5 rounded-full bg-line-2" />
        </span>
        <span className="rounded-t-[6px] bg-sheet px-3 py-1 font-mono text-xs text-ink-2 ring-1 ring-line">claims.lint</span>
        <span className="ml-auto font-mono text-2xs text-muted" aria-hidden="true">
          {String(i + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
        </span>
      </div>

      <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] sm:grid-cols-[3rem_minmax(0,1fr)]" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
        <p className="flex flex-col items-end gap-[1.15rem] border-r border-line pr-3 pt-6 font-mono text-xs leading-none text-faint select-none" aria-hidden="true">
          <span>1</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5</span>
        </p>
        <div className="min-h-[300px] px-5 pb-6 pt-5 sm:min-h-[280px] sm:px-7">
          <p className="font-mono text-xs text-muted" aria-hidden="true">
            {"// the claim, at its best"}
          </p>
          <p className="mt-3 text-[clamp(22px,18px+1.2vw,32px)] font-[540] leading-[1.18] tracking-tight text-ink">
            <span className="sr-only">{item.claim}</span>
            <span aria-hidden="true" className={done ? "squiggle decoration-2" : undefined}>
              {item.claim.slice(0, typed)}
            </span>
            {!done ? <span className="ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.12em] animate-blink bg-red" aria-hidden="true" /> : null}
          </p>

          <div
            className={`mt-6 rounded-md border-l-2 border-red bg-red-wash/70 px-4 py-3.5 transition-[opacity,translate] duration-500 ease-out ${
              phase === "explained" ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-2xs">
              <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-label text-pen">
                <Icon name="cross" size={12} /> catch
              </span>
              <span className="text-muted">found in the fine print</span>
            </p>
            <p className="mt-2 font-serif text-[17.5px] leading-normal text-ink">{item.catch}</p>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-2xs text-muted">
              <span>
                {item.sources} {item.sources === 1 ? "source" : "sources"} · {item.date}
              </span>
              <Link
                href={`/watch/${item.slug}`}
                tabIndex={phase === "explained" ? 0 : -1}
                className="inline-flex items-center gap-1 font-sans text-[13px] font-semibold text-ink no-underline hover:underline"
              >
                see the receipts <Icon name="arrow" size={13} />
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-line px-4 py-3">
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous claim" className={ctl}>
          <Icon name="prev" size={16} />
        </button>
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={userPaused}
          aria-label={userPaused ? "Resume" : "Pause"}
          hidden={still}
          className={ctl}
        >
          <Icon name={userPaused ? "play" : "pause"} size={14} />
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next claim" className={ctl}>
          <Icon name="next" size={16} />
        </button>
        <span className="ml-auto flex gap-1" aria-hidden="true">
          {items.map((it, k) => (
            <i key={it.slug} className={`h-1 rounded-full transition-all duration-300 ${k === i ? "w-6 bg-ink" : "w-2 bg-line-2"}`} />
          ))}
        </span>
      </div>
    </section>
  );
}
