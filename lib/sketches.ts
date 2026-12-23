import type { Sketch } from "@/lib/content-schema";
import { box, corners, curve, hatch, head, line, oval, path, round, seedOf, swing, type Pt } from "@/lib/draw";

// The small drawings that stand for a course or one of its parts. Each is the idea itself, on a sheet of 240 by 150:
// components/Sketch.tsx puts them on a page and lib/og.tsx on a card. To add one, name it in SKETCHES
// (lib/content-schema.ts) and draw it here.

export type Pen = "ink" | "soft" | "blue" | "red" | "green" | "orange" | "violet";
export type Mark = { d: string; pen: Pen; w: number } | { text: string; at: Pt; pen: Pen; size: number; anchor: "start" | "middle" | "end" };
export const SHEET = { w: 240, h: 150 } as const;

function pad(name: string) {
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
    say: (text: string, at: Pt, size = 16, pen: Pen = "ink", anchor: "start" | "middle" | "end" = "middle") => void marks.push({ text, at, pen, size, anchor }),
  };
}
type Pad = ReturnType<typeof pad>;
const bell = (x: number, top = 34, base = 122): Pt => [x, base - (base - top) * Math.exp(-(((x - 112) / 38) ** 2) / 2)];
const span = (a: number, b: number, k = 24) => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);

const DRAW: Record<Sketch, (p: Pad) => void> = {
  words: (p) => {
    p.say("the best way to learn is …", [12, 32], 17, "ink", "start");
    p.line([12, 41], [186, 41], "soft", 1.4);
    p.swing([214, 38], [204, 64], -10, "ink");
    [["to", 104, "blue"], ["by", 22, "soft"], ["through", 11, "soft"]].forEach(([w, long, pen], i) => {
      p.say(String(w), [78, 74 + i * 28], 16, "ink", "end");
      p.box(88, 62 + i * 28, Number(long), 15, pen as Pen, undefined, 5);
    });
  },
  dice: (p) => {
    p.fill([[150, 122], ...span(150, 212, 10).map((x) => bell(x)), [212, 122]], "blue", 5.5);
    p.curve(span(18, 218, 26).map((x) => bell(x)), "ink", 2);
    p.arrow([10, 122], [230, 122]);
    p.line([150, 122], [150, bell(150)[1]], "ink");
    p.swing([196, 56], [168, 104], 10, "ink");
    p.say("16%", [204, 48], 17);
  },
  slope: (p) => {
    const y = (x: number) => 34 + 84 - ((x - 128) / 98) ** 2 * 84;
    const pts = span(30, 222, 24).map((x): Pt => [x, y(x)]);
    p.curve(pts, "ink", 2.2);
    const m = (x: number) => (-2 * 84 * (x - 128)) / 98 ** 2;
    const t = (x: number): Pt => [x, y(64) + m(64) * (x - 64)];
    p.line(t(38), t(104), "blue", 2.2);
    p.oval(64 + 5, y(64) - 9, 9, "red", "ink");
    p.swing([92, 40], [116, 88], -14, "ink");
    p.say("downhill", [122, 34], 16);
  },
  network: (p) => {
    const cols: Pt[][] = [[36, 3], [104, 4], [172, 4], [220, 2]].map(([x, k]) => Array.from({ length: k }, (_, i): Pt => [x - (x === 220 ? 8 : 0), 75 + (i - (k - 1) / 2) * 34]));
    const lit = [1, 2, 1, 0];
    cols.slice(1).forEach((c, i) => cols[i].forEach((a, k) => c.forEach((b, j) => p.line([a[0] + 11, a[1]], [b[0] - 11, b[1]], k === lit[i] && j === lit[i + 1] ? "blue" : "soft", k === lit[i] && j === lit[i + 1] ? 2.4 : 0.9))));
    cols.forEach((c, i) => c.forEach(([x, y], k) => p.oval(x, y, 11, k === lit[i] ? "blue" : undefined, "ink", 11, 4)));
  },
  tensor: (p) => {
    [2, 1, 0].forEach((z) => {
      const [x, y] = [38 + z * 20, 50 - z * 16];
      const c = 24;
      if (z === 0) p.fill(corners(x + c, y, c, c * 3), "blue", 5);
      for (let i = 0; i <= 5; i++) if (z === 0 || i === 5) p.line([x + i * c, y], [x + i * c, y + c * 3], "ink", z ? 1.3 : 1.7);
      for (let i = 0; i <= 3; i++) if (z === 0 || i === 0) p.line([x, y + i * c], [x + 5 * c, y + i * c], "ink", z ? 1.3 : 1.7);
    });
    p.say("3 × 3 × 5", [94, 146], 16);
  },
  filter: (p) => {
    const c = 17;
    const on = ["001100", "011110", "110011", "110011", "011110", "001100"];
    on.forEach((r, i) => [...r].forEach((v, j) => v === "1" && p.fill(corners(20 + j * c, 24 + i * c, c, c), "ink", 3.4, 1)));
    for (let i = 0; i <= 6; i++) {
      p.line([20 + i * c, 24], [20 + i * c, 24 + 6 * c], "soft", 0.9);
      p.line([20, 24 + i * c], [20 + 6 * c, 24 + i * c], "soft", 0.9);
    }
    p.box(20 + 2 * c, 24, 3 * c, 3 * c, undefined, "red");
    p.box(20 + 2 * c, 24, 3 * c, 3 * c, undefined, "red");
    p.swing([112, 48], [166, 62], -16, "ink");
    p.box(172, 48, 48, 48);
    p.fill(corners(188, 48, 16, 16), "red", 3.6);
    [188, 204].forEach((x) => p.line([x, 48], [x, 96], "soft", 0.9));
    [64, 80].forEach((y) => p.line([172, y], [220, y], "soft", 0.9));
  },
  flow: (p) => {
    p.box(12, 54, 58, 38, "blue");
    p.arrow([74, 73], [98, 73]);
    p.path([[128, 44], [158, 73], [128, 102], [100, 73], [128, 44]]);
    p.say("?", [129, 80], 20);
    p.arrow([148, 58], [180, 38]);
    p.arrow([148, 88], [180, 110]);
    p.box(184, 18, 46, 32, "green");
    p.box(184, 98, 46, 32);
  },
  attention: (p) => {
    const w: [string, number][] = [["the", 20], ["dog", 58], ["slept", 104], ["because", 162], ["it", 211]];
    w.forEach(([t, x]) => p.say(t, [x, 116], 17));
    p.swing([206, 94], [66, 96], -96, "blue", 5, 0);
    p.swing([206, 94], [112, 96], -52, "blue", 2.2, 0);
    p.swing([206, 94], [164, 96], -22, "blue", 1.1, 0);
    p.oval(211, 111, 15, undefined, "ink", 13);
    p.line([42, 125], [75, 124], "blue", 2.4);
  },
  layers: (p) => {
    [0, 1, 2, 3, 4].forEach((i) => {
      const y = 118 - i * 20;
      const top: Pt[] = [[50, y], [86, y - 18], [196, y - 18], [160, y], [50, y]];
      if (i === 2) p.fill(top.slice(0, 4), "violet", 5);
      p.path(top);
    });
    p.arrow([24, 124], [24, 26]);
    p.say("× 32", [216, 98], 17, "ink", "middle");
  },
  tune: (p) => {
    [[66, 0.72, "blue"], [98, 0.3, "soft"], [130, 0.52, "soft"]].forEach(([y, at, pen], i) => {
      const x = 74 + 140 * Number(at);
      p.line([74, Number(y) - 14], [214, Number(y) - 14]);
      p.oval(x, Number(y) - 14, 9, pen as Pen, "ink", 9, 4);
      p.say(["r", "lr", "α"][i] === "α" ? "alpha" : ["r", "lr"][i], [60, Number(y) - 9], 16, "ink", "end");
    });
    p.swing([204, 20], [182, 34], 8, "ink");
    p.say("a bit more", [158, 24], 16, "ink", "middle");
  },
  reward: (p) => {
    p.box(14, 52, 74, 44, "green");
    p.say("agent", [51, 79], 17);
    p.box(154, 52, 74, 44);
    p.say("world", [191, 79], 17);
    p.swing([70, 48], [170, 48], 30);
    p.swing([170, 100], [70, 100], 30);
    p.say("acts", [120, 24], 16);
    p.say("+1", [120, 138], 18);
  },
  scales: (p) => {
    p.path([[30, 16], [30, 126], [226, 126]]);
    [[52, 78, "blue"], [110, 70, "soft"], [168, 44, "soft"]].forEach(([x, h, pen], i) => {
      const [X, H] = [Number(x), Number(h)];
      p.box(X, 126 - H, 34, H, pen as Pen);
      const e = [14, 16, 12][i];
      p.line([X + 17, 126 - H - e], [X + 17, 126 - H + e], "ink", 1.8);
      p.line([X + 10, 126 - H - e], [X + 24, 126 - H - e], "ink", 1.8);
      p.line([X + 10, 126 - H + e], [X + 24, 126 - H + e], "ink", 1.8);
    });
    p.say("a tie?", [98, 26], 16);
  },
  tools: (p) => {
    [["think", 120, 34], ["act", 188, 106], ["look", 52, 106]].forEach(([t, x, y], i) => {
      p.oval(Number(x), Number(y), 34, i === 1 ? "orange" : undefined, "ink", 19, 5);
      p.say(String(t), [Number(x), Number(y) + 5], 17);
    });
    p.swing([158, 38], [190, 82], 10);
    p.swing([152, 116], [90, 116], -10);
    p.swing([50, 82], [84, 40], 10);
  },
  pipeline: (p) => {
    [["data", 10], ["train", 72], ["test", 134]].forEach(([t, x], i) => {
      p.box(Number(x), 56, 46, 36, i === 1 ? "blue" : undefined);
      p.say(String(t), [Number(x) + 23, 80], 16);
      p.arrow([Number(x) + 48, 74], [Number(x) + 60, 74], "ink", 1.7, 7);
    });
    p.oval(214, 74, 18, "green", "ink", 18);
    p.path([[205, 74], [212, 82], [225, 64]], "ink", 2.4);
    p.swing([154, 97], [98, 97], -34, "red");
    p.say("again", [126, 136], 16, "red");
  },
  servers: (p) => {
    p.oval(28, 75, 14, "blue", "ink");
    p.arrow([46, 75], [76, 75]);
    p.box(80, 54, 40, 42);
    [22, 62, 102].forEach((y, i) => {
      p.arrow([124, 75], [158, y + 13]);
      p.box(162, y, 62, 27, i === 1 ? "blue" : undefined);
      p.oval(212, y + 13, 3.4);
      p.line([170, y + 13], [192, y + 13], "soft");
    });
  },
  request: (p) => {
    p.box(10, 32, 78, 86);
    p.line([10, 48], [88, 48]);
    [17, 25, 33].forEach((x) => p.oval(x, 40, 2.4));
    [62, 76, 90].forEach((y, i) => p.line([20, y], [[76, 70, 54][i], y], "soft"));
    p.box(182, 40, 48, 70, "blue");
    p.line([182, 63], [230, 63]);
    p.line([182, 87], [230, 87]);
    p.arrow([94, 58], [176, 58]);
    p.arrow([176, 96], [94, 96]);
    p.say("GET /", [135, 48], 16);
    p.say("200", [135, 118], 17);
  },
  code: (p) => {
    p.box(34, 14, 172, 124);
    p.fill(corners(39, 65, 162, 16), "blue", 5);
    ([[50, 104], [66, 150], [66, 190], [82, 168], [66, 128], [50, 90]] as Pt[]).forEach(([a, b], i) => p.line([a, 34 + i * 19.5], [b, 34 + i * 19.5], i === 2 ? "ink" : "soft", i === 2 ? 2.6 : 2.2));
  },
  branch: (p) => {
    p.line([16, 100], [226, 100], "ink", 2);
    p.curve([[62, 100], [84, 74], [104, 52], [130, 50], [156, 52], [176, 74], [196, 100]], "blue", 2.4);
    [[34, 100], [62, 100], [128, 100], [196, 100]].forEach(([x, y]) => p.oval(x, y, 8, "soft", "ink", 8, 4));
    [[108, 51], [152, 51]].forEach(([x, y]) => p.oval(x, y, 8, "blue", "ink", 8, 4));
    p.say("try it", [130, 30], 16);
    p.say("main", [40, 128], 16);
  },
  table: (p) => {
    const [x, y, w, h] = [26, 22, 188, 106];
    p.fill(corners(x, y + h / 5 * 2, w, h / 5), "blue", 5);
    p.box(x, y, w, h);
    [1, 2, 3, 4].forEach((i) => p.line([x, y + (h / 5) * i], [x + w, y + (h / 5) * i], i === 1 ? "ink" : "soft", i === 1 ? 2 : 1.1));
    [62, 124].forEach((d) => p.line([x + d, y], [x + d, y + h], "soft", 1.1));
  },
  lock: (p) => {
    p.path([[118, 20], [218, 20], [218, 130], [118, 130], [118, 90]], "ink", 2);
    p.line([118, 20], [118, 60], "ink", 2);
    p.box(148, 52, 40, 46, "orange");
    p.oval(168, 72, 5);
    p.line([168, 77], [168, 86]);
    p.arrow([22, 75], [110, 75], "ink");
    p.arrow([22, 116], [106, 116], "red");
    p.line([100, 106], [114, 126], "red", 2.4);
    p.line([114, 106], [100, 126], "red", 2.4);
    p.say("key", [62, 64], 16);
  },
};

const made = new Map<Sketch, Mark[]>();
export function sketch(name: Sketch): Mark[] {
  let m = made.get(name);
  if (!m) {
    const p = pad(name);
    DRAW[name](p);
    made.set(name, (m = p.marks));
  }
  return m;
}
