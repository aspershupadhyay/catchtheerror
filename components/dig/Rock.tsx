import type { CSSProperties, ReactNode } from "react";
import { Talker } from "@/components/dig/Pictures";
import { SlipLine } from "@/components/dig/SlipLine";
import copy from "@/content/dig.json";
import { CORE, INK, type Rock } from "@/lib/dig/strata";

// The pieces every page of rock is made of: a layer's colours, the wavy edge it starts with, and the bottom of the hole.

export const rockVars = ({ bg, fg }: Rock) => ({ "--bg": bg, "--fg": fg }) as CSSProperties;

const EDGES = [
  "M0 40V22C180 2 330 34 560 20S980 0 1200 24 1380 26 1440 14V40Z",
  "M0 40V14C220 34 420 4 640 18S1040 36 1220 14 1390 8 1440 22V40Z",
  "M0 40V26C140 38 300 6 520 12S860 36 1060 22 1320 4 1440 18V40Z",
];
/** the top of a layer: three shapes, taken in turn */
export function Edge({ i = 1 }: { i?: number }) {
  return (
    <svg className="edge" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
      <path d={EDGES[i % EDGES.length]} />
    </svg>
  );
}

/** where the course ends: you, fixed, and talking */
export function Bottom({ children }: { children: ReactNode }) {
  return (
    <section className="bottom" style={rockVars({ bg: CORE, fg: INK })}>
      <Edge />
      <Talker />
      <h2 className="band-h">{copy.bottom.title}</h2>
      <SlipLine says={copy.bottom.says} />
      {children}
    </section>
  );
}
