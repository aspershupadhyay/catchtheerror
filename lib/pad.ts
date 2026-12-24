import { box, corners, curve, dice, hatch, head, line, oval, path, round, seedOf, swing, type Pt } from "@/lib/draw";

// A sheet of paper and a pen: what every drawing on the site is made with (lib/sketches.ts, lib/pictures/). Each stroke is
// seeded by the drawing's name, so it comes out the same every time.

export type Pen = "ink" | "soft" | "blue" | "red" | "green" | "orange" | "violet";
/** a stroke of a pen; "paper" isn't one, it's a patch of the page itself that hides what's behind it */
export type Mark = { d: string; pen: Pen | "paper"; w: number } | { text: string; at: Pt; pen: Pen; size: number; anchor: "start" | "middle" | "end" };

/** how many of each kind of shape are drawn afresh before the pen starts repeating its moves */
const FRESH = 6;
/** a tenth of a unit, which is as fine as a stroke is written down */
const fine = (v: number) => Math.round(v * 10) / 10;

export function pad(name: string) {
  const marks: Mark[] = [];
  let seed = seedOf(name);
  const next = () => (seed += 13);
  // The first six boxes are each drawn afresh, and every later one moves the way one of those did. The same for lines, ovals and
  // hatching. So a jar of two hundred beans is six beans drawn over and over, and the bars of a histogram share most of their
  // strokes. Nobody can tell, and strokes that repeat take up almost no room in a page as it's sent.
  const moves = new Map<string, number[]>();
  const again = (kind: string) => {
    const mine = next();
    const had = moves.get(kind) ?? [];
    if (had.length >= FRESH) return had[Math.floor(dice(mine)() * FRESH)];
    moves.set(kind, [...had, mine]);
    return mine;
  };
  const neat = (p: readonly Pt[]) => p.map(([x, y]): Pt => [fine(x), fine(y)]);
  const ink = (d: string, pen: Pen = "ink", w = 1.7) => void marks.push({ d, pen, w });
  return {
    marks,
    line: (from: Pt, to: Pt, pen?: Pen, w?: number) => {
      const [a, b] = neat([from, to]);
      ink(line(a, b, { seed: again("line") }), pen, w);
    },
    path: (points: Pt[], pen?: Pen, w?: number) => {
      const p = neat(points);
      ink(path(p, { seed: again("path") }), pen, w);
    },
    curve: (p: Pt[], pen?: Pen, w?: number) => ink(curve(p, { seed: next(), wobble: 0.8 }), pen, w),
    arrow: (a: Pt, b: Pt, pen?: Pen, w?: number, size = 9) => ink(line(a, b, { seed: next() }) + head(a, b, { seed: next(), size }), pen, w),
    swing: (a: Pt, b: Pt, bend: number, pen?: Pen, w?: number, size = 9) => ink(swing(a, b, bend, { seed: next(), size }), pen, w),
    box: (left: number, top: number, wide: number, high: number, fill?: Pen, pen?: Pen, gap = 6) => {
      const [x, y, w, h] = [left, top, wide, high].map(fine);
      if (fill) ink(hatch(corners(x + 1, y + 1, w - 2, h - 2), { seed: again("fill"), gap, wobble: 0.8 }), fill, 1.2);
      ink(box(x, y, w, h, { seed: again("box") }), pen);
    },
    oval: (left: number, top: number, r: number, fill?: Pen, pen?: Pen, ry = r, gap = 5) => {
      const [cx, cy] = [fine(left), fine(top)];
      if (fill) ink(hatch(round(cx, cy, r - 1, ry - 1), { seed: again("spot"), gap, wobble: 0.6 }), fill, 1.2);
      ink(oval(cx, cy, r, ry, { seed: again("oval") }), pen);
    },
    fill: (shape: Pt[], pen: Pen, gap = 6, w = 1.2) => ink(hatch(shape, { seed: next(), gap, wobble: 0.8 }), pen, w),
    paper: (shape: readonly Pt[]) => void marks.push({ d: `M${shape.map((q) => q.map((v) => Number(v.toFixed(1))).join(" ")).join("L")}Z`, pen: "paper", w: 0 }),
    say: (text: string, at: Pt, size = 16, pen: Pen = "ink", anchor: "start" | "middle" | "end" = "middle") => void marks.push({ text, at, pen, size, anchor }),
  };
}
export type Pad = ReturnType<typeof pad>;
