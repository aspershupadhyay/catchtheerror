"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

// The ruler down the right edge: a tick every 10px, longer ticks where the lesson's sections start, a red marker that
// snaps from tick to tick as you read, and the section names beside them (on hover, where there's no room). Clicking a tick glides there.
const GAP = 10;

type Head = { tag: "h2" | "h3"; text: string; y: number; order: number };
export type RulerHandle = { build: () => void };

export const room = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
export const glide = (to: number) => scrollTo({ top: to, behavior: calm() ? "auto" : "smooth" });

const Ruler = forwardRef<RulerHandle, { article: () => HTMLElement | null; away: boolean; onJump: () => void }>(function Ruler(
  { article, away, onJump },
  ref,
) {
  const box = useRef<HTMLElement>(null);
  const now = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [heads, setHeads] = useState<Map<number, Head>>(new Map());
  const [at, setAt] = useState(0);
  const count = useRef(0);

  const track = useCallback(() => {
    const p = Math.min(1, Math.max(0, scrollY / room()));
    const i = Math.round(p * count.current);
    if (now.current) {
      now.current.style.transform = `translateY(${i * GAP}px)`;
      now.current.firstChild!.textContent = p.toFixed(2);
    }
    setAt(i);
  }, []);

  const build = useCallback(() => {
    const h = box.current?.clientHeight ?? 0;
    const a = article();
    if (!h || !a) return;
    const ticks = Math.floor(h / GAP);
    const max = room();
    const list = [...a.querySelectorAll<HTMLElement>("h2,h3")].map((e, order) => {
      const y = Math.min(max, e.getBoundingClientRect().top + scrollY - 72);
      return { tag: e.tagName.toLowerCase() as Head["tag"], text: e.textContent ?? "", y, order, i: Math.round((y / max) * ticks) };
    });
    // headings near the end share a scroll position: keep their names three ticks apart, which is two lines of them
    for (let k = list.length - 2; k >= 0; k--) list[k].i = Math.min(list[k].i, list[k + 1].i - 3);
    const map = new Map<number, Head>();
    for (const o of list) map.set(Math.max(0, o.i), o);
    count.current = ticks;
    setN(ticks);
    setHeads(map);
    track();
  }, [article, track]);

  useImperativeHandle(ref, () => ({ build }), [build]);

  useEffect(() => {
    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(document.documentElement);
    if (box.current) ro.observe(box.current);
    void document.fonts?.ready.then(build);
    addEventListener("scroll", track, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", track);
    };
  }, [build, track]);

  // the section you're in: the last one that starts above the marker
  const here = Math.max(-1, ...[...heads].filter(([i, h]) => h.tag === "h2" && i <= at).map(([i]) => i));
  return (
    <aside ref={box} className={`rd-ruler${away ? " away" : ""}`} aria-label="Position in lesson">
      {Array.from({ length: n + 1 }, (_, i) => {
        const s = heads.get(i);
        const past = i < at;
        const go = () => {
          onJump();
          glide(s ? s.y : (i / n) * room());
        };
        return s ? (
          <button key={i} type="button" className={`${s.tag}${i === here ? " now" : past ? " past" : ""}`} style={{ top: i * GAP }} onClick={go}>
            <span style={{ ["--wait" as string]: `${s.order * 50}ms` }}>{s.text}</span>
          </button>
        ) : (
          <button
            key={i}
            type="button"
            className={past ? "past" : undefined}
            style={{ top: i * GAP }}
            tabIndex={-1}
            aria-hidden="true"
            onClick={go}
          />
        );
      })}
      <div ref={now} className="rd-now">
        <b>0.00</b>
      </div>
    </aside>
  );
});

export default Ruler;
