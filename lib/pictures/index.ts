import { pad, type Mark, type Pad } from "@/lib/pad";
import { BASICS } from "./basics";
import { FIRST } from "./first";
import { LANGUAGE } from "./language";
import { PRODUCTION } from "./production";
import { TENSORS_AND_IMAGES } from "./tensors-and-images";
import { TUNING_AND_AGENTS } from "./tuning-and-agents";
import { inner } from "./svg";
import { things, type Things } from "./things";

// The pictures of lessons that haven't got drawings of their own yet (content/drawings/): one each, drawn in code. The lesson page
// shows it under the title and opens it large, the contents lists show it on a card, and it's on the share image. Don't add to
// these. When a lesson is rebuilt, its "hero" and "card" drawings take over and its picture here goes.

export const PAPER = { w: 400, h: 220 } as const;
export type Draw = (p: Pad, t: Things) => void;

const DRAW: Record<string, Draw> = { ...FIRST, ...BASICS, ...TENSORS_AND_IMAGES, ...LANGUAGE, ...TUNING_AND_AGENTS, ...PRODUCTION };
export const PICTURES = Object.keys(DRAW);
/** more pictures, for looking at some before they're in the list above */
export const add = (more: Record<string, Draw>) => {
  PICTURES.push(...Object.keys(more).filter((k) => !DRAW[k]));
  Object.assign(DRAW, more);
};

const made = new Map<string, Mark[]>();
export function picture(slug: string): Mark[] | undefined {
  if (!DRAW[slug]) return;
  let m = made.get(slug);
  if (!m) {
    const p = pad(slug);
    DRAW[slug](p, things(p));
    made.set(slug, (m = p.marks));
  }
  return m;
}

/** the sheet, moved so that what's drawn on it is in the middle, with no empty band over or under */
export function frame(slug: string): { x: number; y: number; h: number } {
  const box = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
  const put = (x: number, y: number) => {
    box.l = Math.min(box.l, x);
    box.r = Math.max(box.r, x);
    box.t = Math.min(box.t, y);
    box.b = Math.max(box.b, y);
  };
  for (const m of picture(slug) ?? []) {
    if ("d" in m) {
      const v = m.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      for (let i = 1; i < v.length; i += 2) put(v[i - 1], v[i]);
    } else {
      const wide = m.text.length * m.size * 0.52; // near enough for this handwriting
      const from = m.at[0] - (m.anchor === "start" ? 0 : m.anchor === "end" ? wide : wide / 2);
      put(from, m.at[1] - m.size * 0.95);
      put(from + wide, m.at[1] + m.size * 0.35);
    }
  }
  if (box.l > box.r) return { x: 0, y: 0, h: PAPER.h };
  return { x: Math.round((box.l + box.r - PAPER.w) / 2), y: Math.floor(box.t - 6), h: Math.ceil(box.b - box.t + 12) };
}
/** its viewBox */
export const view = (slug: string) => {
  const { x, y, h } = frame(slug);
  return `${x} ${y} ${PAPER.w} ${h}`;
};

export const pictureInner = (slug: string) => inner(picture(slug) ?? []);
