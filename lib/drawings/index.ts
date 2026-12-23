import { pad, type Mark } from "@/lib/pad";
import { inner } from "@/lib/pictures/svg";
import { draw, type Drawing, type Item } from "./spec";
import widths from "./widths.json" with { type: "json" };

export type { Drawing, Drawings, Item } from "./spec";

/** how wide a drawing's sheet is, in pixels: on a page, on a phone, and on the card in a contents list */
export const ROOM = { wide: 720, narrow: 360, card: 400 } as const;

/** how wide a line of handwriting is */
export const wide = (text: string, size: number) => [...text].reduce((w, c) => w + ((widths as Record<string, number>)[c] ?? 0.8), 0) * size;
/** the room a mark takes: left, right, top, bottom */
export function room(m: Mark): [number, number, number, number] {
  if (!("d" in m)) {
    const w = wide(m.text, m.size);
    const l = m.at[0] - (m.anchor === "start" ? 0 : m.anchor === "end" ? w : w / 2);
    return [l, l + w, m.at[1] - m.size * 0.8, m.at[1] + m.size * 0.28];
  }
  const v = m.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let [l, r, t, b] = [Infinity, -Infinity, Infinity, -Infinity];
  v.forEach((n, i) => (i % 2 ? ((t = Math.min(t, n)), (b = Math.max(b, n))) : ((l = Math.min(l, n)), (r = Math.max(r, n)))));
  return [l, r, t, b];
}

/** one version of a drawing: its marks, and the top and height of what's drawn (the width is always the sheet's) */
export function sheet(items: readonly Item[], name: string, lit?: string) {
  const p = pad(name);
  draw(p, items, lit);
  const all = p.marks.map(room);
  const top = Math.floor(Math.min(...all.map((r) => r[2])) - 5);
  const height = Math.ceil(Math.max(...all.map((r) => r[3])) - top + 5);
  return { marks: p.marks, top, height };
}
/** the same as an SVG */
export function svg(items: readonly Item[], name: string, width: number, lit?: string) {
  const { marks, top, height } = sheet(items, name, lit);
  return { box: `0 ${top} ${width} ${height}`, inner: inner(marks) };
}
/** what a phone gets: its own version, or the wide one if that already fits */
export const forPhone = (d: Drawing) => d.narrow ?? d.wide;
