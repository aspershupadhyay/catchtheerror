"use client";

import { useState } from "react";
import { Bones } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import Link from "@/components/SmartLink";
import { SlipLine } from "@/components/dig/SlipLine";
import copy from "@/content/dig.json";
import type { Rock } from "@/lib/dig/strata";
import { fill } from "@/lib/dig/words";

// The whole course on one screen of the home page: every layer on the way down is a line, and the one you press opens.

export type CoreLayer = { id: string; title: string; blurb: string; says?: string; dino?: string; rock: Rock; lessons: (string | undefined)[]; href: string; play: boolean };

export default function Core({ layers }: { layers: CoreLayer[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ol className="core">
      {layers.map((l, i) => {
        const on = i === open;
        return (
          <li key={l.id} className={on ? "on" : undefined} style={rockVars(l.rock)}>
            <Edge i={i} />
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`core-${l.id}`} onClick={() => setOpen(on ? -1 : i)}>
                {l.title}
              </button>
            </h3>
            <div className="fold" id={`core-${l.id}`} inert={!on}>
              <div>
                <div className="open">
                  <div>
                    {l.says ? <SlipLine says={l.says} /> : null}
                    <p className="why">{l.blurb}</p>
                    <Link className="go" href={l.href}>
                      {l.play ? copy.home.play : fill(copy.home.see, { n: l.lessons.length })}
                    </Link>
                  </div>
                  <Bones rock={l.rock} dino={l.dino} lessons={l.lessons} />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
