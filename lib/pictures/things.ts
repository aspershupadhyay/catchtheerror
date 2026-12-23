import { corners, type Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";

// Real things, drawn the same way in every picture: a person in one lesson is the person in the next. `x, y` is where a thing
// stands (the middle of its feet or wheels) or, for flat things, its top left corner.

const arc = (cx: number, cy: number, r: number, from: number, to: number, ry = r, k = 14): Pt[] =>
  Array.from({ length: k + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / k;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry];
  });

export const things = (p: Pad) => ({
  /** somebody standing, `h` tall; `arm` is where their right hand points */
  person: (x: number, y: number, h = 60, pen: Pen = "ink", arm?: Pt) => {
    const r = h * 0.15;
    p.oval(x, y - h + r, r, undefined, pen);
    p.line([x, y - h + 2 * r], [x, y - h * 0.38], pen, 1.9);
    p.line([x, y - h * 0.38], [x - h * 0.16, y], pen, 1.9);
    p.line([x, y - h * 0.38], [x + h * 0.16, y], pen, 1.9);
    p.line([x, y - h * 0.62], [x - h * 0.2, y - h * 0.42], pen, 1.9);
    p.line([x, y - h * 0.62], arm ?? [x + h * 0.2, y - h * 0.42], pen, 1.9);
  },
  /** a car from the side, `w` long, driving right */
  car: (x: number, y: number, w = 64, fill?: Pen, pen: Pen = "ink") => {
    const s = w / 64;
    const at = (a: number, b: number): Pt => [x + a * s, y + b * s];
    const body: Pt[] = [at(-32, -8), at(-31, -18), at(-19, -20), at(-11, -32), at(9, -32), at(19, -20), at(31, -17), at(32, -8)];
    if (fill) p.fill(body, fill, 5.5);
    p.path([...body, at(-32, -8)], pen, 1.8);
    p.line(at(-1, -31), at(-1, -20), pen, 1.4);
    p.line(at(-18, -20), at(18, -20), pen, 1.3);
    for (const a of [-18, 18]) {
      p.fill(arc(x + a * s, y - 6 * s, 6 * s, 0, Math.PI * 2), "ink", 2.4, 1.4);
      p.oval(x + a * s, y - 6 * s, 6.5 * s, undefined, pen);
    }
  },
  /** a phone standing up */
  phone: (x: number, y: number, w = 74, h = 132) => {
    p.box(x, y, w, h);
    p.line([x + w * 0.38, y + 8], [x + w * 0.62, y + 8], "soft", 2);
    p.line([x + w * 0.36, y + h - 7], [x + w * 0.64, y + h - 7], "ink", 1.6);
  },
  /** a speech bubble with its tail on the left or the right */
  bubble: (x: number, y: number, w: number, h: number, side: "left" | "right" = "left", fill?: Pen) => {
    const t = side === "left" ? x + 12 : x + w - 12;
    const pts: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [t + 8, y + h], [side === "left" ? t - 8 : t + 8, y + h + 10], [t - 4, y + h], [x, y + h]];
    if (fill) p.fill(pts, fill, 7);
    p.path([...pts, [x, y]], "ink", 1.6);
  },
  /** a sheet of paper with lines of writing; `marks` picks out some of the lines */
  page: (x: number, y: number, w = 70, h = 90, lines = 5, marks: number[] = [], pen: Pen = "blue") => {
    const f = Math.min(12, w * 0.2);
    p.path([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h], [x, y]], "ink", 1.7);
    p.path([[x + w - f, y], [x + w - f, y + f], [x + w, y + f]], "ink", 1.4);
    const gap = (h - 18) / lines;
    for (let i = 0; i < lines; i++) {
      const ly = y + 16 + gap * i;
      const lit = marks.includes(i);
      if (lit) p.fill(corners(x + 7, ly - gap * 0.42, w - 14, gap * 0.8), pen, 4.5);
      p.line([x + 9, ly], [x + w - (i % 3 === 2 ? w * 0.4 : i % 3 ? 16 : 10), ly], lit ? "ink" : "soft", 1.5);
    }
  },
  /** a photo: hills and a sun, or your own subject drawn over it with subject = false */
  photo: (x: number, y: number, w = 96, h = 68, subject = true) => {
    p.box(x, y, w, h);
    if (!subject) return;
    p.path([[x + 2, y + h * 0.78], [x + w * 0.3, y + h * 0.34], [x + w * 0.48, y + h * 0.66], [x + w * 0.66, y + h * 0.46], [x + w - 2, y + h * 0.82]], "ink", 1.7);
    p.oval(x + w * 0.76, y + h * 0.26, Math.min(w, h) * 0.11, "orange");
  },
  /** a clock face showing hours and minutes */
  clock: (x: number, y: number, r = 26, hour = 10, minute = 10, pen: Pen = "ink") => {
    p.oval(x, y, r, undefined, pen);
    const hand = (turn: number, len: number): Pt => [x + Math.sin(turn * Math.PI * 2) * len, y - Math.cos(turn * Math.PI * 2) * len];
    p.line([x, y], hand((hour % 12) / 12 + minute / 720, r * 0.5), pen, 2.2);
    p.line([x, y], hand(minute / 60, r * 0.76), pen, 1.8);
    for (const t of [0, 0.25, 0.5, 0.75]) p.line(hand(t, r * 0.86), hand(t, r * 0.97), pen, 1.4);
  },
  /** a dial like a speedometer: `at` from 0 (left) to 1 (right) */
  gauge: (x: number, y: number, r = 40, at = 0.6, pen: Pen = "red") => {
    p.curve(arc(x, y, r, Math.PI, Math.PI * 2, r, 18), "ink", 2);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (Math.PI * i) / 6;
      p.line([x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84], [x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97], "ink", 1.4);
    }
    const a = Math.PI + Math.PI * at;
    p.line([x, y], [x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74], pen, 2.6);
    p.oval(x, y, 3.5, "ink", "ink", 3.5, 2);
  },
  /** a computer in a rack; `on` lights its lamp */
  server: (x: number, y: number, w = 66, h = 30, on: Pen = "green") => {
    p.box(x, y, w, h);
    p.line([x + 9, y + h * 0.36], [x + w * 0.55, y + h * 0.36], "soft", 1.6);
    p.line([x + 9, y + h * 0.66], [x + w * 0.45, y + h * 0.66], "soft", 1.6);
    p.oval(x + w - 12, y + h / 2, 4, on, on, 4, 2.4);
  },
  laptop: (x: number, y: number, w = 92) => {
    const h = w * 0.6;
    p.box(x - w / 2 + 8, y - h - 6, w - 16, h);
    p.path([[x - w / 2 + 8, y - 6], [x - w / 2 - 4, y + 3], [x + w / 2 + 4, y + 3], [x + w / 2 - 8, y - 6]], "ink", 1.7);
  },
  cup: (x: number, y: number, w = 30, fill?: Pen) => {
    const h = w * 0.86;
    const pts: Pt[] = [[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.36, y], [x - w * 0.36, y]];
    if (fill) p.fill(pts, fill, 5);
    p.path([...pts, [x - w / 2, y - h]], "ink", 1.7);
    p.curve(arc(x + w * 0.47, y - h * 0.56, w * 0.2, -Math.PI / 2, Math.PI / 2, w * 0.23, 8), "ink", 1.6);
    p.curve([[x - 4, y - h - 4], [x - 7, y - h - 10], [x - 2, y - h - 15]], "soft", 1.5);
    p.curve([[x + 6, y - h - 4], [x + 3, y - h - 10], [x + 8, y - h - 15]], "soft", 1.5);
  },
  house: (x: number, y: number, w = 56, fill?: Pen) => {
    const h = w * 0.62;
    if (fill) p.fill([[x - w * 0.6, y - h], [x, y - h - w * 0.42], [x + w * 0.6, y - h]], fill, 5.5);
    p.box(x - w / 2, y - h, w, h);
    p.path([[x - w * 0.6, y - h], [x, y - h - w * 0.42], [x + w * 0.6, y - h]], "ink", 1.8);
    p.box(x - w * 0.1, y - h * 0.56, w * 0.22, h * 0.56);
  },
  tree: (x: number, y: number, h = 56, fill?: Pen) => {
    p.line([x, y], [x, y - h * 0.4], "ink", 2.2);
    p.oval(x, y - h * 0.66, h * 0.3, fill, "ink", h * 0.35, 6);
  },
  cloud: (x: number, y: number, w = 60, fill?: Pen) => {
    const s = w / 60;
    const pts = [...arc(x - 16 * s, y - 8 * s, 10 * s, Math.PI * 0.6, Math.PI * 1.45, 9 * s, 6), ...arc(x - 2 * s, y - 16 * s, 13 * s, Math.PI * 1.1, Math.PI * 1.85, 12 * s, 7), ...arc(x + 16 * s, y - 9 * s, 11 * s, Math.PI * 1.45, Math.PI * 2.4, 10 * s, 7)];
    if (fill) p.fill(pts, fill, 6);
    p.curve([...pts, pts[0]], "ink", 1.7);
  },
  sun: (x: number, y: number, r = 13) => {
    p.oval(x, y, r, "orange");
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      p.line([x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4], [x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85], "orange", 1.8);
    }
  },
  /** a padlock; open = the bar is up */
  lock: (x: number, y: number, w = 24, open = false, fill?: Pen) => {
    p.curve(arc(x + (open ? w * 0.5 : 0), y - w * 0.62, w * 0.3, Math.PI, Math.PI * 2, w * 0.44, 9), "ink", 2);
    p.box(x - w / 2, y - w * 0.62, w, w * 0.7, fill, undefined, 4.5);
  },
  coin: (x: number, y: number, r = 10, fill: Pen = "orange") => {
    p.oval(x, y, r, fill, "ink", r, 4);
  },
  /** a small robot, for a program that acts */
  robot: (x: number, y: number, h = 58, fill?: Pen) => {
    const s = h / 58;
    p.box(x - 14 * s, y - 50 * s, 28 * s, 20 * s);
    p.oval(x - 6 * s, y - 40 * s, 2.6 * s, "ink", "ink", 2.6 * s, 2);
    p.oval(x + 6 * s, y - 40 * s, 2.6 * s, "ink", "ink", 2.6 * s, 2);
    p.line([x, y - 50 * s], [x, y - 57 * s], "ink", 1.7);
    p.box(x - 18 * s, y - 28 * s, 36 * s, 22 * s, fill, undefined, 5);
    p.line([x - 9 * s, y - 6 * s], [x - 9 * s, y], "ink", 2.2);
    p.line([x + 9 * s, y - 6 * s], [x + 9 * s, y], "ink", 2.2);
  },
  tick: (x: number, y: number, s = 14, pen: Pen = "green") => p.path([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.42], [x + s * 0.6, y - s * 0.5]], pen, 2.8),
  cross: (x: number, y: number, s = 12, pen: Pen = "red") => {
    p.line([x - s / 2, y - s / 2], [x + s / 2, y + s / 2], pen, 2.8);
    p.line([x + s / 2, y - s / 2], [x - s / 2, y + s / 2], pen, 2.8);
  },
  /** a table of squares; `lit` picks out cells, `says` writes in them */
  grid: (x: number, y: number, cols: number, rows: number, c = 26, { lit, fill = "blue", says, size = 15, pen = "ink" }: { lit?: (i: number, j: number) => boolean | undefined; fill?: Pen; says?: (i: number, j: number) => string | number | undefined; size?: number; pen?: Pen } = {}) => {
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (lit?.(i, j)) p.fill(corners(x + j * c + 1.5, y + i * c + 1.5, c - 3, c - 3), fill, 5);
    for (let i = 0; i <= rows; i++) p.line([x, y + i * c], [x + cols * c, y + i * c], pen, 1.5);
    for (let j = 0; j <= cols; j++) p.line([x + j * c, y], [x + j * c, y + rows * c], pen, 1.5);
    if (says)
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) {
          const v = says(i, j);
          if (v !== undefined && v !== "") p.say(String(v), [x + (j + 0.5) * c, y + (i + 0.5) * c + size * 0.34], size);
        }
  },
  arc,
});
export type Things = ReturnType<typeof things>;
