import { corners, dice, type Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Draw } from ".";
import type { Things } from "./things";

// Words, networks and the models built from them: each picture is the example its lesson is taught with.

/** a filled dot, for a head in a crowd or a wheel's hub */
const dot = (p: Pad, x: number, y: number, r = 3.5, pen: Pen = "ink") => p.line([x - 0.3, y], [x + 0.3, y], pen, r * 2);
/** an outline drawn once round, and hatched if it's given a colour */
const shape = (p: Pad, pts: Pt[], fill?: Pen, pen: Pen = "ink", w = 1.8, gap = 5.5) => {
  if (fill) p.fill(pts, fill, gap);
  p.path([...pts, pts[0]], pen, w);
};
const blob = (p: Pad, pts: Pt[], fill?: Pen, pen: Pen = "ink", w = 1.8, gap = 5.5) => {
  if (fill) p.fill(pts, fill, gap);
  p.curve([...pts, pts[0], pts[1]], pen, w);
};

/** a dog running to the right, `w` long; `x, y` is the ground under its middle */
const dog = (p: Pad, x: number, y: number, w = 100, fill?: Pen, flip = false) => {
  const s = w / 112;
  const at = (a: number, b: number): Pt => [x + a * s * (flip ? -1 : 1), y + b * s];
  const body = [at(-38, -40), at(-14, -42), at(12, -42), at(24, -54), at(34, -62), at(44, -58), at(57, -53), at(57, -46), at(44, -43), at(36, -36), at(30, -24), at(16, -20), at(-8, -25), at(-26, -21), at(-39, -26)];
  if (fill) p.fill(body, fill, 5);
  p.curve([...body, body[0], body[1]], "ink", 1.9);
  p.curve([at(-38, -38), at(-50, -46), at(-56, -60)], "ink", 2.4);
  p.fill([at(29, -60), at(20, -52), at(19, -40), at(27, -42), at(33, -56)], "ink", 2.2, 1.6);
  dot(p, ...at(42, -53), 1.8 * s + 0.5);
  dot(p, ...at(57, -51), 2.6 * s + 0.6);
  p.path([at(26, -24), at(38, -14), at(50, -10)], "ink", 2.3);
  p.path([at(20, -22), at(27, -10), at(38, -2)], "ink", 2.3);
  p.path([at(-34, -24), at(-40, -12), at(-54, -8)], "ink", 2.3);
  p.path([at(-26, -22), at(-26, -10), at(-40, -1)], "ink", 2.3);
};

/** a baker's oven with something in it */
const oven = (p: Pad, x: number, y: number, w = 86, h = 116) => {
  p.box(x, y, w, h);
  p.line([x, y + 24], [x + w, y + 24], "ink", 1.6);
  for (const k of [0.25, 0.5, 0.75]) p.oval(x + w * k, y + 12, 4.5);
  p.box(x + 11, y + 36, w - 22, h - 54, "orange", "ink", 5);
  p.line([x + 20, y + 31], [x + w - 20, y + 31], "ink", 2.4);
};
/** three buns on a tray, the tray's middle at x */
const tray = (p: Pad, t: Things, x: number, y: number, fill?: Pen, pen: Pen = "ink") => {
  p.path([[x - 29, y - 5], [x - 25, y], [x + 25, y], [x + 29, y - 5]], pen, 2);
  for (const k of [-16, 0, 16]) {
    const bun = t.arc(x + k, y - 3, 8, Math.PI, Math.PI * 2, 10, 8);
    if (fill) p.fill(bun, fill, 3.6);
    p.curve(bun, pen, 1.7);
  }
};

/** a frying pan from the side, its handle to the right */
const pan = (p: Pad, x: number, y: number, w = 46, fill?: Pen) => {
  const h = w * 0.24;
  shape(p, [[x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w * 0.4, y], [x - w * 0.4, y]], "ink", "ink", 1.8, 3);
  if (fill) p.oval(x - w * 0.04, y - h - w * 0.09, w * 0.3, fill, "ink", w * 0.1, 3.6);
  p.line([x + w * 0.5, y - h + 1], [x + w * 0.9, y - h - w * 0.12], "ink", 2.8);
};
/** a cake from the side: pale and flat, all right, burnt, or the good one */
const cake = (p: Pad, x: number, y: number, w: number, how: "pale" | "fair" | "burnt" | "best") => {
  const h = w * (how === "pale" ? 0.24 : how === "best" ? 0.6 : 0.44);
  const top = [[x - w / 2, y - h * 0.7], [x - w * 0.3, y - h], [x, y - h * 1.12], [x + w * 0.3, y - h], [x + w / 2, y - h * 0.7]] as Pt[];
  const pts: Pt[] = [[x - w * 0.42, y], ...top, [x + w * 0.42, y]];
  if (how === "burnt") p.fill(pts, "ink", 2.4, 1.7);
  if (how === "best") {
    p.fill(pts, "orange", 5);
    p.curve([[x - w * 0.47, y - h * 0.62], [x - w * 0.3, y - h * 0.42], [x - w * 0.15, y - h * 0.66], [x, y - h * 0.44], [x + w * 0.16, y - h * 0.66], [x + w * 0.32, y - h * 0.42], [x + w * 0.47, y - h * 0.62]], "ink", 1.8);
    p.oval(x, y - h * 1.12 - 5, 5, "red");
  }
  const pen = how === "pale" ? "soft" : "ink";
  p.path([top[4], pts[6], pts[0], top[0]], pen, 1.8);
  p.curve(top, pen, 1.8);
  p.line([x - w * 0.62, y + 2], [x + w * 0.62, y + 2], pen, 1.6);
  if (how === "burnt") for (const k of [-7, 6]) p.curve([[x + k, y - h - 7], [x + k - 4, y - h - 13], [x + k + 2, y - h - 19]], "soft", 1.6);
};
const cone = (p: Pad, t: Things, x: number, y: number) => {
  shape(p, [[x - 13, y - 26], [x + 13, y - 26], [x, y + 8]], undefined);
  p.line([x - 7, y - 25], [x + 6, y - 8], "ink", 1.2);
  p.line([x + 7, y - 25], [x - 6, y - 8], "ink", 1.2);
  const ball = t.arc(x, y - 28, 16, Math.PI * 0.95, Math.PI * 2.05, 18, 10);
  p.fill(ball, "orange", 4.5);
  p.curve(ball, "ink", 1.8);
};

/** a row of books standing on a shelf at y, `h` tall at most */
const books = (p: Pad, x: number, y: number, w: number, h: number, seed: number, fill?: Pen, pen: Pen = "ink") => {
  const roll = dice(seed);
  let a = x;
  const pts: Pt[] = [];
  while (a < x + w - 9) {
    const wide = Math.min(8 + roll() * 7, x + w - a);
    const top = y - h * (0.7 + roll() * 0.3);
    pts.push([a, y], [a, top], [a + wide, top], [a + wide, y]);
    a += wide;
  }
  if (fill) p.fill([[x, y], [x, y - h * 0.8], [a, y - h * 0.8], [a, y]], fill, 6);
  p.path(pts, pen, 1.5);
};
/** an open book seen from the front, its spine at x */
const openBook = (p: Pad, x: number, y: number, w: number, fill?: Pen) => {
  const h = w * 0.62;
  const side = (k: number): Pt[] => [[x, y], [x + k * w * 0.26, y - 7], [x + k * w * 0.5, y - 2], [x + k * w * 0.5, y - h - 2], [x + k * w * 0.26, y - h - 7], [x, y - h]];
  for (const k of [-1, 1]) {
    if (fill) p.fill(side(k), fill, 7);
    p.path([...side(k), [x, y]], "ink", 1.8);
    for (let i = 0; i < 3; i++) p.line([x + k * w * 0.1, y - h * 0.76 + i * h * 0.22], [x + k * w * 0.41, y - h * 0.8 + i * h * 0.22], "soft", 1.5);
  }
};
/** a train engine and a carriage from the side */
const train = (p: Pad, x: number, y: number, w = 84) => {
  const s = w / 84;
  const at = (a: number, b: number): Pt => [x + a * s, y + b * s];
  shape(p, [at(-42, -8), at(-42, -30), at(-4, -30), at(-4, -8)], undefined);
  for (const a of [-37, -21]) p.box(...at(a, -26), 11 * s, 9 * s, "blue", undefined, 4);
  p.line(at(-4, -12), at(2, -12), "ink", 2.2);
  shape(p, [at(2, -8), at(2, -36), at(18, -36), at(18, -24), at(40, -24), at(42, -8)], undefined);
  p.path([at(31, -24), at(30, -36), at(37, -36), at(36, -24)], "ink", 1.7);
  for (const a of [-33, -13, 10, 24, 36]) p.oval(...at(a, -5), 4.6 * s, "ink", "ink", 4.6 * s, 2.6);
};
/** somebody standing with both hands where you want them */
const man = (p: Pad, x: number, y: number, h: number, hands: [Pt, Pt]) => {
  const r = h * 0.14;
  p.oval(x, y - h + r, r);
  p.line([x, y - h + 2 * r], [x, y - h * 0.38], "ink", 2);
  p.line([x, y - h * 0.38], [x - h * 0.15, y], "ink", 2);
  p.line([x, y - h * 0.38], [x + h * 0.15, y], "ink", 2);
  for (const q of hands) p.line([x, y - h * 0.62], q, "ink", 2);
};
/** a doctor in a white coat, with a stethoscope */
const doctor = (p: Pad, x: number, y: number, on: boolean) => {
  const pen: Pen = on ? "ink" : "soft";
  p.oval(x, y - 60, 9, undefined, pen);
  shape(p, [[x - 10, y - 48], [x + 10, y - 48], [x + 12, y - 15], [x - 12, y - 15]], on ? "blue" : undefined, pen, 1.8, 5);
  p.path([[x - 10, y - 47], [x - 17, y - 36], [x - 16, y - 24]], pen, 1.9);
  p.path([[x + 10, y - 47], [x + 17, y - 36], [x + 16, y - 24]], pen, 1.9);
  p.line([x - 5, y - 15], [x - 5, y], pen, 2);
  p.line([x + 5, y - 15], [x + 5, y], pen, 2);
  p.curve([[x - 5, y - 48], [x - 4, y - 37], [x, y - 34], [x + 4, y - 37], [x + 5, y - 48]], pen, 1.6);
  dot(p, x, y - 30, 2.8, pen);
};
/** open scissors, their tips to the left at x */
const scissors = (p: Pad, x: number, y: number, w = 40) => {
  p.line([x, y - w * 0.12], [x + w * 0.66, y + w * 0.13], "ink", 2.4);
  p.line([x, y + w * 0.12], [x + w * 0.66, y - w * 0.13], "ink", 2.4);
  p.oval(x + w * 0.83, y + w * 0.2, w * 0.17, undefined, "ink", w * 0.13);
  p.oval(x + w * 0.83, y - w * 0.2, w * 0.17, undefined, "ink", w * 0.13);
};
/** a wooden doll that would open round the middle */
const doll = (p: Pad, x: number, y: number, h: number, fill?: Pen) => {
  const at = (a: number, b: number): Pt => [x + a * h, y - b * h];
  const half: [number, number][] = [[0.17, 0], [0.26, 0.12], [0.28, 0.3], [0.24, 0.5], [0.17, 0.62], [0.185, 0.76], [0.16, 0.9], [0.08, 0.985]];
  const out: Pt[] = [...half.map(([a, b]) => at(a, b)), at(0, 1), ...half.slice().reverse().map(([a, b]) => at(-a, b))];
  if (fill) p.fill([at(0.27, 0.36), at(0.28, 0.3), at(0.26, 0.12), at(0.17, 0), at(-0.17, 0), at(-0.26, 0.12), at(-0.28, 0.3), at(-0.27, 0.36)], fill, Math.max(3, h * 0.045));
  p.curve(out, "ink", h > 60 ? 1.9 : 1.6);
  p.line(at(-0.17, 0), at(0.17, 0), "ink", 1.7);
  p.line(at(-0.27, 0.37), at(0.27, 0.37), "ink", 1.5);
  p.oval(x, y - h * 0.78, h * 0.115, undefined, "ink", h * 0.12);
  if (h < 50) return;
  dot(p, ...at(-0.045, 0.8), h * 0.012 + 0.5);
  dot(p, ...at(0.045, 0.8), h * 0.012 + 0.5);
  p.curve([at(-0.04, 0.735), at(0, 0.718), at(0.04, 0.735)], "ink", 1.5);
};

export const LANGUAGE: Record<string, Draw> = {
  // a sports car with two people in it, and a bus with fifty
  "gpu-or-cpu": (p, t) => {
    p.say("2 people,", [14, 54], 23, "ink", "start");
    p.say("quickly", [14, 82], 23, "ink", "start");
    for (const [y, a] of [[52, 176], [66, 160], [80, 182]]) p.line([a, y], [a + 44, y], "soft", 2);
    const [x, y] = [308, 92];
    const at = (a: number, b: number): Pt => [x + a, y + b];
    for (const a of [-34, -10]) p.oval(x + a, y - 45, 9);
    shape(p, [at(-70, -12), at(-70, -32), at(-46, -36), at(14, -36), at(48, -30), at(72, -18), at(72, -9)], "orange");
    p.line(at(18, -36), at(7, -55), "ink", 2.2);
    for (const a of [-42, 44]) {
      p.fill(t.arc(x + a, y - 11, 11, 0, Math.PI * 2), "ink", 2.4, 1.4);
      p.oval(x + a, y - 11, 11.5);
    }
    p.line([232, 93], [390, 93], "soft", 1.5);
    p.say("50 people,", [14, 160], 23, "ink", "start");
    p.say("all at once", [14, 188], 23, "ink", "start");
    const [bx, by, bw] = [150, 116, 232];
    p.box(bx, by, bw, 78);
    for (let i = 0; i < 5; i++) {
      const wx = bx + 6 + i * 40;
      p.box(wx, by + 8, 36, 36, undefined, "ink");
      for (let k = 0; k < 10; k++) dot(p, wx + (k < 5 ? 5 : 5.6) + (k % 5) * 6.4, by + (k < 5 ? 20 : 32) + ((k * 7) % 3), 3, "blue");
    }
    p.path([[bx + 207, by + 8], [bx + bw, by + 8]], "ink", 1.6);
    p.path([[bx + 207, by + 8], [bx + 207, by + 44], [bx + bw, by + 44]], "ink", 1.6);
    p.oval(bx + bw - 7, by + 60, 4, "orange");
    for (const a of [44, 186]) {
      p.fill(t.arc(bx + a, by + 79, 13, 0, Math.PI * 2), "ink", 2.4, 1.4);
      p.oval(bx + a, by + 79, 13.5);
    }
    p.line([134, 209], [390, 209], "soft", 1.5);
  },
  // a store cupboard, a belt and an oven: the next tray is ready before the last one's baked
  "feeding-data": (p, t) => {
    p.box(12, 22, 84, 168);
    for (let i = 1; i < 4; i++) p.line([12, 22 + i * 42], [96, 22 + i * 42], "ink", 1.6);
    for (let i = 0; i < 4; i++) tray(p, t, 54, 58 + i * 42, undefined, "ink");
    p.say("storeroom", [54, 210], 18);
    // the belt
    p.curve([...t.arc(118, 168, 10, Math.PI / 2, Math.PI * 1.5), ...t.arc(276, 168, 10, -Math.PI / 2, Math.PI / 2), [118, 178]], "ink", 1.9);
    for (let i = 0; i < 6; i++) p.oval(120 + i * 31, 168, 4.5, undefined, "soft");
    tray(p, t, 146, 156);
    tray(p, t, 248, 156, "blue");
    p.arrow([176, 128], [218, 128], "ink", 2.2);
    p.say("the next tray", [226, 84], 19, "blue");
    p.say("is waiting", [226, 107], 19, "blue");
    oven(p, 302, 74);
    tray(p, t, 345, 162);
    p.say("always busy", [340, 210], 18);
  },
  // the whole recipe written down before any cooking, and cooking line by line
  "tensorflow-1-and-2": (p) => {
    const lines = ["chop", "fry", "serve"];
    const list = (x: number) => {
      p.path([[x, 12], [x + 74, 12], [x + 74, 146], [x, 146], [x, 12]], "ink", 1.7);
      lines.forEach((w, i) => p.say(w, [x + 37, 44 + i * 42], 20));
    };
    list(12);
    p.arrow([94, 79], [124, 79], "ink", 2.6);
    pan(p, 156, 94, 50, "orange");
    p.say("write it all,", [92, 178], 19);
    p.say("then cook", [92, 202], 19);
    p.line([204, 12], [204, 204], "soft", 1.4);
    list(222);
    lines.forEach((_, i) => p.arrow([302, 38 + i * 42], [326, 38 + i * 42], "blue", 2.2));
    // chopped carrot, a pan, a plate
    for (let i = 0; i < 4; i++) p.oval(340 + i * 13, 38, 6, "orange", "ink", 8, 4);
    pan(p, 356, 88, 38, "orange");
    p.oval(360, 122, 25, undefined, "ink", 10);
    p.oval(360, 121, 13, "orange", "ink", 5, 4);
    p.say("cook each line", [306, 178], 19, "blue");
    p.say("as you read it", [306, 202], 19, "blue");
  },
  // nine cakes baked at different heats and for different times: pale, burnt, and one just right
  "hyperparameter-search": (p) => {
    p.arrow([40, 184], [388, 184], "ink", 1.9);
    p.arrow([40, 184], [40, 14], "ink", 1.9);
    p.say("hotter oven", [334, 206], 18);
    p.say("longer", [50, 26], 18, "ink", "start");
    const pale: Pt[] = [[84, 164], [92, 100], [166, 160]];
    const fair: Pt[] = [[158, 62], [286, 156]];
    const burnt: Pt[] = [[292, 52], [350, 88], [352, 150]];
    pale.forEach(([x, y]) => cake(p, x, y, 40, "pale"));
    fair.forEach(([x, y]) => cake(p, x, y, 40, "fair"));
    burnt.forEach(([x, y]) => cake(p, x, y, 40, "burnt"));
    cake(p, 226, 118, 54, "best");
    p.oval(226, 97, 43, undefined, "red", 38);
    p.say("best", [226, 50], 21, "red");
  },
  // a hotel review with a number under each word that says something
  "sentiment-analysis": (p, t) => {
    t.bubble(12, 14, 376, 48);
    const say = (w: string, x: number, pen: Pen = "ink") => p.say(w, [x, 45], 20, pen, "start");
    say("Lovely", 21, "blue");
    say("room,", 86);
    say("noisy", 143, "red");
    say("street,", 198);
    say("very", 271);
    say("clean.", 317, "blue");
    ([[50, "+2", "blue"], [167, "−1", "red"], [343, "+1", "blue"]] as [number, string, Pen][]).forEach(([x, n, pen]) => {
      p.arrow([x, 72], [x, 96], "ink", 1.8);
      p.box(x - 27, 102, 54, 38, pen, undefined, 7);
      p.say(n, [x, 129], 24);
    });
    p.say("+", [108, 129], 24);
    p.say("+", [255, 129], 24);
    p.say("=", [66, 194], 26);
    p.say("+2", [108, 196], 34, "blue");
    p.say("so it’s a good review", [152, 193], 22, "ink", "start");
  },
  // one sentence in English and Spanish: two of the lines between the words cross
  "machine-translation": (p) => {
    const top: [string, number][] = [["I", 36], ["like", 118], ["green", 232], ["tea", 344]];
    const low: [string, number][] = [["Me", 36], ["gusta", 118], ["el", 184], ["té", 232], ["verde", 344]];
    top.forEach(([w, x], i) => p.say(w, [x, 48], 29, i > 1 ? "blue" : "ink"));
    low.forEach(([w, x], i) => p.say(w, [x, 186], 29, i > 2 ? "blue" : i === 2 ? "soft" : "ink"));
    p.line([36, 62], [36, 154], "ink", 2);
    p.line([118, 62], [118, 154], "ink", 2);
    p.line([238, 62], [338, 154], "blue", 3.4);
    p.line([338, 62], [238, 154], "blue", 3.4);
  },
  // a photo of a dog on a beach, said aloud to somebody who can't see it
  "image-captioning": (p, t) => {
    const [x, y, w, h] = [12, 26, 178, 136];
    p.box(x, y, w, h);
    p.oval(x + 34, y + 28, 11, "orange");
    p.line([x + 2, y + 54], [x + w - 2, y + 54], "ink", 1.6);
    for (const [a, b] of [[14, 66], [70, 64], [128, 68]]) p.curve([[x + a, y + b], [x + a + 10, y + b - 4], [x + a + 20, y + b], [x + a + 30, y + b - 4]], "blue", 1.7);
    p.curve([[x + 2, y + 84], [x + 60, y + 78], [x + 120, y + 84], [x + w - 2, y + 78]], "ink", 1.6);
    dog(p, x + 90, y + 126, 100, "orange");
    p.arrow([200, 94], [228, 94], "ink", 2.6);
    t.bubble(240, 22, 148, 74);
    p.say("a dog runs", [314, 54], 22);
    p.say("on a beach", [314, 82], 22);
    const [px, py] = [330, 206];
    t.person(px, py, 84, "ink", [px - 20, py - 46]);
    p.fill(corners(px - 10, py - 76, 20, 6), "ink", 2, 1.8);
    p.line([px - 20, py - 46], [px - 39, py - 15], "ink", 2.4);
    p.line([px - 39, py - 15], [px - 48, py], "red", 2.8);
  },
  // ice creams sold each day, and a guess for next week that fans out
  "time-series-forecasting": (p, t) => {
    p.line([14, 186], [390, 186], "ink", 1.9);
    const sold = [128, 118, 126, 104, 112, 92, 100, 112, 96, 84, 94, 76, 88, 100, 82];
    const pts = sold.map((v, i): Pt => [22 + i * 14.6, v + 10]);
    const [nx, ny] = pts[pts.length - 1];
    const fan = (k: number) => Array.from({ length: 9 }, (_, i): Pt => [nx + (i * (382 - nx)) / 8, ny - 8 * (i / 8) + k * 66 * (i / 8) ** 0.75]);
    p.fill([...fan(-1), ...fan(1).reverse()], "blue", 7);
    p.curve(fan(-1), "blue", 1.8);
    p.curve(fan(1), "blue", 1.8);
    p.curve(fan(0), "blue", 2.6);
    p.curve(pts, "ink", 2.4);
    for (const q of pts) dot(p, q[0], q[1], 2.6);
    p.line([nx, 40], [nx, 186], "soft", 1.6);
    p.say("today", [nx, 32], 19);
    p.say("ice creams sold", [106, 208], 19);
    p.say("next week’s guess", [306, 208], 19, "blue");
    cone(p, t, 44, 70);
  },
  // a program playing a catching game: it sees the screen and the score, and it can go left or right
  "learning-to-play-a-game": (p, t) => {
    p.box(12, 14, 178, 150);
    p.line([78, 164], [70, 190], "ink", 2);
    p.line([124, 164], [132, 190], "ink", 2);
    p.line([54, 191], [148, 191], "ink", 2);
    p.say("score 3", [24, 42], 21, "ink", "start");
    p.oval(134, 88, 9, "orange");
    for (const y of [40, 54, 68]) p.line([134, y], [134, y + 5], "soft", 2);
    p.box(74, 136, 46, 12, "blue", undefined, 4);
    p.arrow([126, 142], [150, 142], "blue", 2.4);
    p.arrow([68, 142], [44, 142], "blue", 2.4);
    t.robot(350, 190, 118);
    p.arrow([200, 74], [308, 92], "ink", 2.4, 11);
    p.say("what it sees", [258, 62], 18);
    p.arrow([304, 142], [200, 142], "blue", 2.4, 11);
    p.say("left or right", [252, 172], 18, "blue");
  },
  // a map where things that are alike sit together: fruit in one corner, vehicles in the other
  embeddings: (p, t) => {
    p.oval(100, 80, 90, undefined, "soft", 68);
    p.oval(292, 134, 97, undefined, "soft", 76);
    p.oval(56, 60, 16, "orange", "ink", 15);
    p.curve([[56, 47], [58, 40], [63, 35]], "ink", 2);
    p.say("apple", [56, 97], 18);
    blob(p, [[88, 102], [79, 111], [78, 123], [87, 132], [99, 132], [108, 123], [107, 111], [98, 102], [98, 94], [93, 91], [88, 94]], "orange", "ink", 1.8, 5);
    p.curve([[93, 91], [94, 83]], "ink", 2);
    p.say("pear", [135, 124], 18);
    // the banana: two curves that meet at both ends
    const out: Pt[] = [[104, 38], [108, 52], [120, 63], [136, 66], [152, 60], [162, 46]];
    const inn: Pt[] = [[162, 46], [156, 43], [142, 48], [128, 47], [116, 40], [112, 33], [104, 38]];
    p.fill([...out, ...inn], "orange", 5);
    p.curve(out, "ink", 1.9);
    p.curve(inn, "ink", 1.9);
    p.line([108, 36], [106, 27], "ink", 3);
    p.say("banana", [142, 88], 18);
    p.box(224, 90, 68, 32, "blue");
    for (let i = 0; i < 4; i++) p.box(229 + i * 15.5, 96, 11.5, 10);
    for (const a of [239, 278]) p.oval(a, 123, 6.5, "ink", "ink", 6.5, 2.6);
    p.say("bus", [258, 147], 18);
    t.car(338, 127, 58, "blue");
    p.say("car", [340, 147], 18);
    train(p, 274, 192, 78);
    p.say("train", [340, 185], 18);
  },
  // at a library desk: what you ask for, the labels on the shelves, and the book you're handed
  "self-attention-by-hand": (p, t) => {
    t.bubble(10, 12, 116, 58);
    p.say("a book on", [68, 36], 19);
    p.say("cooking?", [68, 59], 19);
    t.person(34, 182, 90, "ink", [56, 122]);
    const [x, w] = [158, 122];
    ["history", "cooking", "travel"].forEach((label, i) => {
      const y = 14 + i * 58;
      const hit = i === 1;
      books(p, x + 6, y + 30, w - 12, 26, 11 + i, hit ? "blue" : undefined, hit ? "ink" : "soft");
      p.box(x + 16, y + 33, w - 32, 22, hit ? "blue" : undefined, "ink", 7);
      p.say(label, [x + w / 2, y + 49.5], 17, hit ? "ink" : "soft");
    });
    p.path([[x, 10], [x, 188], [x + w, 188], [x + w, 10], [x, 10]], "ink", 1.8);
    for (let i = 1; i < 3; i++) p.line([x, 12 + i * 58 + 1], [x + w, 12 + i * 58 + 1], "ink", 1.6);
    p.arrow([78, 112], [166, 116], "blue", 3.2, 12);
    p.arrow([286, 104], [314, 104], "blue", 3.2, 12);
    openBook(p, 354, 122, 66, "blue");
    p.say("question", [62, 210], 19);
    p.say("label", [x + w / 2, 210], 19);
    p.say("contents", [350, 210], 19);
  },
  // three people read one contract, each with their own marker
  "multi-head-attention": (p, t) => {
    const lines: [string, number][] = [["Ana Silva rents", 48], ["a flat to Tom Lee", 84], ["for 900 a month", 120], ["from 1 May.", 156]];
    p.fill(corners(24, 31, 79, 24), "blue", 5, 2);
    p.fill(corners(116, 67, 74, 24), "blue", 5, 2);
    p.fill(corners(57, 103, 122, 24), "orange", 5, 2);
    p.fill(corners(73, 139, 50, 24), "green", 5, 2);
    p.path([[12, 12], [190, 12], [208, 30], [208, 188], [12, 188], [12, 12]], "ink", 1.8);
    p.path([[190, 12], [190, 30], [208, 30]], "ink", 1.5);
    lines.forEach(([w, y]) => p.say(w, [26, y], 19, "ink", "start"));
    ([["names", 66, "blue", [214, 60]], ["prices", 134, "orange", [214, 117]], ["dates", 202, "green", [214, 152]]] as [string, number, Pen, Pt][]).forEach(([w, y, pen, to]) => {
      t.person(284, y, 56, "ink", [266, y - 34]);
      p.arrow([264, y - 34], to, pen, 3.4, 11);
      p.say(w, [312, y - 20], 21, pen, "start");
    });
  },
  // the same three words twice, with numbered tickets: who bites whom depends on the numbers
  "positional-encoding": (p) => {
    const row = (y: number, words: string[]) =>
      words.forEach((w, i) => {
        const x = 12 + i * 82;
        p.box(x, y, 72, 38, w === "dog" ? "blue" : undefined, undefined, 7);
        p.say(w, [x + 36, y + 26], 22);
        p.oval(x + 36, y - 14, 12, undefined, "red");
        p.say(String(i + 1), [x + 36, y - 8], 18, "red");
      });
    row(44, ["dog", "bites", "man"]);
    row(154, ["man", "bites", "dog"]);
    // the dog has the man by the leg
    dog(p, 304, 92, 86, "blue");
    man(p, 366, 92, 72, [[354, 32], [384, 38]]);
    // the man has his teeth in the dog
    man(p, 281, 202, 68, [[303, 170], [298, 178]]);
    p.path([[293, 141], [286, 146], [292, 151]], "ink", 1.8);
    dog(p, 341, 202, 90, "blue");
  },
  // a meeting, then everybody at their own desk, twelve times over; what you came in with goes round each
  "transformer-block": (p) => {
    const half = (x: number, y: number) => {
      p.oval(x, y - 30, 8.5);
      p.curve([[x - 13, y], [x - 11, y - 14], [x, y - 19], [x + 11, y - 14], [x + 13, y]], "ink", 1.8);
    };
    p.box(12, 38, 160, 112);
    for (let i = 0; i < 4; i++) half(38 + i * 36, 118);
    p.box(24, 118, 136, 12, "blue", undefined, 5);
    p.line([36, 130], [36, 144], "ink", 1.8);
    p.line([148, 130], [148, 144], "ink", 1.8);
    p.arrow([180, 100], [206, 100], "ink", 2.6);
    p.box(214, 38, 172, 112);
    for (let i = 0; i < 4; i++) {
      const x = 238 + i * 41.5;
      half(x, 118);
      p.box(x - 15, 118, 30, 10, "blue", undefined, 5);
      p.line([x - 11, 128], [x - 11, 144], "ink", 1.8);
      p.line([x + 11, 128], [x + 11, 144], "ink", 1.8);
    }
    p.say("meet", [92, 64], 21);
    p.say("work alone", [300, 64], 21);
    for (const [a, b] of [[20, 164], [222, 378]]) {
      p.curve([[a, 32], [a + 8, 18], [a + 26, 13], [(a + b) / 2, 12], [b - 26, 13], [b - 8, 19], [b, 30]], "soft", 1.9);
      p.arrow([b - 3, 25], [b, 33], "soft", 1.9, 8);
    }
    p.curve([[300, 156], [296, 180], [270, 188], [200, 189], [130, 188], [100, 180], [94, 162]], "red", 2.6);
    p.arrow([95, 174], [93, 156], "red", 2.6, 11);
    p.say("× 12", [198, 180], 27, "red");
  },
  // letters go into a machine with three parts, and pets' names come out on tags
  "tiny-gpt": (p) => {
    ([["o", 22, 66], ["a", 52, 50], ["m", 30, 104], ["L", 68, 88], ["u", 22, 146], ["n", 52, 134], ["i", 74, 124], ["x", 50, 172]] as [string, number, number][]).forEach(([w, x, y]) => p.say(w, [x, y], 28));
    p.arrow([84, 110], [110, 110], "ink", 2.6);
    p.path([[118, 30], [262, 30], [262, 190], [118, 190], [118, 30]], "ink", 2.4);
    ["look it up", "mix, twice", "pick one"].forEach((w, i) => {
      p.box(128, 41 + i * 50, 124, 36, "blue", undefined, 7);
      p.say(w, [190, 65 + i * 50], 20);
      if (i) p.arrow([190, 28 + i * 50], [190, 40 + i * 50], "ink", 2, 7);
    });
    p.arrow([270, 110], [296, 110], "ink", 2.6);
    p.say("pets’ names", [339, 24], 18);
    ["Milo", "Luna", "Bixo"].forEach((w, i) => {
      const [x, y] = [302, 36 + i * 54];
      p.path([[x + 14, y], [x + 82, y], [x + 82, y + 42], [x + 14, y + 42], [x, y + 21], [x + 14, y]], "ink", 1.8);
      p.oval(x + 13, y + 21, 3.5);
      p.say(w, [x + 50, y + 29], 23);
    });
  },
  // a whole library going into one head
  pretraining: (p) => {
    const [x, y, w] = [12, 14, 206];
    for (let i = 0; i < 4; i++) {
      books(p, x + 5, y + 44 + i * 45, w - 10, 36, 3 + i * 5, i % 2 ? undefined : undefined);
      p.line([x, y + 45 + i * 45], [x + w, y + 45 + i * 45], "ink", 1.8);
    }
    p.path([[x, y + 182], [x, y], [x + w, y], [x + w, y + 182]], "ink", 2);
    p.arrow([228, 92], [276, 92], "blue", 4.6, 16);
    const face: Pt[] = [[318, 194], [322, 166], [300, 150], [290, 118], [294, 80], [316, 54], [346, 46], [374, 58], [386, 82], [384, 98], [391, 116], [383, 122], [384, 134], [379, 140], [377, 154], [366, 160], [354, 160], [354, 194]];
    p.fill(face.slice(1, 11), "blue", 7);
    p.curve(face, "ink", 2.2);
    p.curve([[362, 100], [369, 97], [376, 100]], "ink", 2.4);
    p.curve([[330, 104], [324, 98], [316, 104], [318, 118], [326, 126], [332, 120]], "ink", 2);
  },
  // a staircase drawn to scale: every step down is the same height, and the next one takes ten times as long to reach
  "scaling-laws": (p, t) => {
    const [y0, drop] = [44, 46];
    const xs = [48, 51, 81, 381];
    p.path([[12, y0], [xs[0], y0], [xs[0], y0 + drop], [xs[1], y0 + drop], [xs[1], y0 + 2 * drop], [xs[2], y0 + 2 * drop], [xs[2], y0 + 3 * drop], [xs[3], y0 + 3 * drop]], "ink", 2.6);
    p.fill([[xs[2], y0 + 3 * drop + 2], [xs[3], y0 + 3 * drop + 2], [xs[3], y0 + 3 * drop + 26], [xs[2], y0 + 3 * drop + 26]], "blue", 6);
    p.fill([[xs[1], y0 + 2 * drop + 2], [xs[2] - 2, y0 + 2 * drop + 2], [xs[2] - 2, y0 + 2 * drop + 26], [xs[1], y0 + 2 * drop + 26]], "blue", 6);
    [60, 63, 93].forEach((x, i) => p.arrow([x, y0 + 5 + i * drop], [x, y0 - 5 + (i + 1) * drop], "red", 2.6, 8));
    p.say("fewer mistakes", [60, 36], 20, "red", "start");
    p.say("10 hours", [76, 76], 20, "ink", "start");
    p.say("100 hours", [106, 122], 20, "ink", "start");
    p.say("1,000 hours of practice", [142, 170], 20, "ink", "start");
    p.swing([162, 70], [206, 102], 16, "blue", 2.4);
    p.say("× 10", [210, 86], 23, "blue", "start");
    p.swing([204, 116], [258, 150], 16, "blue", 2.4);
    p.say("× 10", [264, 132], 23, "blue", "start");
    t.person(26, y0, 32);
  },
  // the same van twice, full both times: sixteen short parcels or four long ones
  "batch-size-and-sequence-length": (p, t) => {
    const van = (x: number, many: number) => {
      p.box(x, 34, 124, 110);
      for (let i = 0; i < 4; i++) for (let j = 0; j < many; j++) p.box(x + 7 + (j * 110) / many, 42 + i * 24.5, 110 / many - 1, 23, "blue", undefined, 6.5);
      p.path([[x + 124, 66], [x + 148, 66], [x + 166, 100], [x + 170, 144], [x + 124, 144]], "ink", 1.9);
      p.path([[x + 130, 74], [x + 144, 74], [x + 157, 100], [x + 130, 100], [x + 130, 74]], "ink", 1.5);
      for (const a of [32, 140]) {
        p.fill(t.arc(x + a, 146, 13, 0, Math.PI * 2), "ink", 2.4, 1.4);
        p.oval(x + a, 146, 13.5);
      }
    };
    van(12, 4);
    van(214, 1);
    p.say("16 short", [84, 188], 23);
    p.say("4 long", [286, 188], 23);
    p.say("the same van, full both times", [200, 20], 18, "soft");
  },
  // two price tags: a long number on a long one, a short number on half the paper
  "mixed-precision": (p, t) => {
    const tag = (x: number, y: number, w: number, h: number, fill?: Pen) => {
      shape(p, [[x, y + h / 2], [x + 18, y], [x + w, y], [x + w, y + h], [x + 18, y + h]], fill, "ink", 1.9, 7);
      p.oval(x + 18, y + h / 2, 4);
    };
    tag(14, 20, 366, 62);
    p.say("3.14", [50, 67], 46, "ink", "start");
    p.say("159265", [139, 67], 46, "soft", "start");
    tag(14, 112, 183, 62, "blue");
    p.say("3.14", [50, 159], 46, "ink", "start");
    p.line([197, 86], [197, 206], "soft", 1.6);
    p.say("half the paper", [106, 200], 20, "blue");
    p.say("the same bill", [296, 200], 20);
    t.coin(262, 150, 16);
    t.coin(296, 150, 16);
    t.coin(330, 150, 16);
  },
  // a hospital desk that sends one patient to two doctors out of eight
  "mixture-of-experts": (p, t) => {
    t.person(110, 104, 78);
    p.arrow([130, 72], [156, 72], "ink", 2.4);
    p.oval(200, 28, 10.5);
    p.curve([[182, 62], [185, 47], [200, 41], [215, 47], [218, 62]], "ink", 1.9);
    p.box(166, 62, 68, 42);
    p.line([200, 72], [200, 94], "red", 4.4);
    p.line([189, 83], [211, 83], "red", 4.4);
    for (let i = 0; i < 8; i++) doctor(p, 32 + i * 48, 210, i === 2 || i === 5);
    p.arrow([178, 110], [136, 136], "blue", 3.4, 12);
    p.arrow([222, 110], [264, 136], "blue", 3.4, 12);
    p.say("2 of 8", [292, 82], 28, "blue");
  },
  // a small sudoku done in pencil: fill in, check, rub out, again
  "tiny-recursive-models": (p) => {
    const [x, y, c] = [14, 20, 43];
    const given: [number, number, string][] = [[0, 0, "1"], [0, 3, "4"], [1, 1, "4"], [2, 0, "2"], [2, 3, "3"], [3, 1, "3"], [3, 2, "2"]];
    const pencil: [number, number, string][] = [[0, 1, "2"], [0, 2, "3"], [1, 0, "3"], [2, 1, "1"]];
    for (let i = 0; i <= 4; i++) {
      p.line([x, y + i * c], [x + 4 * c, y + i * c], "ink", i % 2 ? 1.2 : 2.6);
      p.line([x + i * c, y], [x + i * c, y + 4 * c], "ink", i % 2 ? 1.2 : 2.6);
    }
    const put = ([i, j, n]: [number, number, string], pen: Pen) => p.say(n, [x + (j + 0.5) * c, y + (i + 0.5) * c + 9], 27, pen);
    given.forEach((g) => put(g, "ink"));
    pencil.forEach((g) => put(g, "blue"));
    put([2, 2, "1"], "red");
    p.line([x + 2 * c + 9, y + 3 * c - 9], [x + 3 * c - 9, y + 2 * c + 9], "red", 2.4);
    p.say("fill in", [294, 40], 23, "blue");
    p.say("check", [350, 128], 23);
    p.say("rub out", [246, 196], 23, "red");
    p.swing([334, 42], [354, 102], 16, "ink", 2.6, 11);
    p.swing([346, 140], [292, 192], 14, "ink", 2.6, 11);
    p.swing([242, 172], [262, 50], 26, "ink", 2.6, 11);
    // the pencil
    shape(p, [[268, 142], [272, 128], [300, 87], [309, 93], [281, 134]], "orange", "ink", 1.8, 4);
    p.line([272, 128], [281, 134], "ink", 1.5);
    dot(p, 269.5, 139.5, 1.8);
  },
  // a building with 128 windows and one lit, and the hall that's always lit
  "inside-llama-4": (p) => {
    const [x, y, cx, cy] = [12, 28, 15.4, 16.6];
    const wide = 16 * cx;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) if (i !== 4 || j !== 10) p.line([x + (j + 0.5) * cx - 1.5, y + (i + 0.5) * cy], [x + (j + 0.5) * cx + 1.5, y + (i + 0.5) * cy], "soft", 7);
    p.path([[x, 202], [x, y - 10], [x + wide, y - 10], [x + wide, 202]], "ink", 2.4);
    const w: Pt = [x + 10.5 * cx, y + 4.5 * cy];
    p.fill(corners(w[0] - 8, w[1] - 8, 16, 16), "orange", 2.6, 2.2);
    p.box(w[0] - 8, w[1] - 8, 16, 16);
    p.line([x, 164], [x + wide, 164], "ink", 1.7);
    p.box(x + 6.4 * cx, 171, 3.2 * cx, 31, "orange", undefined, 3);
    p.line([x + 8 * cx, 171], [x + 8 * cx, 202], "ink", 1.6);
    p.line([10, 203], [388, 203], "ink", 1.9);
    p.say("128 rooms", [328, 48], 20);
    p.say("one light on", [331, 109], 20);
    p.arrow([268, 103], [w[0] + 14, w[1]], "red", 2.8, 11);
    p.say("and the hall", [331, 192], 20);
    p.arrow([268, 186], [x + 9.6 * cx + 9, 187], "red", 2.8, 11);
  },
  // one long bill, cut in four places
  "inside-deepseek-v3": (p) => {
    const [x, w] = [14, 178];
    const zig = Array.from({ length: 12 }, (_, i): Pt => [x + w - (i * w) / 11, i % 2 ? 210 : 202]);
    p.path([[x, 202], [x, 10], [x + w, 10], [x + w, 202], ...zig], "ink", 1.8);
    p.say("the bill", [x + w / 2, 32], 19, "soft");
    const rows: [string, string][] = [["experts", "1 in 18 works"], ["memory", "71 times less"], ["numbers", "half as long"], ["writing", "2 words at once"]];
    rows.forEach(([a, b], i) => {
      const y = 66 + i * 40;
      p.say(a, [x + 14, y - 9], 20, "ink", "start");
      for (let k = 0; k < 11; k++) p.line([x + 4 + k * 16, y], [x + 12 + k * 16, y], "red", 1.8);
      scissors(p, x + w - 8, y, 42);
      p.say(b, [314, y + 6], 19, "blue");
    });
  },
  // eight nesting dolls whose sizes are those of the eight models: a doll with twice the room is twice the model
  "inside-qwen-3": (p) => {
    const sizes = [0.6, 1.7, 4, 8, 14, 30, 32, 235];
    let x = 14;
    sizes.forEach((v, i) => {
      const h = 28.5 * Math.cbrt(v);
      const w = h * 0.56;
      doll(p, x + w / 2, 184, h, i === 7 || !i ? "blue" : undefined);
      if (i === 0) p.say("0.6B", [x + w / 2 + 7, 207], 18);
      if (i === 3) p.say("8B", [x + w / 2, 207], 18);
      if (i === 7) p.say("235B", [x + w / 2, 207], 18);
      x += w + (i > 4 ? 7 : 6.5);
    });
  },
  // a page of room sizes, and the floor plan they give
  "reading-a-models-design": (p) => {
    p.path([[12, 14], [134, 14], [152, 32], [152, 190], [12, 190], [12, 14]], "ink", 1.8);
    p.path([[134, 14], [134, 32], [152, 32]], "ink", 1.5);
    const rooms: [string, number, number, number, number][] = [["living", 0, 0, 5, 4], ["kitchen", 5, 0, 3, 4], ["bed", 0, 4, 5, 3], ["bath", 5, 4, 3, 3]];
    p.fill(corners(19, 42, 126, 28), "blue", 7);
    p.arrow([162, 104], [190, 104], "ink", 2.8, 12);
    const [x, y, c] = [201, 16, 23.4];
    rooms.forEach(([name, a, b, w, h], i) => {
      p.say(name, [23, 63 + i * 36], 18, "ink", "start");
      p.say(`${w} × ${h}`, [144, 63 + i * 36], 18, "ink", "end");
      if (!i) p.fill(corners(x + a * c, y + b * c, w * c, h * c), "blue", 7);
      p.say(name, [x + (a + w / 2) * c + (i === 1 ? 2 : 0), y + (b + h / 2) * c + 6 - (i === 1 ? 16 : 0)], 17);
    });
    p.path([[x, y], [x + 8 * c, y], [x + 8 * c, y + 7 * c], [x, y + 7 * c], [x, y]], "ink", 3);
    p.line([x + 5 * c, y], [x + 5 * c, y + 2.4 * c], "ink", 2.6);
    p.line([x + 5 * c, y + 3.4 * c], [x + 5 * c, y + 5 * c], "ink", 2.6);
    p.line([x + 5 * c, y + 6 * c], [x + 5 * c, y + 7 * c], "ink", 2.6);
    p.line([x, y + 4 * c], [x + 3.4 * c, y + 4 * c], "ink", 2.6);
    p.line([x + 4.4 * c, y + 4 * c], [x + 8 * c, y + 4 * c], "ink", 2.6);
  },
  // finding a shop: look up its number, knock, carry the parcel home, open it
  "url-to-page": (p, t) => {
    // the address book, with its letters down the side
    p.path([[12, 40], [84, 40], [84, 138], [12, 138], [12, 40]], "ink", 1.9);
    p.line([21, 40], [21, 138], "ink", 1.5);
    for (let i = 0; i < 4; i++) p.path([[84, 46 + i * 22], [92, 49 + i * 22], [92, 61 + i * 22], [84, 64 + i * 22]], "ink", 1.5);
    p.say("shop", [53, 78], 20);
    p.say("12", [53, 112], 27, "blue");
    p.arrow([100, 92], [122, 92], "ink", 2.6);
    p.box(132, 22, 60, 116, "blue", undefined, 7);
    p.say("12", [162, 58], 27);
    p.oval(181, 86, 3.6, "ink");
    p.arrow([200, 92], [222, 92], "ink", 2.6);
    t.person(248, 138, 96, "ink", [272, 98]);
    p.box(258, 74, 40, 34, "orange");
    p.line([278, 74], [278, 108], "ink", 1.6);
    p.arrow([304, 92], [320, 92], "ink", 2.6);
    p.path([[328, 34], [390, 34], [390, 138], [328, 138], [328, 34]], "ink", 1.9);
    t.photo(335, 42, 48, 38);
    for (let i = 0; i < 4; i++) p.line([336, 92 + i * 11], [i === 3 ? 364 : 382, 92 + i * 11], "soft", 1.8);
    ["look it up", "knock", "carry home", "open it"].forEach((w, i) => p.say(w, [[52, 158, 252, 358][i], 172], 18));
  },
  // a counter: somebody asks, and somebody hands it over
  "http-basics": (p, t) => {
    t.bubble(12, 14, 174, 40);
    p.say("one coffee, please", [99, 40], 18);
    t.bubble(222, 14, 166, 66, "right", "blue");
    p.say("here you are:", [305, 40], 18);
    p.say("200 OK", [305, 68], 25);
    t.person(64, 206, 124, "ink", [98, 142]);
    p.oval(330, 118, 18);
    p.curve([[300, 164], [304, 146], [330, 137], [356, 146], [360, 164]], "ink", 1.9);
    p.box(150, 164, 236, 42);
    t.cup(200, 163, 34, "orange");
    p.line([304, 149], [224, 152], "ink", 2);
  },
};
