import { corners, type Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Draw } from ".";
import type { Things } from "./things";

// Tensors, and networks that look at pictures. Each picture is the example its lesson is taught with.

type Lit = (i: number, j: number) => boolean;
/** a table whose squares are `w` by `h`, a little apart, like the café's in first.ts */
const table = (p: Pad, x: number, y: number, w: number, h: number, rows: (string | number)[][], { size = 19, lit, fill = "blue", pen = "ink" }: { size?: number; lit?: Lit; fill?: Pen; pen?: Pen } = {}) => {
  rows.forEach((r, i) => r.forEach((_, j) => p.box(x + j * w, y + i * h, w - 4, h - 4, lit?.(i, j) ? fill : undefined, pen)));
  rows.forEach((r, i) => r.forEach((v, j) => p.say(String(v), [x + j * w + w / 2 - 2, y + i * h + h / 2 - 2 + size * 0.34], size, pen)));
};
const egg = (p: Pad, x: number, y: number, r = 11, fill?: Pen) => p.oval(x, y, r, fill, "ink", r * 1.25, 4.5);
/** a loop, nearly closed, with an arrow at its end */
const loop = (p: Pad, t: Things, x: number, y: number, r: number, pen: Pen = "ink", w = 2.4, ry = r) => {
  p.curve(t.arc(x, y, r, -Math.PI * 0.32, Math.PI * 1.42, ry, 22), pen, w);
  const at = (a: number): Pt => [x + Math.cos(a) * r, y + Math.sin(a) * ry];
  p.arrow(at(Math.PI * 1.36), at(Math.PI * 1.5), pen, w, 11);
};
/** a dog looking at you, `s` high; `hidden` leaves out its face */
const dog = (p: Pad, x: number, y: number, s: number, hidden = false) => {
  const at = (a: number, b: number): Pt => [x + a * s, y + b * s];
  const ear = (k: 1 | -1): Pt[] => [at(0.2 * k, -0.36), at(0.4 * k, -0.36), at(0.5 * k, -0.12), at(0.5 * k, 0.14), at(0.4 * k, 0.24), at(0.31 * k, 0.1), at(0.29 * k, -0.12), at(0.2 * k, -0.36)];
  for (const k of [1, -1] as const) {
    p.fill(ear(k), "orange", 5);
    p.curve(ear(k), "ink", 1.8);
  }
  p.curve([at(-0.2, -0.36), at(0, -0.42), at(0.2, -0.36)], "ink", 1.8);
  p.curve([at(-0.31, 0.08), at(-0.27, 0.28), at(-0.13, 0.42), at(0, 0.45), at(0.13, 0.42), at(0.27, 0.28), at(0.31, 0.08)], "ink", 1.8);
  if (hidden) return;
  for (const k of [1, -1]) p.oval(x + 0.13 * s * k, y - 0.1 * s, 0.035 * s, "ink", "ink", 0.045 * s, 2);
  p.oval(x, y + 0.1 * s, 0.075 * s, "ink", "ink", 0.055 * s, 2);
  p.line(at(0, 0.15), at(0, 0.23), "ink", 1.7);
  p.curve([at(-0.13, 0.2), at(-0.07, 0.27), at(0, 0.23), at(0.07, 0.27), at(0.13, 0.2)], "ink", 1.7);
};
const bike = (p: Pad, x: number, y: number, w: number) => {
  const at = (a: number, b: number): Pt => [x + a * w, y + b * w];
  const [back, front, low, seat, bar] = [at(-0.3, -0.21), at(0.31, -0.21), at(-0.03, -0.2), at(-0.12, -0.5), at(0.21, -0.5)];
  p.oval(...back, 0.2 * w);
  p.oval(...front, 0.2 * w);
  p.path([back, low, seat, back], "ink", 2);
  p.path([seat, bar, low], "ink", 2);
  p.path([front, bar, at(0.18, -0.62), at(0.29, -0.65)], "ink", 2);
  p.path([seat, at(-0.14, -0.57)], "ink", 2);
  p.line(at(-0.21, -0.58), at(-0.06, -0.58), "ink", 3);
};
const swirl = (p: Pad, x: number, y: number, r: number, pen: Pen, turns = 2.2, way: 1 | -1 = 1, w = 1.8) =>
  p.curve(Array.from({ length: 26 }, (_, i): Pt => { const k = i / 25; return [x + Math.cos(way * k * turns * 6.283) * r * (0.1 + 0.9 * k), y + Math.sin(way * k * turns * 6.283) * r * (0.1 + 0.9 * k)]; }), pen, w);
/** somebody drawn joint by joint: head, neck, hip, then each leg and arm from there */
const figure = (p: Pad, head: Pt, neck: Pt, hip: Pt, limbs: { legs: Pt[][]; arms: Pt[][] }, r = 8, pen: Pen = "ink") => {
  p.oval(...head, r, undefined, pen);
  p.line(neck, hip, pen, 2.1);
  for (const l of limbs.legs) p.path([hip, ...l], pen, 2.1);
  for (const a of limbs.arms) p.path([neck, ...a], pen, 2.1);
};
const ball = (p: Pad, x: number, y: number, r = 9) => {
  p.oval(x, y, r);
  p.oval(x, y, r * 0.36, "ink", "ink", r * 0.36, 2);
};

export const TENSORS_AND_IMAGES: Record<string, Draw> = {
  // a price, a list with that price in it, a table with that list in it, a stack with that table in it
  "what-a-tensor-is": (p, t) => {
    const [c, y] = [27, 40];
    const N = [[3, 2, 4], [5, 3, 6], [4, 1, 7]];
    const size = 19;
    t.grid(20, y + c, 1, 1, c, { says: () => 3, size });
    t.grid(77, y + c, 3, 1, c, { says: (_, j) => N[0][j], size, lit: (_, j) => j === 0 });
    t.grid(188, y, 3, 3, c, { says: (i, j) => N[i][j], size, lit: (i) => i === 0 });
    const [x, w] = [290, c * 3];
    for (const k of [2, 1]) {
      const [a, b] = [x + k * 10, y - k * 10];
      p.path([[a, b + 10], [a, b], [a + w, b], [a + w, b + w], [a + w - 10, b + w]], "ink", 1.6);
    }
    t.grid(x, y, 3, 3, c, { says: (i, j) => N[i][j], size, lit: () => true });
    ([["price", 34], ["list", 117], ["table", 228], ["stack", 335]] as const).forEach(([w, a]) => p.say(w, [a, y + 3 * c + 32], 20));
  },
  // three ice-cube trays: left empty, filled to the top, filled anyhow
  "creating-tensors": (p) => {
    const trays: [string, number[]][] = [["zeros", [0, 0, 0, 0, 0, 0]], ["ones", [1, 1, 1, 1, 1, 1]], ["random", [0.4, 0.9, 0.2, 0.7, 0.1, 0.6]]];
    const [w, h, cw, ch] = [118, 116, 33, 49];
    trays.forEach(([name, v], k) => {
      const [x, y] = [12 + k * 129, 14];
      const at = (i: number): Pt => [x + 6 + (i % 3) * 36.5, y + 6 + Math.floor(i / 3) * 53];
      p.box(x, y, w, h);
      p.path([[x, y + h], [x + 7, y + h + 13], [x + w - 7, y + h + 13], [x + w, y + h]], "ink", 1.7);
      v.forEach((n, i) => {
        const [a, b] = at(i);
        if (n) p.fill(corners(a + 1, b + ch * (1 - n) + 1, cw - 2, ch * n - 2), "blue", 4, 1.4);
        if (n && n < 1) p.line([a, b + ch * (1 - n)], [a + cw, b + ch * (1 - n)], "blue", 1.8);
        p.box(a, b, cw, ch);
      });
      v.forEach((n, i) => p.say(String(n), [at(i)[0] + cw / 2, at(i)[1] + (n % 1 ? 17 : 31)], n % 1 ? 15 : 20));
      p.say(name, [x + w / 2, y + h + 40], 22);
    });
  },
  // four boxes of eggs, one on the other: 4 boxes, 2 rows in each, 6 eggs in a row
  "tensor-shapes": (p) => {
    const [x, y, c, h] = [88, 104, 31, 21];
    const [w, dx, dy] = [6 * c, 25, -31];
    p.path([[x, y], [x + 2 * dx, y + 2 * dy], [x + w + 2 * dx, y + 2 * dy], [x + w, y], [x, y]], "ink", 1.8);
    p.line([x + dx, y + dy], [x + w + dx, y + dy], "soft", 1.4);
    for (let j = 1; j < 6; j++) p.line([x + j * c, y], [x + j * c + 2 * dx, y + 2 * dy], "soft", 1.4);
    for (const i of [1, 0]) for (let j = 0; j < 6; j++) egg(p, x + (j + 0.5) * c + (i + 0.5) * dx, y + (i + 0.5) * dy - 2, 10, i ? undefined : "blue");
    for (let k = 1; k <= 4; k++) p.path([[x, y + (k - 1) * h], [x, y + k * h], [x + w, y + k * h], [x + w + 2 * dx, y + k * h + 2 * dy], [x + w + 2 * dx, y + (k - 1) * h + 2 * dy]], "ink", 1.8);
    p.line([x + w, y], [x + w, y + 4 * h], "ink", 1.8);
    p.say("4 boxes", [x - 10, y + 2 * h + 6], 19, "ink", "end");
    p.say("2 rows", [x + w + 2 * dx + 5, y - 34], 18, "ink", "start");
    p.say("6 eggs", [x + w / 2, y + 4 * h + 23], 19);
    p.say("(4, 2, 6)", [64, 44], 25, "blue");
  },
  // what each table had, against two price lists: a row and a column meet in one square of the answer
  "matrix-multiplication": (p) => {
    const [ax, ay, bx, by, h] = [84, 132, 240, 30, 29];
    ["coffee", "tea", "cake"].forEach((w, i) => {
      p.say(w, [ax + i * 46 + 21, ay - 8], 15);
      p.say(w, [bx - 8, by + i * h + 18], 15, "ink", "end");
    });
    ["eat in", "take away"].forEach((w, j) => p.say(w, [bx + j * 74 + 35, by - 9], 16));
    ["table 1", "table 2"].forEach((w, i) => p.say(w, [ax - 8, ay + i * h + 19], 16, "ink", "end"));
    table(p, bx, by, 74, h, [[3, 2], [2, 1], [4, 3]], { lit: (_, j) => j === 1 });
    table(p, ax, ay, 46, h, [[2, 0, 1], [1, 2, 0]], { lit: (i) => i === 1 });
    table(p, bx, ay, 74, h, [[10, 7], [7, 4]], { lit: (i, j) => i + j === 2, fill: "red" });
    p.say("1 × 2 + 2 × 1 + 0 × 3 = 4", [212, 211], 18);
  },
  // the same small row of fees, used again for every row of orders
  broadcasting: (p) => {
    const [y, w, h] = [44, 36, 36];
    const orders = [[10, 14, 8], [12, 9, 20], [7, 15, 11]];
    table(p, 10, y, w, h, orders);
    table(p, 148, y + h, w, h, [[2, 2, 2], [2, 2, 2]], { pen: "soft" });
    table(p, 148, y, w, h, [[2, 2, 2]], { lit: () => true });
    table(p, 286, y, w, h, orders.map((r) => r.map((n) => n + 2)));
    p.say("+", [131, y + 62], 26);
    p.say("=", [269, y + 62], 26);
    p.say("orders", [62, y - 14], 18);
    p.say("delivery", [200, y - 14], 18);
    p.say("to pay", [338, y - 14], 18);
    p.say("one row, used for every row", [200, y + 3 * h + 26], 18, "blue");
  },
  // a bus timetable on its side: the stops go from the top to the left, and a row becomes a column
  "transposing-tensors": (p) => {
    const times = [["7:00", "7:10", "7:20"], ["8:00", "8:10", "8:20"]];
    const stops = ["park", "zoo", "beach"];
    const [w, h] = [52, 36];
    table(p, 58, 66, w, h, times, { size: 17, lit: (i) => i === 0 });
    stops.forEach((s, j) => p.say(s, [58 + j * w + 24, 54], 17, "red"));
    ["bus 1", "bus 2"].forEach((s, i) => p.say(s, [50, 66 + i * h + 22], 16, "ink", "end"));
    p.swing([190, 32], [250, 32], 30, "ink", 2.6, 12);
    table(p, 284, 48, 54, h, stops.map((_, j) => times.map((r) => r[j])), { size: 17, lit: (_, j) => j === 0 });
    stops.forEach((s, j) => p.say(s, [276, 48 + j * h + 22], 17, "red", "end"));
    ["bus 1", "bus 2"].forEach((s, i) => p.say(s, [284 + i * 54 + 25, 36], 16));
  },
  // the same twelve eggs, in the same order, in a long box and in a shorter one
  "reshaping-tensors": (p) => {
    const put = (x: number, y: number, cols: number, rows: number) => {
      const [w, h] = [31, 40];
      p.box(x - 5, y - 5, cols * w + 10, rows * h + 10);
      for (let k = 0; k < 12; k++) egg(p, x + ((k % cols) + 0.5) * w, y + (Math.floor(k / cols) + 0.5) * h, 13, k < 6 ? "blue" : undefined);
      for (let k = 0; k < 12; k++) p.say(String(k + 1), [x + ((k % cols) + 0.5) * w, y + (Math.floor(k / cols) + 0.5) * h + 6], 16);
    };
    put(17, 62, 6, 2);
    p.arrow([217, 102], [243, 102], "ink", 2.4, 10);
    put(258, 42, 4, 3);
    p.say("2 by 6", [110, 174], 20);
    p.say("3 by 4", [320, 194], 20);
  },
  // seats in a cinema: one seat, and two whole rows
  "indexing-and-slicing": (p) => {
    const [x, y, w, h] = [40, 46, 30, 29];
    p.curve([[x + 6, 26], [x + 60, 18], [x + 120, 15], [x + 180, 18], [x + 234, 26]], "ink", 3);
    p.say("screen", [x + 120, 36], 15, "soft");
    for (let i = 0; i < 5; i++) {
      p.say("ABCDE"[i], [x - 14, y + i * h + 18], 17);
      for (let j = 0; j < 8; j++) {
        const [a, b] = [x + j * w + 4, y + i * h + 3];
        const on: Pen | undefined = i === 2 && j === 4 ? "red" : i > 2 ? "blue" : undefined;
        if (on) p.fill(corners(a + 1, b + 1, 20, 18), on, 4, 1.4);
        p.path([[a, b], [a, b + 20], [a + 22, b + 20], [a + 22, b]], "ink", 1.7);
        p.line([a + 3, b + 2], [a + 19, b + 2], "ink", 1.7);
      }
    }
    for (let j = 0; j < 8; j++) p.say(String(j + 1), [x + j * w + 15, y + 5 * h + 16], 15);
    p.say("row C,", [306, y + 2 * h - 8], 20, "red", "start");
    p.say("seat 5", [306, y + 2 * h + 16], 20, "red", "start");
    p.say("rows D", [306, y + 4 * h], 20, "blue", "start");
    p.say("and E", [306, y + 4 * h + 24], 20, "blue", "start");
  },
  // two trays of buns: end to end they make one long tray, on top of each other they make a pile
  "joining-tensors": (p) => {
    const [w, dx, dy] = [100, 22, -42];
    const tray = (x: number, y: number, fill: Pen) => {
      p.path([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y], [x, y]], "ink", 1.8);
      p.path([[x, y], [x, y + 10], [x + w, y + 10], [x + w, y]], "ink", 1.8);
      p.path([[x + w, y + 10], [x + w + dx, y + 10 + dy], [x + w + dx, y + dy]], "ink", 1.8);
      for (const i of [1, 0]) for (let j = 0; j < 3; j++) p.oval(x + 22 + j * 31 + i * 11, y - 11 - i * 20, 10.5, fill, "ink", 8, 4);
    };
    tray(12, 116, "blue");
    tray(113, 116, "orange");
    p.say("end to end", [123, 166], 21);
    tray(266, 74, "blue");
    tray(266, 136, "orange");
    p.say("one on top", [327, 184], 21);
  },
  // a spreadsheet: which cells made the total, and how far each would move it
  autograd: (p) => {
    const cols = [90, 64, 58, 58, 74];
    const [x, y, h] = [34, 30, 42];
    const at = (j: number) => x + cols.slice(0, j).reduce((a, b) => a + b, 0);
    for (let j = 0; j <= 5; j++) p.line([at(j), y - 20], [at(j), y + 4 * h], "soft", 1.1);
    for (let i = 0; i <= 4; i++) p.line([x - 24, y + i * h], [at(5), y + i * h], "soft", 1.1);
    [..."ABCDE"].forEach((s, j) => p.say(s, [(at(j) + at(j + 1)) / 2, y - 5], 15, "soft"));
    for (let i = 0; i < 4; i++) p.say(String(i + 1), [x - 12, y + i * h + 27], 15, "soft");
    const cell = (i: number, j: number, s: string, fill?: Pen) => {
      p.box(at(j), y + i * h, cols[j], h, fill);
      p.say(s, [(at(j) + at(j + 1)) / 2, y + i * h + 27], 19);
    };
    cell(0, 0, "3 nights");
    cell(1, 0, "50 each");
    cell(3, 0, "20 taxi");
    cell(0, 2, "150");
    cell(2, 4, "170", "blue");
    p.say("total", [(at(4) + at(5)) / 2, y + 2 * h - 9], 19);
    p.arrow([at(2) - 3, y + 26], [at(1) + 4, y + 26], "red", 2.6, 10);
    p.arrow([at(2) - 3, y + 36], [at(1) + 4, y + 66], "red", 2.6, 10);
    p.arrow([at(4) - 3, y + 98], [at(3) + 4, y + 38], "red", 2.6, 10);
    p.arrow([at(4) - 3, y + 112], [at(1) + 4, y + 148], "red", 2.6, 10);
    p.say("+50", [at(1) + 34, y + 17], 17, "red");
    p.say("+3", [at(1) + 46, y + 72], 17, "red");
    p.say("+1", [at(1) + 36, y + 126], 17, "red");
  },
  // a bike-hire shop: past days go in, the model practises on them, and out comes a guess for tomorrow
  "pytorch-workflow": (p, t) => {
    const days: [string, number][] = [["Thu", 33], ["Fri", 38], ["Sat", 52], ["Sun", 47]];
    p.say("past days", [64, 40], 19);
    table(p, 16, 54, 50, 32, days.map((d) => [...d]), { size: 18 });
    p.arrow([122, 116], [152, 116], "ink", 2.4, 11);
    p.box(160, 88, 82, 58, "blue", undefined, 8);
    p.say("model", [201, 124], 21);
    loop(p, t, 201, 62, 17);
    p.say("training", [201, 34], 18);
    p.arrow([250, 116], [280, 116], "ink", 2.4, 11);
    bike(p, 336, 126, 92);
    p.say("tomorrow", [336, 40], 19);
    p.say("about 40", [336, 160], 24, "red");
  },
  // a chessboard made all at once, with no loop
  "tensor-puzzles": (p, t) => {
    const [x, y, c] = [24, 16, 23];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) p.fill(corners(x + j * c, y + i * c, c, c), "ink", 3.6, 1.5);
    p.box(x, y, 8 * c, 8 * c);
    loop(p, t, 304, 84, 42, "ink", 3);
    p.line([264, 124], [346, 42], "red", 4);
    p.say("no loop:", [304, 162], 22);
    p.say("all in one go", [304, 190], 22);
  },
  // a postcode written by hand goes through a sorting machine, and the messy 7 comes out as a 7
  "first-image-classifier": (p) => {
    p.box(12, 48, 164, 104);
    p.path([[148, 56], [168, 56], [168, 80], [148, 80], [148, 56]], "ink", 1.5);
    p.fill(corners(150, 58, 16, 20), "soft", 4);
    p.line([24, 64], [96, 64], "soft", 2);
    p.line([24, 80], [80, 80], "soft", 2);
    const digits: Pt[][][] = [[[[6, 6], [4, 18], [16, 19]], [[13, 9], [12, 29]]], [[[12, 6], [5, 14], [7, 26], [15, 26], [18, 14], [12, 6]]], [[[2, 11], [7, 6], [13, 9], [21, 4], [15, 14], [10, 23], [11, 32]], [[5, 21], [19, 16]]], [[[11, 5], [10, 28]]], [[[5, 11], [10, 5], [16, 10], [6, 27], [19, 26]]]];
    digits.forEach((d, i) => {
      const [x, y] = [20 + i * 30, 100];
      p.box(x, y, 27, 42, i === 2 ? "blue" : undefined, i === 2 ? "ink" : "soft", 9);
      d.forEach((s) => p.curve(s.map(([a, b]): Pt => [x + a * 1.1 + 1, y + b * 1.12 + 1]), "ink", 2.8));
    });
    p.arrow([184, 100], [212, 100], "ink", 2.6, 11);
    p.box(220, 62, 90, 78);
    p.line([220, 100], [238, 100], "ink", 4);
    p.line([292, 100], [310, 100], "ink", 4);
    p.oval(265, 92, 17);
    p.oval(265, 92, 7, "ink", "ink", 7, 3);
    for (const a of [236, 265, 294]) p.oval(a, 147, 6);
    p.arrow([318, 100], [346, 100], "ink", 2.6, 11);
    p.say("7", [370, 116], 46, "red");
  },
  // a small window slides over a photo, and the map keeps only the upright edges it found
  convolutions: (p) => {
    const [w, h, y] = [158, 138, 18];
    const house = (x: number, only = false) => {
      const at = (a: number, b: number): Pt => [x + a, y + b];
      const up = (a: number, b: number, to: number) => p.line(at(a, b), at(a, to), "ink", only ? 3.4 : 1.8);
      up(44, 66, 124);
      up(114, 66, 124);
      up(70, 88, 124);
      up(89, 88, 124);
      if (only) return;
      p.path([at(34, 68), at(79, 32), at(124, 68)], "ink", 1.8);
      p.line(at(44, 66), at(114, 66), "ink", 1.8);
      p.line(at(70, 88), at(89, 88), "ink", 1.8);
      p.line(at(6, 124), at(152, 124), "ink", 1.8);
    };
    p.box(16, y, w, h);
    house(16);
    p.box(22, y + 74, 30, 30, "blue", "blue", 5);
    p.arrow([56, y + 89], [80, y + 89], "blue", 3, 11);
    p.arrow([184, y + 70], [216, y + 70], "ink", 2.4, 11);
    p.box(226, y, w, h, undefined, "ink");
    house(226, true);
    p.say("a photo", [95, y + h + 26], 20);
    p.say("its upright edges", [305, y + h + 26], 20);
  },
  // shelves from a flat pack: three boards, put together, and one button
  "keras-models": (p) => {
    const board = (x: number, y: number, s: string) => {
      p.box(x, y, 104, 28, "orange", undefined, 7);
      p.say(s, [x + 52, y + 20], 18);
    };
    board(14, 40, "layer 1");
    board(22, 80, "layer 2");
    board(14, 120, "layer 3");
    p.arrow([136, 94], [164, 94], "ink", 2.4, 11);
    p.box(172, 24, 9, 144);
    p.box(286, 24, 9, 144);
    board(181, 36, "layer 1");
    board(181, 80, "layer 2");
    board(181, 124, "layer 3");
    p.oval(348, 118, 38, undefined, "ink", 17);
    p.oval(348, 104, 30, "red", "ink", 14, 5);
    p.line([318, 104], [318, 117], "ink", 1.8);
    p.line([378, 104], [378, 117], "ink", 1.8);
    p.arrow([348, 50], [348, 86], "ink", 3, 12);
    p.say("fit", [348, 38], 26);
  },
  // a game with a flag to save at: fall in the gap and you go back to the flag, not to the start
  "saving-a-model": (p, t) => {
    const g = 150;
    p.path([[12, g], [128, g], [128, g - 26], [250, g - 26], [250, g], [292, g], [292, 200]], "ink", 2.2);
    p.path([[344, 200], [344, g], [390, g]], "ink", 2.2);
    p.path([[294, 200], [303, 184], [312, 200], [321, 184], [330, 200], [339, 184], [343, 200]], "ink", 1.8);
    p.line([34, g], [34, g - 34], "ink", 2);
    p.box(14, g - 54, 54, 24);
    p.say("start", [41, g - 36], 17);
    p.line([190, g - 26], [190, g - 92], "ink", 2.6);
    p.fill([[190, g - 92], [232, g - 78], [190, g - 64]], "blue", 4.5, 1.4);
    p.path([[190, g - 92], [232, g - 78], [190, g - 64]], "ink", 2);
    t.person(316, 184, 46, "red");
    p.swing([318, 130], [214, 118], -84, "red", 3.4, 14);
    p.say("saved here", [190, 46], 20, "blue");
  },
  // five guesses at the sweets in a jar, all of them off, and their average
  "model-ensembles": (p, t) => {
    const [x, y] = [58, 146];
    p.path([[x - 36, y], [x - 36, y - 74], [x - 26, y - 86], [x + 26, y - 86], [x + 36, y - 74], [x + 36, y], [x - 36, y]], "ink", 2);
    p.box(x - 30, y - 102, 60, 14);
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < (r % 2 ? 4 : 5); i++) p.oval(x - 28 + i * 14 + (r % 2 ? 7 : 0), y - 8 - r * 13, 6, (i + r) % 2 ? "orange" : undefined, "ink", 6, 3);
    }
    p.say("100 inside", [x, y + 26], 18);
    [62, 88, 150, 71, 134].forEach((n, i) => {
      t.person(130 + i * 39, y, 62);
      p.say(String(n), [130 + i * 39, y - 74], 20);
    });
    p.path([[116, y + 9], [116, y + 17], [300, y + 17], [300, y + 9]], "ink", 1.8);
    p.say("average", [350, y - 32], 18, "red");
    p.say("101", [350, y + 2], 32, "red");
  },
  // one tiny photo, made of blocks, and the ten trays it could go in
  "cifar-10": (p) => {
    const art = ["..........", ".#......#.", ".##....##.", ".########.", ".#o####o#.", ".########.", ".###oo###.", "..######..", "...####...", ".........."];
    const [x, y, c] = [14, 42, 13];
    art.forEach((r, i) => [...r].forEach((s, j) => {
      if (s !== ".") p.fill(corners(x + j * c + 0.5, y + i * c + 0.5, c - 1, c - 1), s === "o" ? "ink" : "orange", s === "o" ? 2.2 : 3.4, s === "o" ? 1.8 : 1.3);
    }));
    for (let i = 1; i < 10; i++) {
      p.line([x, y + i * c], [x + 10 * c, y + i * c], "soft", 0.9);
      p.line([x + i * c, y], [x + i * c, y + 10 * c], "soft", 0.9);
    }
    p.box(x, y, 10 * c, 10 * c);
    const names = ["plane", "car", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"];
    names.forEach((n, i) => {
      const [a, b] = [212 + Math.floor(i / 5) * 92, 14 + (i % 5) * 38];
      if (n === "cat") p.fill(corners(a + 1, b + 1, 82, 27), "blue", 6);
      p.path([[a - 3, b], [a, b + 28], [a + 84, b + 28], [a + 87, b]], "ink", 1.9);
      p.say(n, [a + 42, b + 20], 18);
    });
    p.arrow([152, 116], [202, 138], "blue", 3.6, 14);
  },
  // one photo of a flower, seen through a small, a medium and a large window at once
  "inception-network": (p) => {
    // k: 0 the middle of the flower, 1 the petals too, 2 the stalk and the leaf as well
    const flower = (x: number, y: number, r: number, k: number) => {
      p.oval(x, y, r * 0.38, "orange", "ink", r * 0.38, 3.5);
      if (k) for (let i = 0; i < 6; i++) p.oval(x + Math.cos(i * 1.047 + 0.52) * r * 0.72, y + Math.sin(i * 1.047 + 0.52) * r * 0.72, r * 0.32);
      if (k < 2) return;
      p.curve([[x, y + r * 1.04], [x + r * 0.05, y + r * 1.8], [x - r * 0.03, y + r * 2.7]], "ink", 2);
      p.curve([[x, y + r * 2.1], [x + r * 0.5, y + r * 1.5], [x + r * 1.05, y + r * 1.5], [x + r * 0.65, y + r * 2], [x, y + r * 2.1]], "ink", 1.7);
    };
    p.box(13, 12, 147, 192);
    flower(85, 84, 36, 2);
    p.box(68, 67, 34, 34, undefined, "blue");
    p.box(43, 42, 84, 84, undefined, "blue");
    p.box(24, 26, 122, 164, undefined, "blue");
    p.arrow([168, 74], [226, 33], "ink", 2, 10);
    p.arrow([168, 96], [218, 88], "ink", 2, 10);
    p.arrow([168, 122], [214, 154], "ink", 2, 10);
    const see = (y: number, w: number, h: number, r: number, dy: number, k: number, s: string) => {
      p.box(264 - w / 2, y, w, h, undefined, "blue");
      flower(264, y + dy, r, k);
      p.say(s, [312, y + h / 2 + 7], 20, "ink", "start");
    };
    see(16, 36, 34, 32, 17, 0, "small");
    see(60, 56, 54, 24, 27, 1, "medium");
    see(124, 68, 84, 19, 26, 2, "large");
  },
  // a pianist takes up the organ: the first three things stay, and one new thing goes on top
  "transfer-learning": (p) => {
    ["keeping time", "reading music", "both hands"].forEach((s, i) => {
      p.box(126, 148 - i * 36, 148, 31);
      p.say(s, [200, 170 - i * 36], 20);
    });
    p.box(126, 30, 148, 36, "blue", undefined, 6);
    p.say("feet on pedals", [200, 54], 19);
    const keys = (x: number, y: number, n: number) => {
      p.box(x, y, n * 9, 18);
      for (let i = 1; i < n; i++) p.line([x + i * 9, y], [x + i * 9, y + 18], "ink", 1.1);
      for (let i = 1; i < n; i++) if (i % 7 && i % 7 !== 3) p.line([x + i * 9, y + 1], [x + i * 9, y + 10], "ink", 4.2);
    };
    // the piano
    p.path([[17, 116], [17, 76], [93, 76], [93, 116]], "ink", 1.8);
    p.path([[38, 114], [38, 92], [54, 95], [54, 114]], "ink", 1.5);
    p.path([[54, 95], [71, 92], [71, 114]], "ink", 1.5);
    keys(10, 116, 10);
    p.path([[17, 134], [17, 176], [93, 176], [93, 134]], "ink", 1.8);
    p.say("piano", [55, 202], 20);
    // the organ
    [38, 54, 70, 54, 38].forEach((h, i) => {
      const x = 307 + i * 16.5;
      p.box(x, 112 - h, 11, h);
      p.line([x + 2, 101], [x + 9, 101], "ink", 2);
    });
    keys(300, 116, 10);
    p.path([[307, 134], [307, 160], [383, 160], [383, 134]], "ink", 1.8);
    for (let i = 0; i < 6; i++) p.line([316 + i * 11.6, 160], [314 + i * 12.4, 177], "blue", 3.4);
    p.say("organ", [345, 202], 20);
  },
  // a leaf with spots goes through a stack: the lower layers are locked, the top ones are open to change
  "fine-tuning-images": (p, t) => {
    const [x, y, s] = [62, 92, 142];
    const at = (a: number, b: number): Pt => [x + a * s, y + b * s];
    p.curve([at(0, -0.52), at(0.2, -0.36), at(0.34, -0.1), at(0.31, 0.16), at(0.15, 0.36), at(0, 0.44), at(-0.15, 0.36), at(-0.31, 0.16), at(-0.34, -0.1), at(-0.2, -0.36), at(0, -0.52)], "ink", 2);
    p.line(at(0, -0.42), at(0, 0.7), "ink", 2);
    for (const b of [-0.18, 0.02, 0.22]) for (const k of [1, -1]) p.line(at(0, b + 0.1), at(0.24 * k, b - 0.06), "ink", 1.3);
    for (const [a, b] of [[-0.15, -0.12], [0.13, -0.24], [0.16, 0.1], [-0.13, 0.22]]) p.oval(...at(a, b), 0.06 * s, "red", "red", 0.06 * s, 2.4);
    p.arrow([119, 98], [144, 98], "ink", 2.4, 11);
    ["edges", "textures", "shapes", "leaf spots"].forEach((n, i) => {
      const b = 150 - i * 42;
      p.box(152, b, 164, 37, i > 1 ? "blue" : undefined, undefined, 7);
      p.say(n, [164, b + 25], 20, "ink", "start");
      t.lock(291, b + 27, 23, i > 1);
    });
    p.arrow([322, 98], [342, 98], "ink", 2.4, 10);
    p.say("sick", [369, 105], 22, "red");
  },
  // two small stickers on a stop sign, and the car reads something else
  "adversarial-examples": (p, t) => {
    const [x, y, r] = [310, 80, 68];
    const side = Array.from({ length: 8 }, (_, i): Pt => [x + Math.cos((i + 0.5) * Math.PI / 4) * r, y + Math.sin((i + 0.5) * Math.PI / 4) * r]);
    const stickers = [corners(x - 34, y - 45, 34, 18), corners(x + 2, y + 25, 34, 18)];
    p.fill([...side, side[0], ...stickers.flatMap((s) => [...s, s[0], side[0]])], "red", 6, 1.4); // red all over, but for the stickers
    p.path([...side, side[0]], "ink", 2.4);
    p.line([x - 4, y + 64], [x - 4, 204], "ink", 2);
    p.line([x + 4, y + 64], [x + 4, 204], "ink", 2);
    p.say("STOP", [x, y + 13], 38);
    for (const s of stickers) {
      p.fill(s, "blue", 3.2, 1.6);
      p.path([...s, s[0]], "ink", 2);
    }
    p.line([10, 204], [390, 204], "soft", 1.8);
    t.car(96, 203, 124);
    t.bubble(16, 50, 172, 54, "left");
    p.say("speed 45", [102, 87], 29);
  },
  // a goalkeeper: the hardest shot goes in at first, and after enough practice it doesn't
  "adversarial-training": (p) => {
    const goal = (x: number) => {
      for (let i = 1; i < 9; i++) p.line([x + i * 20, 20], [x + i * 20, 136], "soft", 0.8);
      for (let i = 1; i < 6; i++) p.line([x, 18 + i * 20], [x + 180, 18 + i * 20], "soft", 0.8);
      p.path([[x, 138], [x, 18], [x + 180, 18], [x + 180, 138]], "ink", 3);
    };
    goal(12);
    goal(208);
    figure(p, [66, 62], [66, 72], [66, 102], { legs: [[[58, 120], [55, 138]], [[74, 120], [77, 138]]], arms: [[[49, 82], [41, 70]], [[83, 82], [91, 70]]] }, 9.5);
    p.swing([118, 158], [168, 52], 16, "red", 3.4, 13);
    ball(p, 174, 34, 11);
    figure(p, [333, 68], [324, 78], [298, 98], { legs: [[[280, 104], [262, 116]], [[290, 118], [272, 132]]], arms: [[[330, 54], [356, 42]], [[346, 78], [364, 50]]] }, 9.5);
    ball(p, 368, 36, 11);
    p.swing([336, 158], [374, 58], 12, "soft", 2.4, 11);
    p.say("first day", [102, 182], 21);
    p.say("after practice", [298, 182], 21);
  },
  // the same photo of a dog twice: with its face covered, the answer falls
  "what-a-network-sees": (p) => {
    [22, 222].forEach((x, i) => {
      p.box(x, 14, 156, 134);
      dog(p, x + 78, 80, 122, i === 1);
    });
    p.fill(corners(270, 46, 60, 74), "soft", 2.6, 2.2);
    p.box(270, 46, 60, 74, undefined, "ink");
    p.say("dog 95%", [100, 180], 24);
    p.say("dog 12%", [300, 180], 24, "red");
  },
  // a cloud, and the rabbit somebody sees in it, drawn in a bit more each time
  "deep-dream": (p, t) => {
    // the same puffs of cloud, with ears that grow
    const puffs = (x: number, y: number, s: number, ear: number, fill?: Pen) => {
      const a = (cx: number, cy: number, r: number, from: number, to: number, ry = r) => t.arc(x + cx * s, y + cy * s, r * s, from * Math.PI, to * Math.PI, ry * s, 10);
      const pts = [
        ...a(-37, 8, 9, 0.6, 1.5),
        ...a(-14, -2, 25, 1.12, 1.66),
        ...a(9, -22 - 22 * ear, 8, 0.86, 2.1, 6 + 16 * ear),
        ...a(27, -22 - 20 * ear, 8, 0.92, 2.16, 6 + 15 * ear),
        ...a(27, -10, 17, 1.72, 2.36),
        ...a(18, 20, 10, 1.86, 2.6),
        ...a(-18, 20, 12, 0.32, 0.92),
      ];
      if (fill) p.fill(pts, fill, 6.5);
      p.curve([...pts, pts[0]], "ink", 2);
      return (cx: number, cy: number): Pt => [x + cx * s, y + cy * s];
    };
    const y = 96;
    puffs(62, y, 1.14, 0.12);
    const b = puffs(200, y, 1.14, 0.55);
    p.oval(...b(31, -14), 3, "ink", "ink", 3, 2);
    const c = puffs(337, y, 1.14, 1, "blue");
    p.oval(...c(31, -14), 3.4, "ink", "ink", 3.4, 2);
    p.oval(...c(44, -8), 2.6, "ink", "ink", 2.2, 2);
    p.curve([c(43, -4), c(39, 0), c(35, -1)], "ink", 1.7);
    p.line(c(36, -5), c(24, -7), "ink", 1.2);
    p.line(c(36, -3), c(24, -1), "ink", 1.2);
    p.curve([c(-26, 22), c(-30, 8), c(-18, 0), c(-6, 8), c(-6, 22)], "ink", 1.8);
    p.line(c(9, -58), c(10, -34), "ink", 1.5);
    p.line(c(27, -54), c(27, -32), "ink", 1.5);
    p.arrow([118, y], [142, y], "ink", 2.4, 11);
    p.arrow([256, y], [280, y], "ink", 2.4, 11);
    p.say("a cloud", [62, 160], 21);
    p.say("ears?", [200, 160], 21);
    p.say("a rabbit", [337, 160], 21);
  },
  // the photo's house, painted in the painting's swirls
  "style-transfer": (p, t) => {
    const [y, w] = [16, 110];
    const wave = (a: Pt, b: Pt, pen: Pen, size = 2.6, w = 1.8, long = 24) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(dx, dy);
      const n = Math.round(l / 2.2);
      p.curve(Array.from({ length: n + 1 }, (_, i): Pt => { const k = i / n; const o = Math.sin(k * Math.round(l / long) * 6.283) * size; return [a[0] + dx * k - (dy / l) * o, a[1] + dy * k + (dx / l) * o]; }), pen, w);
    };
    for (const x of [10, 145, 280]) p.box(x, y, w, w);
    t.house(58, y + 98, 58);
    p.oval(98, y + 24, 9);
    p.line([12, y + 98], [118, y + 98], "ink", 1.8);
    p.say("+", [132, y + 65], 26);
    p.say("=", [268, y + 65], 26);
    swirl(p, 178, y + 36, 24, "blue", 2.6);
    swirl(p, 226, y + 62, 22, "blue", 2.4, -1);
    swirl(p, 232, y + 20, 12, "orange", 2);
    swirl(p, 170, y + 80, 15, "orange", 2, -1);
    for (const b of [94, 103]) wave([148, y + b], [252, y + b], "blue");
    swirl(p, 303, y + 26, 18, "blue", 2.4);
    swirl(p, 341, y + 19, 12, "blue", 2, -1);
    swirl(p, 374, y + 27, 12, "orange", 2.4);
    wave([293, y + 63], [330, y + 38], "ink", 2, 2.2, 17);
    wave([330, y + 38], [367, y + 63], "ink", 2, 2.2, 17);
    wave([300, y + 62], [360, y + 62], "ink", 1.5, 1.8, 17);
    for (const a of [301, 359]) wave([a, y + 63], [a, y + 97], "ink", 2, 2.1, 17);
    for (const a of [324, 337]) wave([a, y + 78], [a, y + 97], "ink", 1.2, 1.7, 17);
    p.line([324, y + 78], [337, y + 78], "ink", 1.7);
    for (const b of [99, 106]) wave([284, y + b], [386, y + b], "blue");
    p.say("photo", [64, y + w + 26], 20);
    p.say("painting", [200, y + w + 26], 20);
    p.say("both", [336, y + w + 26], 20);
  },
  // four frames of somebody and a chair: one way they sit down, the other way they stand up
  "video-classification": (p) => {
    const [x, y, w, h] = [16, 48, 92, 116];
    p.line([x, y], [x + 4 * w, y], "ink", 2);
    p.line([x, y + h], [x + 4 * w, y + h], "ink", 2);
    for (let i = 0; i <= 4; i++) p.line([x + i * w, y], [x + i * w, y + h], "ink", 1.8);
    for (let i = 0; i < 16; i++) for (const b of [y + 4, y + h - 10]) p.box(x + 7 + i * 23, b, 9, 6, undefined, "soft");
    const poses: Pt[][] = [
      [[34, -73], [34, -63], [34, -36], [33, -18], [33, 0], [31, -44]],
      [[28, -67], [31, -58], [40, -35], [30, -20], [33, 0], [24, -40]],
      [[37, -65], [40, -55], [49, -31], [32, -25], [33, 0], [30, -34]],
      [[53, -66], [53, -56], [52, -29], [32, -28], [33, 0], [38, -32]],
    ];
    poses.forEach((q, i) => {
      const at = ([a, b]: Pt): Pt => [x + i * w + a, y + 101 + b];
      p.path([at([68, -58]), at([66, -25]), at([42, -25]), at([42, 0])], "ink", 1.8);
      p.line(at([66, -25]), at([68, 0]), "ink", 1.8);
      figure(p, at(q[0]), at(q[1]), at(q[2]), { legs: [[at(q[3]), at(q[4])]], arms: [[at(q[5])]] }, 8.5, "blue");
    });
    p.say("sitting down", [x, 32], 20, "ink", "start");
    p.arrow([146, 26], [x + 4 * w, 26], "ink", 3, 13);
    p.say("standing up", [x + 4 * w, 194], 20, "red", "end");
    p.arrow([264, 188], [x, 188], "red", 3, 13);
  },
};
