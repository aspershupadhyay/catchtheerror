"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/SmartLink";
import { calm } from "./paper";
import { fill, HOME, Swap } from "./words";

// Two test papers of 100 answers. Hire one, and the two sheets slide together: it was the same AI all along, tested
// twice. Test it again as often as you like and the winner keeps changing.

const H = HOME.hire;
const ALL = Array.from({ length: 100 }, (_, k) => k);
const scatter = (seed: number) => {
  const at = (a: number) => {
    const x = Math.sin(a * 127.1 + seed * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return [...ALL].sort((a, b) => at(a) - at(b));
};
const sheet = (right: Iterable<number>) => new Set(right);
const FIRST = H.scores.map((s, i) => sheet(scatter(i ? 8 : 3).slice(0, s)));
const sit = () => sheet(ALL.filter(() => Math.random() < H.skill));
const dot = (k: number) => `M${5 + (k % 10) * 10} ${5 + Math.floor(k / 10) * 10}h.01`;

export default function Hire({ lesson, onDone }: { lesson: { href: string; title: string }; onDone: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [sheets, setSheets] = useState(FIRST);
  const [wins, setWins] = useState([H.scores[0] > H.scores[1] ? 1 : 0, H.scores[1] > H.scores[0] ? 1 : 0]);
  const spin = useRef(0);
  useEffect(() => () => clearInterval(spin.current), []);

  const test = () => {
    clearInterval(spin.current);
    const end = () => {
      const s = [sit(), sit()];
      setSheets(s);
      setWins(([a, b]) => [a + (s[0].size > s[1].size ? 1 : 0), b + (s[1].size > s[0].size ? 1 : 0)]);
    };
    if (calm()) return end();
    let k = 0;
    spin.current = window.setInterval(() => {
      if (++k < 8) return setSheets([sit(), sit()]);
      clearInterval(spin.current);
      end();
    }, 55);
  };
  const out = picked !== null;
  // under the words on wide screens, under the two sheets on narrow ones, so it's always next to what it changes
  const score = out ? (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <button type="button" className="btn btn-ink" onClick={test}>
        {H.again}
      </button>
      <p className="text-ink-2">{fill(H.tally, { a: wins[0], b: wins[1] })}</p>
    </div>
  ) : null;

  return (
    <div className="grid gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
      <div>
        <Swap on={out} before={<h2 className="head text-display">{H.title}</h2>} after={<p className="head text-display" role="status">{out ? H.truth : " "}</p>} />
        <Swap
          on={out}
          className="mt-3 max-w-[46ch] text-lede text-ink-2"
          before={<p>{H.lead}</p>}
          after={
            <p>
              {fill(H.why, { skill: H.skill * 100 })}{" "}
              <Link href={lesson.href} className="link text-ink">
                {lesson.title}
              </Link>
            </p>
          }
        />
        <div className="mt-6 hidden min-h-24 lg:block">{score}</div>
      </div>
      <div className="hm-duo" data-same={out || undefined}>
        {sheets.map((s, i) => (
          <button
            key={i}
            type="button"
            className="group"
            disabled={out}
            onClick={() => {
              setPicked(i);
              onDone();
            }}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d={ALL.filter((k) => !s.has(k)).map(dot).join("")} className="stroke-faint" strokeWidth={2.4} />
              <path d={ALL.filter((k) => s.has(k)).map(dot).join("")} className="stroke-ink" strokeWidth={7.4} />
            </svg>
            <span className="mt-4 flex items-baseline justify-between gap-3">
              <span className="head text-display group-enabled:group-hover:text-pen">{out ? H.after[i] : H.names[i]}</span>
              <span className="text-h2 tabular-nums text-ink-2">{s.size}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="min-h-11 lg:hidden">{score}</div>
    </div>
  );
}
