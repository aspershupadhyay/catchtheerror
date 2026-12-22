"use client";

import { useMemo, useState, type ReactNode } from "react";
import { domain } from "@/lib/mdx/kit";
import { Dial, Plot, Tool } from "../parts";

export type Setting = { at: string; data: [number, number][]; says?: string };

/** One thing to turn, and the line it changes: each stop was worked out beforehand, so it's a real result, not a sketch. */
export function Knob({ label, knob, stops, start = 0, base, dots, x, y, from, to, source, caption }: { label: string; knob: string; stops: Setting[]; start?: number; /** a line that stays put underneath, such as the raw numbers */ base?: { name: string; data: [number, number][] }; /** a cloud of points underneath */ dots?: [number, number][]; x?: string; y?: string; from?: number; to?: number; source?: string; caption?: ReactNode }) {
  if (stops.length < 2) throw new Error("<Knob>: at least two stops");
  const [i, setI] = useState(start);
  const box = useMemo(() => {
    const all = [...stops.flatMap((s) => s.data), ...(base?.data ?? []), ...(dots ?? [])];
    const xs = all.map((p) => p[0]);
    return { x: [Math.min(...xs), Math.max(...xs)] as [number, number], y: domain(all.map((p) => p[1]).filter(Number.isFinite), from, to) };
  }, [stops, base, dots, from, to]);
  const s = stops[i];
  return (
    <Tool label={label} className="knob" caption={caption || source ? <>{caption}{source ? <span className="src">Source: {source}</span> : null}</> : null}>
      <Plot box={box} dots={dots} x={x} y={y} lines={[...(base ? [{ points: base.data, as: "other" as const }] : []), { points: s.data }]} />
      <div className="dials">
        <Dial label={knob} value={i} min={0} max={stops.length - 1} say={s.at} onChange={setI} />
      </div>
      {s.says ? (
        <p className="tool-says" aria-live="polite">
          {s.says}
        </p>
      ) : null}
    </Tool>
  );
}
