"use client";

import { useEffect, useRef } from "react";
import { DUR, identFrame } from "@/lib/ident";

const K = 6.2;
const W = Math.round(150 * K);
const H = Math.round(96 * K);

// The logo, performed: plays once when the fonts are ready. Reduced motion shows the last frame. Click to replay.
export default function Ident() {
  const ref = useRef<SVGSVGElement>(null);
  const raf = useRef(0);

  const play = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.innerHTML = identFrame(DUR + 1, W, H, K);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      el.innerHTML = identFrame(t, W, H, K);
      if (t < DUR + 0.2) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    let alive = true;
    const go = () => alive && play();
    Promise.all([document.fonts.load('400 100px "Jost"'), document.fonts.load('40px "Courier Prime"')])
      .then(go, go);
    return () => {
      alive = false;
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <button type="button" className="ident" onClick={play} aria-label="Catch the Error logo. Click to replay the animation.">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" />
    </button>
  );
}
