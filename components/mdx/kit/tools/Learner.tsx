"use client";

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { blank, land, tryOnce, type Values } from "@/lib/mdx/maths";
import { calm, Dial, Tool, useBeats } from "../parts";

const WAYS = ["up", "right", "down", "left"];

/**
 * A small dinosaur that learns the way to its dinner from being paid when it gets there. Q-learning, for real, in the
 * reader's browser: every arrow is what it has worked out so far.
 */
export function Learner({ label, map, explore = 20, caption }: { label: string; map: string[]; explore?: number; caption?: ReactNode }) {
  const at = useMemo(() => land(map), [map]);
  const t = copy.kit.learner;
  const q = useRef<Values>(blank(at));
  const [ends, setEnds] = useState<boolean[]>([]);
  const [odd, setOdd] = useState(explore);
  const [here, setHere] = useState(at.start);
  const [busy, setBusy] = useState(false);
  const beats = useBeats();
  const once = () => tryOnce(at, q.current, odd / 100, Math.random);
  const one = () => {
    const { path, won } = once();
    if (calm()) {
      setHere(path[path.length - 1]);
      return setEnds((e) => [...e, won]);
    }
    let i = 0;
    setBusy(true);
    setHere(path[0]);
    beats.start(Math.max(70, 2400 / path.length), () => {
      if (++i < path.length) {
        setHere(path[i]);
        return true;
      }
      setBusy(false);
      setEnds((e) => [...e, won]);
      return false;
    });
  };
  const many = () => {
    const all = Array.from({ length: 50 }, once);
    setHere(at.start);
    setEnds((e) => [...e, ...all.map((x) => x.won)]);
  };
  const over = () => {
    beats.stop();
    setBusy(false);
    q.current = blank(at);
    setHere(at.start);
    setEnds([]);
  };
  const last = ends.slice(-50);
  return (
    <Tool
      label={label}
      caption={caption}
      className="learner"
      aside={
        <button type="button" className="again" onClick={over}>
          {t.over}
        </button>
      }
    >
      <div className="yard" style={{ "--n": at.map[0].length, "--m": at.map.length } as CSSProperties} aria-hidden="true">
        {at.map.map((r, i) =>
          r.map((c, j) => {
            const v = q.current[i][j];
            const best = Math.max(...v);
            const sure = v.some((x) => x !== 0);
            const way = v.indexOf(best);
            return (
              <span key={`${i}-${j}`} data-is={c} style={{ "--v": Math.max(0, Math.min(1, best)).toFixed(2) } as CSSProperties}>
                {c === "." && sure ? <i className={WAYS[way]} /> : null}
                {c === "o" ? (
                  <svg viewBox="0 0 24 24">
                    <path className="leaf" d="M4 20C3 9 9 3 21 3c0 12-6 18-15 16M4 21 14 10" />
                  </svg>
                ) : null}
              </span>
            );
          }),
        )}
        <b style={{ "--r": here[0], "--c": here[1] } as CSSProperties}>
          <svg viewBox="0 0 40 32">
            <path d="M3 21c5 0 6-5 11-7 5-2 9-1 11-5 1-4 3-7 7-7 4 0 6 2 6 5s-3 3-5 4c-1 5-2 9-6 12v7h-4v-5h-5v5h-4v-6c-4 0-8 0-11-3Z" />
            <circle cx="32.5" cy="6" r="1.4" />
          </svg>
        </b>
      </div>
      <p className="tool-says" aria-live="polite">
        {ends.length === 0 ? t.start : fill(ends.length === 1 ? (last[0] ? t.first : t.firstbad) : t.said, { n: ends.length, won: last.filter(Boolean).length, of: last.length })}
      </p>
      <div className="dials with-go">
        <Dial label={t.explore} value={odd} min={0} max={100} say={`${odd}%`} onChange={setOdd} />
        <div className="flex gap-2">
          <button type="button" className="btn btn-ink" onClick={one} disabled={busy}>
            {t.one}
          </button>
          <button type="button" className="btn btn-line" onClick={many} disabled={busy}>
            {t.many}
          </button>
        </div>
      </div>
    </Tool>
  );
}
