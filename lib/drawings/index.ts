import { pad, type Mark, type Pad } from "@/lib/pad";
import { inner } from "@/lib/pictures/index";
import { TOKENS } from "./tokens";

// The pictures inside a lesson. Each is drawn twice, for a wide page and for a phone, at the size it's shown: words and lines
// are the same size everywhere, and things move to where there's room.

export type Drawings = Record<string, { alt: string; draw: (p: Pad, narrow: boolean) => void }>;
export const ROOM = { wide: 720, narrow: 360 } as const;

const ALL: Record<string, Drawings> = { tokens: TOKENS };

export const hasHero = (slug: string) => !!ALL[slug];

const bottom = (marks: Mark[]) => {
  let [t, b] = [Infinity, -Infinity];
  for (const m of marks) {
    const ys = "d" in m ? m.d.match(/-?\d+(\.\d+)?/g)!.map(Number).filter((_, i) => i % 2) : [m.at[1] - m.size * 0.95, m.at[1] + m.size * 0.35];
    t = Math.min(t, ...ys);
    b = Math.max(b, ...ys);
  }
  return [Math.floor(t - 4), Math.ceil(b - t + 8)];
};

export function drawing(name: string) {
  const [lesson, key] = name.split("/");
  const d = ALL[lesson]?.[key];
  if (!d) throw new Error(`<Drawing name="${name}">: no such drawing (lib/drawings/)`);
  const make = (narrow: boolean) => {
    const p = pad(name);
    d.draw(p, narrow);
    const [y, h] = bottom(p.marks);
    return { box: `0 ${y} ${narrow ? ROOM.narrow : ROOM.wide} ${h}`, inner: inner(p.marks), marks: p.marks };
  };
  return { alt: d.alt, wide: make(false), narrow: make(true) };
}
