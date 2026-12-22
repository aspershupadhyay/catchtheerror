"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { num } from "@/lib/mdx/kit";
import { slide, type Grid } from "@/lib/mdx/maths";
import { Again, Choose, Dial, Tool, useBeats, useSeen } from "../parts";

export type Kernel = { name: string; grid: Grid };

/**
 * A small grid of weights slid over a picture. `image` is a row of digits for each row of pixels, 0 (paper) to 9 (ink).
 * The window moves; what it adds up to becomes one pixel of the answer.
 */
export function Convolve({ label, image, kernels, caption }: { label: string; image: string[]; kernels: Kernel[]; caption?: ReactNode }) {
  const px = useMemo(() => image.map((r) => [...r].map((c) => Number(c) / 9)), [image]);
  const [which, setWhich] = useState(0);
  const kernel = kernels[which].grid;
  const out = useMemo(() => slide(px, kernel), [px, kernel]);
  const [k, wide] = [kernel.length, out[0].length];
  const all = out.length * wide;
  // before it's played, the whole answer is there and the window is where it found the most
  const best = useMemo(() => out.flat().reduce((b, v, i, o) => (v > o[b] ? i : b), 0), [out]);
  const [at, setAt] = useState(-1);
  const [scan, setScan] = useState(false);
  const beats = useBeats();
  const play = () => {
    let i = 0;
    setScan(true);
    setAt(0);
    beats.start(Math.max(16, 3400 / all), () => {
      setAt(++i);
      if (i < all - 1) return true;
      setScan(false);
      setAt(-1);
      return false;
    });
  };
  const ref = useSeen<HTMLElement>(play);
  const now = at < 0 ? best : Math.min(at, all - 1);
  const [r, c] = [Math.floor(now / wide), now % wide];
  const most = Math.max(...out.flat().map(Math.abs), 1e-9);
  const t = copy.kit.convolve;
  const box = (n: number) => ({ "--n": n }) as CSSProperties;
  return (
    <Tool ref={ref} label={label} aside={<Again onClick={play} />} caption={caption} className="convolve">
      {kernels.length > 1 ? <Choose label={t.pick} options={kernels.map((x) => x.name)} at={which} onPick={setWhich} /> : null}
      <div className="conv" aria-hidden="true">
        <div className="conv-side">
          <p>{t.image}</p>
          <div className="pix" style={box(px[0].length)}>
            {px.flat().map((v, i) => (
              <i key={i} style={{ "--v": v.toFixed(2) } as CSSProperties} />
            ))}
            <span className="window" style={{ left: `${(c / px[0].length) * 100}%`, top: `${(r / px.length) * 100}%`, width: `${(k / px[0].length) * 100}%`, height: `${(k / px.length) * 100}%` }} />
          </div>
        </div>
        <div className="conv-side small">
          <p>{t.kernel}</p>
          <div className="cells heat" style={box(k)}>
            <div className="cells-box">
              {kernel.flat().map((v, i) => (
                <b key={i} data-under={v < 0 ? "" : undefined} style={{ "--v": (Math.abs(v) / Math.max(...kernel.flat().map(Math.abs))).toFixed(2) } as CSSProperties}>
                  {num(v, Number.isInteger(v) ? 0 : 1)}
                </b>
              ))}
            </div>
          </div>
        </div>
        <div className="conv-side">
          <p>{t.answer}</p>
          <div className="pix" style={box(wide)}>
            {out.flat().map((v, i) => (
              <i key={i} data-wait={(scan && i > now) || undefined} data-lit={i === now || undefined} style={{ "--v": (Math.max(0, v) / most).toFixed(2) } as CSSProperties} />
            ))}
          </div>
        </div>
      </div>
      <p className="tool-says" aria-live="off">
        {fill(t.says, { row: r + 1, col: c + 1 })} <b>{num(out[r][c], 2)}</b>
      </p>
      <Dial
        label={t.move}
        value={now}
        min={0}
        max={all - 1}
        say={fill(t.spot, { k: now + 1, all })}
        onChange={(v) => {
          beats.stop();
          setScan(false);
          setAt(v);
        }}
      />
    </Tool>
  );
}
