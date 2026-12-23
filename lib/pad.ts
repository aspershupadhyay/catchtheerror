import { box, corners, curve, hatch, head, line, oval, path, round, seedOf, swing, type Pt } from "@/lib/draw";

// A sheet of paper and a pen: what every drawing on the site is made with (lib/sketches.ts, lib/pictures/). Each stroke is
// seeded by the drawing's name, so it comes out the same every time.

export type Pen = "ink" | "soft" | "blue" | "red" | "green" | "orange" | "violet";
/** a stroke of a pen; "paper" isn't one, it's a patch of the page itself that hides what's behind it */
export type Mark = { d: string; pen: Pen | "paper"; w: number } | { text: string; at: Pt; pen: Pen; size: number; anchor: "start" | "middle" | "end" };

export function pad(name: string) {
  const marks: Mark[] = [];
  let seed = seedOf(name);
  const next = () => (seed += 13);
  const ink = (d: string, pen: Pen = "ink", w = 1.7) => void marks.push({ d, pen, w });
  return {
    marks,
    line: (a: Pt, b: Pt, pen?: Pen, w?: number) => ink(line(a, b, { seed: next() }), pen, w),
    path: (p: Pt[], pen?: Pen, w?: number) => ink(path(p, { seed: next() }), pen, w),
    curve: (p: Pt[], pen?: Pen, w?: number) => ink(curve(p, { seed: next(), wobble: 0.8 }), pen, w),
    arrow: (a: Pt, b: Pt, pen?: Pen, w?: number, size = 9) => ink(line(a, b, { seed: next() }) + head(a, b, { seed: next(), size }), pen, w),
    swing: (a: Pt, b: Pt, bend: number, pen?: Pen, w?: number, size = 9) => ink(swing(a, b, bend, { seed: next(), size }), pen, w),
    box: (x: number, y: number, w: number, h: number, fill?: Pen, pen?: Pen, gap = 6) => {
      if (fill) ink(hatch(corners(x + 1, y + 1, w - 2, h - 2), { seed: next(), gap, wobble: 0.8 }), fill, 1.2);
      ink(box(x, y, w, h, { seed: next() }), pen);
    },
    oval: (cx: number, cy: number, r: number, fill?: Pen, pen?: Pen, ry = r, gap = 5) => {
      if (fill) ink(hatch(round(cx, cy, r - 1, ry - 1), { seed: next(), gap, wobble: 0.6 }), fill, 1.2);
      ink(oval(cx, cy, r, ry, { seed: next() }), pen);
    },
    fill: (shape: Pt[], pen: Pen, gap = 6, w = 1.2) => ink(hatch(shape, { seed: next(), gap, wobble: 0.8 }), pen, w),
    paper: (shape: readonly Pt[]) => void marks.push({ d: `M${shape.map((q) => q.map((v) => Number(v.toFixed(1))).join(" ")).join("L")}Z`, pen: "paper", w: 0 }),
    say: (text: string, at: Pt, size = 16, pen: Pen = "ink", anchor: "start" | "middle" | "end" = "middle") => void marks.push({ text, at, pen, size, anchor }),
  };
}
export type Pad = ReturnType<typeof pad>;
