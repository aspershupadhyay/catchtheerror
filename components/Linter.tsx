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

  return (
    <section
      className="linter"
      aria-label="The latest claims, linted"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="linter-bar">
        <span className="linter-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="linter-file mono">claims.lint</span>
        <span className="linter-count mono" aria-hidden="true">
          {String(i + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
        </span>
      </div>

      <div className="linter-body" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
        <p className="linter-gutter mono" aria-hidden="true">
          <span>1</span>
          <span>2</span>
          <span>3</span>
        </p>
        <div className="linter-code">
          <p className="linter-comment mono" aria-hidden="true">
            {"// the claim, at its best"}
          </p>
          <p className="linter-claim">
            <span className="sr-only">{item.claim}</span>
            <span aria-hidden="true" className={done ? "is-flagged" : undefined}>
              {item.claim.slice(0, typed)}
            </span>
            {!done ? <span className="caret" aria-hidden="true" /> : null}
          </p>

          <div className={`diag${phase === "explained" ? " is-in" : ""}`}>
            <p className="diag-head mono">
              <span className="diag-sev">
                <Icon name="cross" size={14} /> catch
              </span>
              <span className="diag-rule">found in the fine print</span>
            </p>
            <p className="diag-msg">{item.catch}</p>
            <p className="diag-foot mono">
              <span>
                {item.sources} {item.sources === 1 ? "source" : "sources"} · {item.date}
              </span>
              <Link href={`/watch/${item.slug}`} className="diag-link" tabIndex={phase === "explained" ? 0 : -1}>
                see the receipts <Icon name="arrow" size={14} />
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="linter-controls">
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous claim">
          <Icon name="prev" size={18} />
        </button>
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={userPaused}
          aria-label={userPaused ? "Resume" : "Pause"}
          hidden={still}
        >
          <Icon name={userPaused ? "play" : "pause"} size={16} />
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next claim">
          <Icon name="next" size={18} />
        </button>
        <span className="linter-progress" aria-hidden="true">
          {items.map((it, k) => (
            <i key={it.slug} className={k === i ? "is-on" : undefined} />
          ))}
        </span>
      </div>
    </section>
  );
}
