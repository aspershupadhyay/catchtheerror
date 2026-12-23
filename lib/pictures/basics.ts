import { corners, round, type Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Draw } from ".";

// How a model works, from guessing the next word to the numbers inside it. Each picture is the example its lesson is taught with.

/** a box with rounded corners, as points */
const rounded = (x: number, y: number, w: number, h: number, r: number): Pt[] => {
  const turn = (cx: number, cy: number, from: number): Pt[] => Array.from({ length: 5 }, (_, i) => [cx + Math.cos(from + (i / 4) * (Math.PI / 2)) * r, cy + Math.sin(from + (i / 4) * (Math.PI / 2)) * r]);
  return [...turn(x + w - r, y + r, -Math.PI / 2), ...turn(x + w - r, y + h - r, 0), ...turn(x + r, y + h - r, Math.PI / 2), ...turn(x + r, y + r, Math.PI)];
};
/** the points of a slice of a circle, angles in degrees, 0 at three o'clock and going round like a clock */
const slice = (cx: number, cy: number, r: number, from: number, to: number): Pt[] => {
  const k = Math.max(3, Math.round(Math.abs(to - from) / 8));
  return [[cx, cy], ...Array.from({ length: k + 1 }, (_, i): Pt => at(cx, cy, r, from + ((to - from) * i) / k))];
};
const at = (cx: number, cy: number, r: number, deg: number): Pt => [cx + Math.cos((deg * Math.PI) / 180) * r, cy + Math.sin((deg * Math.PI) / 180) * r];
/** the way a thrown ball goes from a to b, `up` above the straight line */
const throwTo = (a: Pt, b: Pt, up: number, k = 16): Pt[] => Array.from({ length: k + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / k, a[1] + ((b[1] - a[1]) * i) / k - up * 4 * (i / k) * (1 - i / k)]);
/** a head and shoulders */
const bust = (p: Pad, x: number, y: number, s = 1, fill?: Pen) => {
  p.oval(x, y - 24 * s, 9 * s, fill, "ink", 10 * s);
  const body: Pt[] = [[x - 19 * s, y + 10 * s], [x - 17 * s, y - 4 * s], [x - 8 * s, y - 11 * s], [x + 8 * s, y - 11 * s], [x + 17 * s, y - 4 * s], [x + 19 * s, y + 10 * s]];
  if (fill) p.fill(body, fill, 5);
  p.curve(body, "ink", 1.9);
  p.line(body[0], body[5], "ink", 1.7);
};

/** a tree in 7 by 7 squares, how dark each one is from 0 to 9: its strongest layer, the strongest 2, the strongest 3, and all 4 */
const TREE = [
  ["1566651", "2899982", "2899982", "2899982", "0222220", "0222220", "2999992"],
  ["0369630", "2899982", "2899982", "2899982", "0027200", "0027200", "5996995"],
  ["0369630", "0899980", "0899980", "0899980", "0018100", "0018100", "9999999"],
  ["0099900", "0999990", "0999990", "0999990", "0009000", "0009000", "9999999"],
];

export const BASICS: Record<string, Draw> = {
  // a phone lying on its side: what you've typed, three words it offers with their chances, and the one that's picked
  "next-token-prediction": (p) => {
    const shape = rounded(12, 12, 376, 196, 24);
    p.curve([...shape, shape[0]], "ink", 2.2);
    p.oval(26, 110, 3.5, "ink", "ink", 3.5, 2);
    p.say("See you at the", [50, 60], 25, "ink", "start");
    p.say("airport", [243, 60], 25, "blue", "start");
    p.line([48, 74], [352, 74], "soft", 1.5);
    const offers: [string, string][] = [["airport", "41%"], ["station", "27%"], ["weekend", "9%"]];
    offers.forEach(([w, c], i) => {
      const x = 48 + i * 104;
      p.box(x, 86, 96, 50, i ? undefined : "blue");
      p.say(w, [x + 48, 108], 20);
      p.say(c, [x + 48, 129], 18);
    });
    for (let i = 0; i < 10; i++) p.box(48 + i * 30.6, 148, 25, 20, undefined, "soft");
    [[0, 40], [46, 40], [92, 122], [220, 40], [266, 38]].forEach(([x, w]) => p.box(48 + x, 175, w, 20, undefined, "soft"));
  },
  // a prize wheel with slices as big as the chances, and the pointer on pasta
  sampling: (p) => {
    const [cx, cy, r] = [118, 111, 94];
    p.fill(slice(cx, cy, r - 2, -62, 46), "blue", 7);
    p.oval(cx, cy, r, undefined, "ink");
    for (const a of [-62, 46, 82]) p.line([cx, cy], at(cx, cy, r, a), "ink", 2);
    for (let a = 10; a < 370; a += 36) p.line(at(cx, cy, r, a), at(cx, cy, r + 7, a), "ink", 2.4);
    p.oval(cx, cy, 6, "ink", "ink", 6, 2.4);
    p.say("pizza", [66, 92], 22);
    p.say("60%", [66, 118], 22);
    p.say("pasta", [168, 98], 21);
    p.say("30%", [170, 122], 20);
    p.say("soup", [143, 172], 16);
    p.say("10%", [148, 190], 15);
    // the pointer
    const tip: Pt[] = [[cx + r - 6, cy], [cx + r + 28, cy - 14], [cx + r + 28, cy + 14]];
    p.fill(tip, "red", 2.6, 1.6);
    p.path([...tip, tip[0]], "red", 2);
    p.arrow([250, 111], [280, 111], "ink", 2.2);
    // a bowl of pasta
    p.curve([[294, 112], [302, 140], [322, 154], [350, 154], [370, 140], [378, 112]], "ink", 2);
    p.line([290, 112], [382, 112], "ink", 2.2);
    for (const [a, b, h] of [[298, 340, 17], [312, 362, 25], [330, 374, 17], [306, 328, 27], [342, 366, 28], [322, 352, 12]]) p.curve([[a, 110], [a + (b - a) * 0.18, 110 - h * 0.8], [(a + b) / 2, 110 - h], [b - (b - a) * 0.18, 110 - h * 0.8], [b, 110]], "orange", 2.2);
    p.say("pasta", [336, 66], 25);
  },
  // a chat that got too long: the frame holds the newest messages, and the first one has slid out
  "context-windows": (p, t) => {
    t.bubble(48, 12, 122, 34, "left");
    p.say("no nuts!", [109, 36], 22, "red");
    p.box(26, 62, 348, 148, undefined, "blue");
    p.box(29, 65, 342, 142, undefined, "blue");
    t.bubble(226, 76, 128, 30, "right");
    p.say("Mushroom pie?", [290, 97], 18);
    t.bubble(48, 117, 190, 30, "left");
    p.say("Yes! And dessert?", [143, 138], 20);
    t.bubble(208, 159, 146, 30, "right");
    p.say("Walnut cake", [281, 180], 20);
  },
  // ten days that looked like today, and it rained on three of them
  probability: (p, t) => {
    const rain = [2, 5, 6];
    for (let i = 0; i < 10; i++) {
      const x = 27 + i * 38.4;
      p.box(x - 16.5, 18, 33, 60, undefined, "ink");
      p.line([x - 16, 29], [x + 16, 29], "ink", 1.5);
      if (rain.includes(i)) {
        t.cloud(x, 55, 30);
        for (const d of [-6, 1, 8]) p.line([x + d, 60], [x + d - 3, 71], "blue", 2.6);
        p.line([x, 86], [200 + (i - 4.3) * 9, 120], "blue", 2);
      } else t.sun(x, 54, 6.8);
    }
    p.say("3 in 10", [200, 160], 42, "blue");
  },
  // three restaurants' scores, and the same three as shares of one whole bar
  softmax: (p) => {
    const rows: [string, number, string, Pen | undefined][] = [["Thai", 3, "67%", "blue"], ["Greek", 2, "24%", undefined], ["Grill", 1, "9%", undefined]];
    rows.forEach(([name, s, , fill], i) => {
      const y = 40 + i * 52;
      p.say(name, [66, y + 25], 19, "ink", "end");
      p.box(76, y, s * 34, 36, fill);
      p.say(String(s), [76 + s * 34 + 14, y + 26], 22);
    });
    p.arrow([206, 110], [244, 110], "ink", 2.4, 11);
    const [x, w] = [256, 64];
    let y = 34;
    rows.forEach(([name, , share, fill], i) => {
      const h = parseInt(share) * 1.7;
      p.box(x, y, w, h, fill);
      if (i < 2) p.say(name, [x + w / 2, y + h / 2 + 6], 18);
      p.say(share, [x + w + 12, y + h / 2 + 7 + (i === 2 ? 1 : 0)], i ? 20 : 26, "ink", "start");
      y += h;
    });
    p.say("100%", [x + w / 2, 24], 18, "soft");
  },
  // a gift in one of eight boxes: each yes or no halves what's left
  entropy: (p) => {
    const X = (i: number) => 18 + i * 33;
    const rows = [[0, 8], [4, 8], [4, 6], [5, 6]];
    rows.forEach(([from, to], r) => {
      const y = 14 + r * 50;
      for (let i = 0; i < 8; i++) {
        if (i < from || i >= to) continue;
        const last = r === 3;
        p.box(X(i), y + 10, 26, 24, last ? "blue" : undefined);
        p.box(X(i) - 2, y + 4, 30, 7);
        if (last) {
          p.line([X(i) + 13, y + 5], [X(i) + 13, y + 34], "red", 2.6);
          p.curve([[X(i) + 13, y + 4], [X(i) + 3, y - 6], [X(i) + 2, y + 2], [X(i) + 13, y + 4]], "red", 2);
          p.curve([[X(i) + 13, y + 4], [X(i) + 23, y - 6], [X(i) + 24, y + 2], [X(i) + 13, y + 4]], "red", 2);
        }
      }
      if (r < 3) {
        p.swing([292, y + 26], [292, y + 68], 14, "ink", 2);
        p.say(String(r + 1), [322, y + 54], 24);
      }
    });
    p.say("3 questions", [336, 206], 20, "red");
  },
  // a café's day: what it expected against what happened, and the gap it pays for
  "kl-divergence": (p, t) => {
    const base = 160;
    const H = (n: number) => n * 1.5;
    const pair = (x: number, was: number, gap: string) => {
      p.box(x, base - H(50), 44, H(50), undefined, "soft");
      p.say("50", [x + 22, base - 12], 20, "soft");
      p.box(x + 50, base - H(was), 44, H(was), "blue");
      p.say(String(was), [x + 72, base - (was > 20 ? 12 : 22)], 20);
      const [a, b] = [base - H(Math.max(50, was)), base - H(Math.min(50, was))];
      p.arrow([x + 105, (a + b) / 2], [x + 105, a + 1], "red", 2.4);
      p.arrow([x + 105, (a + b) / 2], [x + 105, b - 1], "red", 2.4);
      p.say("40", [x + 115, (a + b) / 2 - 2], 21, "red", "start");
      p.say(gap, [x + 115, (a + b) / 2 + 19], 18, "red", "start");
    };
    p.line([10, base], [390, base], "ink", 1.8);
    pair(14, 90, "short");
    pair(204, 10, "left over");
    p.box(206, 22, 15, 15, undefined, "soft");
    p.say("expected", [230, 36], 18, "soft", "start");
    p.box(206, 46, 15, 15, "blue", undefined, 4);
    p.say("happened", [230, 60], 18, "ink", "start");
    t.cup(60, 208, 32);
    // a cold drink with a straw
    p.path([[236, 176], [268, 176], [263, 209], [241, 209], [236, 176]], "ink", 1.7);
    p.line([238, 186], [266, 186], "ink", 1.4);
    p.line([250, 204], [263, 167], "ink", 2);
  },
  // an app said 20 minutes and it took 30: the red slice is how wrong it was
  loss: (p) => {
    const face = (cx: number, until: number) => {
      const cy = 114;
      p.fill(slice(cx, cy, 62, -90, 30), "blue", 7);
      if (until > 20) p.fill(slice(cx, cy, 62, 30, 90), "red", 4.5, 1.5);
      p.oval(cx, cy, 66);
      for (let i = 0; i < 12; i++) p.line(at(cx, cy, 57, i * 30), at(cx, cy, 64, i * 30), "ink", 1.6);
      p.line([cx, cy], at(cx, cy, 62, -90), "ink", 1.8);
      p.line([cx, cy], at(cx, cy, 62, -90 + until * 6), "ink", 3.4);
      p.oval(cx, cy, 4, "ink", "ink", 4, 2);
    };
    face(78, 20);
    face(228, 30);
    p.say("said 20 min", [78, 32], 21);
    p.say("took 30 min", [228, 32], 21);
    // the dinner it was about
    p.box(320, 50, 46, 60, "orange", undefined, 7);
    p.path([[366, 50], [380, 42], [380, 101], [366, 110]], "ink", 1.8);
    p.path([[320, 50], [334, 42], [380, 42]], "ink", 1.8);
    p.curve([[332, 50], [333, 34], [343, 29], [353, 34], [354, 50]], "ink", 1.9);
    p.say("10 off", [349, 166], 27, "red");
    p.swing([302, 162], [264, 152], -8, "red", 2.4);
  },
  // a square garden made a little bigger: two thin strips, each as long as the garden is wide
  "derivative-rules": (p) => {
    const [x, y, s, d] = [42, 34, 142, 17];
    p.box(x, y, s, s);
    p.box(x + s + 3, y, d, s, "blue", undefined, 5);
    p.box(x, y + s + 3, s, d, "blue", undefined, 5);
    p.box(x + s + 3, y + s + 3, d, d, undefined, "soft");
    for (const [a, b] of [[72, 86], [154, 86], [72, 162], [154, 162]]) {
      // a tulip
      const cup: Pt[] = [[a - 9, b - 34], [a - 4, b - 27], [a, b - 36], [a + 4, b - 27], [a + 9, b - 34], [a + 9, b - 22], [a + 4, b - 16], [a - 4, b - 16], [a - 9, b - 22]];
      p.fill(cup, "orange", 3.6);
      p.path([...cup, cup[0]], "ink", 1.5);
      p.line([a, b - 16], [a, b + 4], "ink", 1.8);
      p.curve([[a, b + 2], [a + 7, b - 2], [a + 10, b - 11]], "ink", 1.7);
      p.curve([[a, b + 2], [a - 7, b - 1], [a - 10, b - 8]], "ink", 1.7);
    }
    p.say("x", [x + s / 2 - 5, y + s / 2 + 12], 32);
    p.say("2", [x + s / 2 + 11, y + s / 2 - 2], 19);
    p.say("x", [x + s / 2, y - 9], 22);
    p.say("x", [x - 16, y + s / 2 + 6], 22);
    p.say("x", [x + s + d + 18, y + s / 2 + 6], 24, "blue");
    p.say("x", [x + s / 2, y + s + d + 22], 24, "blue");
    p.say("new", [306, 72], 22);
    p.say("x + x", [306, 108], 31, "blue");
    p.say("= 2x", [306, 152], 38);
  },
  // a bicycle: one turn of the pedals is three of the wheel, and each of those is two metres
  "chain-rule": (p) => {
    const [bx, by, fx, r] = [86, 84, 214, 44];
    p.oval(bx, by, r, undefined, "ink");
    p.oval(bx, by, r - 5, undefined, "soft");
    p.oval(fx, by, r, undefined, "ink");
    p.oval(fx, by, r - 5, undefined, "soft");
    const [crank, seat, head]: Pt[] = [[146, 88], [128, 34], [196, 34]];
    p.path([[bx, by], seat, head, crank, [bx, by]], "ink", 2.4);
    p.line(seat, crank, "ink", 2.4);
    p.path([[fx, by], head, [193, 20], [208, 16]], "ink", 2.4);
    p.oval(fx, by, 4, "ink", "ink", 4, 2.2);
    p.line(seat, [125, 24], "ink", 2.4);
    p.line([112, 23], [137, 22], "ink", 4);
    p.line([bx, by - 6], [146, 75], "blue", 2.2);
    p.line([bx, by + 6], [146, 101], "blue", 2.2);
    p.oval(crank[0], crank[1], 13, "blue", "ink", 13, 4);
    p.oval(bx, by, 5.5, "blue", "ink", 5.5, 3);
    p.line(crank, [158, 110], "ink", 2.6);
    p.line([150, 111], [167, 109], "ink", 3.2);
    p.line([12, 129], [388, 129], "ink", 1.8);
    p.say("× 6", [324, 84], 40, "red");
    p.say("1 turn", [48, 184], 21);
    p.arrow([82, 178], [142, 178], "ink", 2.2);
    p.say("× 3", [111, 166], 20, "blue");
    p.say("3 turns", [186, 184], 21);
    p.arrow([228, 178], [290, 178], "ink", 2.2);
    p.say("× 2 m", [258, 166], 20, "blue");
    p.say("6 metres", [342, 184], 21);
  },
  // a parcel ten minutes late, followed back to where the minutes were lost
  backpropagation: (p, t) => {
    const g = 132;
    p.line([10, g], [390, g], "ink", 1.7);
    // the warehouse
    p.path([[14, g], [14, 86], [36, 72], [36, 86], [58, 72], [58, 86], [80, 72], [80, g]], "ink", 1.8);
    p.box(34, g - 24, 26, 24);
    // the depot, with parcels
    p.path([[118, g], [118, 84], [150, 68], [182, 84], [182, g]], "ink", 1.8);
    p.box(130, g - 17, 18, 17, "orange", undefined, 5);
    p.box(151, g - 17, 18, 17, "orange", undefined, 5);
    p.box(141, g - 34, 18, 16, "orange", undefined, 5);
    // the courier
    p.path([[218, g - 8], [218, 88], [258, 88], [258, g - 8]], "ink", 1.8);
    p.path([[258, 100], [272, 100], [280, 114], [280, g - 8], [218, g - 8]], "ink", 1.8);
    for (const x of [232, 266]) p.oval(x, g - 6, 7, "ink", "ink", 7, 2.6);
    t.house(350, g, 58);
    ["warehouse", "depot", "courier"].forEach((w, i) => p.say(w, [[48, 150, 248][i], 154], 17));
    p.say("10 min late", [339, 155], 19, "red");
    const back: [number, number, string][] = [[336, 262, "2"], [236, 160, "5"], [138, 58, "3"]];
    back.forEach(([a, b, n]) => {
      p.swing([a, 58], [b, 58], -24, "red", 3.2, 12);
      p.say(n, [(a + b) / 2, 34], 23, "red");
    });
  },
  // a receipt that still knows how its total was made, so you can go back up from it
  "backprop-in-python": (p) => {
    const [x, w] = [36, 262];
    const zig: Pt[] = Array.from({ length: 17 }, (_, i) => [x + w - (i * w) / 16, i % 2 ? 200 : 210]);
    p.path([[x, 210], [x, 10], [x + w, 10], ...zig], "ink", 1.8);
    p.say("3 apples", [x + 18, 52], 22, "ink", "start");
    p.say("× 2", [x + 146, 52], 22);
    p.say("6", [x + w - 24, 52], 24);
    p.say("1 bread", [x + 18, 94], 22, "ink", "start");
    p.say("× 4", [x + 146, 94], 22);
    p.say("4", [x + w - 24, 94], 24);
    p.say("+", [x + w - 60, 116], 22);
    p.line([x + 16, 124], [x + w - 14, 124], "ink", 1.8);
    p.say("total", [x + 18, 164], 26, "ink", "start");
    p.say("10", [x + w - 30, 165], 30, "red");
    p.swing([x + w + 8, 158], [x + w + 8, 90], -42, "red", 3.4, 12);
    p.swing([x + w + 14, 164], [x + w + 8, 46], -104, "red", 3.4, 12);
  },
  // two taps, two things you feel, and every tap moves both
  jacobians: (p, t) => {
    const tap = (y: number, pen: Pen, name: string) => {
      const x = 48;
      p.say(name, [x - 8, y - 20], 19, pen);
      p.line([x - 23, y - 10], [x + 7, y - 10], pen, 5);
      p.line([x - 8, y + 2], [x - 8, y - 9], "ink", 2.4);
      p.line([x - 30, y - 1], [x - 30, y + 20], "ink", 2.4);
      p.path([[x - 30, y + 3], [x + 14, y + 3], [x + 22, y + 11], [x + 22, y + 26], [x + 8, y + 26], [x + 8, y + 18], [x + 4, y + 16], [x - 30, y + 16]], "ink", 2);
      for (const [a, b] of [[x + 12, y + 38], [x + 18, y + 49]]) p.oval(a, b - 2, 2.6, pen, pen, 4.4, 2);
    };
    tap(48, "red", "hot");
    tap(148, "blue", "cold");
    p.arrow([84, 58], [148, 58], "red", 2.6);
    p.arrow([84, 64], [148, 152], "red", 2.6);
    p.arrow([84, 156], [148, 68], "blue", 2.6);
    p.arrow([84, 162], [148, 162], "blue", 2.6);
    t.gauge(190, 74, 34, 0.68, "ink");
    t.gauge(190, 176, 34, 0.5, "ink");
    p.say("heat", [190, 97], 20);
    p.say("flow", [190, 199], 20);
    p.say("hot", [314, 56], 19, "red");
    p.say("cold", [364, 56], 19, "blue");
    [["+2", "−2"], ["+1", "+1"]].forEach((row, i) => {
      p.say(["heat", "flow"][i], [282, 96 + i * 50], 19, "ink", "end");
      row.forEach((v, j) => {
        p.box(289 + j * 50, 66 + i * 50, 48, 46);
        p.say(v, [313 + j * 50, 97 + i * 50], 24, j ? "blue" : "red");
      });
    });
  },
  // putting a golf ball into a dip: too soft, right, too hard
  "learning-rate": (p) => {
    const dip = (cx: number, name: string, stops: number[], pen: Pen) => {
      const P = (u: number): Pt => [cx + u * 50, 90 + 36 * (1 + Math.cos(Math.PI * u))];
      p.curve(Array.from({ length: 21 }, (_, i) => P(-1.08 + i * 0.108)), "ink", 2.2);
      p.oval(cx, 162, 8, "ink", "ink", 2.6, 2);
      p.line([cx, 161], [cx, 84], "ink", 1.8);
      p.fill([[cx, 84], [cx + 22, 92], [cx, 100]], "red", 3, 1.5);
      p.path([[cx, 84], [cx + 22, 92], [cx, 100]], "red", 1.7);
      stops.forEach((u, i) => {
        const [x, y] = P(u);
        const end = i === stops.length - 1;
        // a hop you can see gets a line, tiny ones are only the ball again and again
        if (i && stops.length < 5) {
          const [a, b] = P(stops[i - 1]);
          const hop = throwTo([a + 2, b - 12], [x - 2, y - 12], Math.min(46, (x - a) * 0.5));
          p.curve(hop, pen, 2.2);
          if (end) p.arrow(hop[14], hop[16], pen, 2.2, 10);
        }
        p.oval(x, y - 6, 5, end ? pen : undefined, i && !end ? "soft" : "ink", 5, 2.4);
      });
      p.say(name, [cx, 200], 22, pen);
    };
    dip(68, "too soft", [-1, -0.8, -0.65, -0.52, -0.4], "ink");
    dip(200, "right", [-1, -0.46, -0.03], "blue");
    dip(332, "too hard", [-1, 1], "ink");
  },
  // a month of temperatures: every day, and the average of the week around it
  "moving-averages": (p) => {
    const day = [11, 15, 10, 12, 18, 13, 16, 11, 19, 21, 15, 18, 14, 22, 25, 19, 17, 24, 26, 18, 22, 16, 21, 23, 15, 18, 12, 16, 13, 10];
    const P = (v: number, i: number): Pt => [60 + i * 11.2, 184 - (v - 7) * 8.8];
    // the week round day i
    const week = (i: number) => day.slice(Math.max(0, i - 3), i + 4);
    p.line([50, 184], [390, 184], "ink", 1.8);
    p.line([50, 184], [50, 12], "ink", 1.8);
    for (const v of [10, 20]) {
      p.line([45, P(v, 0)[1]], [55, P(v, 0)[1]], "ink", 1.6);
      p.say(`${v}°`, [42, P(v, 0)[1] + 6], 18, "ink", "end");
    }
    p.say("day 1", [68, 207], 18);
    p.say("day 30", [362, 207], 18);
    p.path(day.map(P), "ink", 1.5);
    p.curve([0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 29].map((i) => P(week(i).reduce((a, b) => a + b) / week(i).length, i)), "blue", 4.4);
  },
  // a narrow valley from above: one way down bounces off the sides, the other keeps its speed
  optimizers: (p) => {
    [[200, 188, 88], [222, 148, 62], [250, 104, 39], [290, 34, 17]].forEach(([cx, rx, ry], i) => p.oval(cx, 110, rx, undefined, i === 3 ? "ink" : "soft", ry));
    p.say("low", [290, 116], 18);
    const zig: Pt[] = [[34, 82], [60, 164], [88, 48], [114, 164], [140, 56], [164, 156], [186, 68], [206, 146], [224, 80], [240, 134], [250, 116]];
    p.path(zig, "ink", 1.9);
    p.curve([[34, 82], [52, 110], [82, 126], [122, 120], [170, 108], [214, 108], [250, 110]], "blue", 4.2);
    p.arrow([238, 109.5], [256, 110], "blue", 4.2, 14);
    p.oval(34, 82, 6, "ink", "ink", 6, 2.4);
    p.say("start", [38, 62], 18);
  },
  // shooting at a hoop: throw, see how far you missed, aim a little higher, again
  "training-loop": (p, t) => {
    const g = 156;
    p.line([10, g], [390, g], "ink", 1.8);
    t.person(48, g, 76, "ink", [70, 86]);
    p.oval(76, 78, 8.5, "orange", "ink", 8.5, 3.5);
    p.path([[374, g], [374, 62], [358, 62]], "ink", 2.6);
    p.line([356, 32], [356, 88], "ink", 3.6);
    p.line([354, 80], [314, 80], "red", 3.4);
    for (const [a, b] of [[316, 323], [328, 331], [341, 339], [352, 346]]) p.line([a, 82], [b, 108], "ink", 1.4);
    p.line([319, 95], [349, 95], "ink", 1.4);
    p.curve(throwTo([88, 72], [208, g - 14], 60), "soft", 2);
    p.curve(throwTo([88, 72], [274, g - 14], 80), "soft", 2);
    const hit = throwTo([88, 72], [334, 72], 56);
    p.curve(hit, "blue", 3.4);
    p.arrow(hit[15], hit[16], "blue", 3.4, 13);
    for (const x of [210, 276]) p.oval(x, g - 9, 8, undefined, "soft", 8);
    p.swing([336, 166], [46, 166], 84, "ink", 2.4, 12);
    p.say("aim higher", [191, 190], 23);
  },
  // to the beach or not: three things that count, each with its weight, and one answer
  "single-neuron": (p, t) => {
    t.sun(40, 38, 14);
    p.curve([[16, 106], [44, 106], [56, 101], [56, 92], [47, 90], [43, 96]], "ink", 2);
    p.curve([[14, 114], [52, 114], [66, 111], [70, 102], [62, 98], [57, 103]], "ink", 2);
    p.curve([[20, 122], [44, 122], [54, 126], [53, 134], [45, 134]], "ink", 2);
    t.person(40, 208, 56, "ink", [54, 158]);
    p.say("sun", [96, 45], 20);
    p.say("wind", [100, 119], 20);
    p.say("friend", [98, 190], 20);
    const c: Pt = [240, 110];
    p.arrow([122, 42], [c[0] - 34, c[1] - 24], "blue", 4.4, 14);
    p.arrow([130, 110], [c[0] - 42, c[1]], "red", 3, 12);
    p.arrow([132, 180], [c[0] - 34, c[1] + 24], "blue", 3, 12);
    p.say("+3", [176, 48], 25, "blue");
    p.say("−2", [164, 100], 25, "red");
    p.say("+2", [176, 186], 25, "blue");
    p.oval(c[0], c[1], 38, undefined, "ink");
    p.say("+3", [c[0], c[1] + 11], 32);
    p.arrow([c[0] + 44, 110], [c[0] + 76, 110], "ink", 2.6, 12);
    // a beach umbrella in the sand
    const top = t.arc(354, 98, 34, Math.PI, Math.PI * 2, 32);
    p.fill(top, "orange", 6);
    p.curve(top, "ink", 2);
    p.path([[320, 98], [388, 98]], "ink", 1.8);
    p.curve([[354, 66], [344, 80], [342, 98]], "ink", 1.4);
    p.curve([[354, 66], [364, 80], [366, 98]], "ink", 1.4);
    p.line([354, 98], [354, 140], "ink", 2.4);
    p.curve([[322, 142], [340, 138], [356, 140], [372, 137], [388, 141]], "ink", 1.8);
    p.say("go!", [354, 178], 30);
  },
  // what you like against what a film has: multiply the pairs, add them up
  "dot-products": (p, t) => {
    t.person(36, 90, 54);
    p.say("you", [82, 74], 20);
    p.box(16, 118, 42, 30);
    p.path([[16, 118], [14, 109], [55, 101], [58, 110]], "ink", 1.8);
    for (const x of [24, 36, 48]) p.line([x, 116], [x + 5, 105], "ink", 1.6);
    p.say("film", [84, 140], 20);
    p.say("action", [156, 26], 19);
    p.say("comedy", [250, 26], 19);
    [[156, "5", "4", "20"], [250, "1", "2", "2"]].forEach(([x, a, b, c]) => {
      const X = Number(x);
      p.box(X - 28, 40, 56, 42, "blue");
      p.say(String(a), [X, 69], 25);
      p.say("×", [X, 104], 22);
      p.box(X - 28, 112, 56, 42, "blue");
      p.say(String(b), [X, 141], 25);
      p.arrow([X, 160], [X, 176], "ink", 1.8, 7);
      p.say(String(c), [X, 202], 25);
    });
    p.say("+", [203, 202], 25);
    p.say("=", [306, 202], 25);
    p.say("22", [350, 204], 34, "red");
  },
  // a photo, a mask the same size, and every square times the square in the same place
  "hadamard-product": (p, t) => {
    const [y, c, n] = [12, 22, 5];
    const dark = (i: number, j: number) => (i === 0 || i === n - 1) && (j === 0 || j === n - 1);
    [12, 145, 278].forEach((x, k) => {
      if (k !== 1) for (let i = 1; i < n; i++) {
        p.line([x + i * c, y + 1], [x + i * c, y + n * c - 1], "soft", 0.9);
        p.line([x + 1, y + i * c], [x + n * c - 1, y + i * c], "soft", 0.9);
      }
      if (k !== 1) t.photo(x, y, n * c, n * c);
      if (k) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (dark(i, j)) p.fill(corners(x + j * c + 1, y + i * c + 1, c - 2, c - 2), "ink", 2.4, 1.7);
      if (k === 1) for (let i = 0; i <= n; i++) {
        p.line([x + i * c, y], [x + i * c, y + n * c], "ink", 1.3);
        p.line([x, y + i * c], [x + n * c, y + i * c], "ink", 1.3);
      }
      // the same square in all three
      p.path([...corners(x, y + 4 * c, c, c), [x, y + 4 * c]], "blue", 3);
      p.line([x + c / 2, y + 5 * c + 4], [x + c / 2, 166], "blue", 1.8);
      p.say(["7", "0", "0"][k], [x + c / 2, 192], 28, "blue");
      p.say(["photo", "mask", "result"][k], [x + n * c * 0.62, 146], 20);
    });
    p.say("×", [133.5, 76], 28);
    p.say("=", [266.5, 76], 28);
    p.say("×", [89.5, 192], 26, "blue");
    p.say("=", [222.5, 192], 26, "blue");
  },
  // three judges, one thing each, and a head judge who hears all three
  "layer-of-neurons": (p) => {
    // the dish
    p.oval(48, 122, 38, undefined, "ink", 11);
    p.fill(round(48, 108, 22, 14), "orange", 5);
    p.curve([[24, 118], [28, 102], [48, 92], [68, 102], [72, 118]], "ink", 1.9);
    for (const x of [40, 54]) p.curve([[x, 84], [x - 4, 76], [x + 2, 68], [x - 2, 60]], "soft", 1.7);
    const ys = [40, 110, 180];
    ["taste", "look", "price"].forEach((w, i) => {
      const y = ys[i];
      p.arrow([94, 112 + (i - 1) * 12], [132, y + (i ? (i === 1 ? 0 : -6) : 6)], "soft", 1.8);
      bust(p, 158, y + 6, 0.92);
      p.say(w, [182, y - 6], 19, "ink", "start");
      p.say(["9", "6", "6"][i], [196, y + 18], 22);
      p.arrow([232, y + (1 - i) * 4], [296, 112 + (i - 1) * 20], "ink", 2.2, 10);
    });
    bust(p, 334, 122, 1.35, "blue");
    p.say("7", [334, 172], 34, "red");
  },
  // overtime pay: nothing until 40 hours, and then it climbs
  "activation-functions": (p) => {
    const [x0, y0] = [30, 172];
    const X = (h: number) => x0 + h * 5.7;
    p.fill([[X(40), y0], [X(60), y0], [X(60), 40]], "blue", 7);
    p.arrow([x0, y0], [390, y0], "ink", 1.8);
    p.arrow([x0, y0], [x0, 14], "ink", 1.8);
    p.line([X(0), y0 - 1], [X(40), y0 - 1], "blue", 4.6);
    p.line([X(40), y0 - 1], [X(60), 40], "blue", 4.6);
    p.oval(X(40), y0 - 1, 6.5, "ink", "ink", 6.5, 2.2);
    p.line([X(40), y0 + 9], [X(40), y0 + 14], "ink", 1.8);
    p.say("40 hours", [X(40), 206], 22);
    p.say("0", [x0, 206], 22);
    p.say("overtime pay", [x0 + 14, 34], 22, "ink", "start");
    p.say("nothing yet", [X(18), y0 - 16], 20, "soft");
  },
  // three blocks east and four north: the taxi's way and the bird's way
  "vector-norms": (p, t) => {
    const [ox, oy, c] = [132, 200, 46];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) p.box(ox + i * c + 7, oy - (j + 1) * c + 7, c - 14, c - 14, undefined, "soft");
    const end: Pt = [ox + 3 * c, oy - 4 * c];
    p.line([ox, oy], [end[0], oy], "ink", 3.6);
    p.arrow([end[0], oy], [end[0], end[1] + 9], "ink", 3.6, 13);
    p.arrow([ox, oy], [end[0] - 8, end[1] + 10], "blue", 3.8, 14);
    p.oval(ox, oy, 6, "ink", "ink", 6, 2.4);
    p.oval(end[0], end[1], 6, "ink", "ink", 6, 2.4);
    t.car(332, 116, 84, "orange");
    p.box(320, 63, 22, 11);
    p.say("7 blocks", [332, 148], 24);
    // the bird
    const body: Pt[] = [[34, 74], [48, 67], [62, 66], [74, 61], [82, 54], [91, 56], [94, 64], [86, 76], [70, 83], [50, 80], [34, 74]];
    p.fill(body, "blue", 5);
    p.curve(body, "ink", 1.9);
    p.path([[94, 60], [104, 63], [93, 67]], "ink", 1.7);
    p.oval(87, 61, 1.6, "ink", "ink", 1.6, 1.4);
    p.path([[35, 74], [18, 68], [22, 82], [40, 78]], "ink", 1.8);
    p.curve([[56, 68], [48, 52], [38, 40], [56, 42], [70, 52], [76, 64]], "ink", 1.9);
    p.say("5 blocks", [62, 114], 24, "blue");
  },
  // three songs recorded loud, quiet and in between, all turned to the same volume
  normalization: (p) => {
    const songs = [
      ["loud", 32, [0.3, 0.7, 1, 0.6, 0.8, 0.4, 0.9, 0.5, 1, 0.7, 0.35, 0.2]],
      ["quiet", 5, [0.5, 1, 0.4, 0.7, 0.9, 0.3, 0.6, 1, 0.5, 0.8, 0.9, 0.3]],
      ["medium", 15, [0.2, 0.5, 0.8, 1, 0.7, 0.4, 0.3, 0.6, 0.9, 1, 0.6, 0.25]],
    ] as const;
    songs.forEach(([name, tall, shape], i) => {
      const y = [42, 110, 176][i];
      p.say(name, [72, y + 6], 19, "ink", "end");
      for (const [x, h, pen] of [[88, tall, "ink"], [272, 22, "blue"]] as const) {
        p.line([x - 7, y], [x + 11 * 9.8 + 7, y], "soft", 1.2);
        shape.forEach((v, k) => p.line([x + k * 9.8, y - v * h], [x + k * 9.8, y + v * h], pen, 3.6));
      }
    });
    p.arrow([214, 110], [252, 110], "ink", 3.2, 14);
  },
  // a photo of a tree put back together from its layers, strongest first
  "singular-value-decomposition": (p) => {
    const c = 12.6;
    TREE.forEach((rows, k) => {
      const x = 9.5 + k * 97.6;
      const y = 30;
      rows.forEach((row, i) => [...row].forEach((v, j) => {
        const gap = [0, 0, 8, 6, 4.6, 3.8, 3.2, 2.8, 2.5, 2.2][Number(v)];
        if (gap) p.fill(corners(x + j * c + 0.6, y + i * c + 0.6, c - 1.2, c - 1.2), "ink", gap, 1.3);
      }));
      p.box(x - 1, y - 2, 7 * c + 2, 7 * c + 4, undefined, k === 3 ? "blue" : "ink");
      p.say(["1 layer", "2 layers", "3 layers", "all 4"][k], [x + 3.5 * c, 148], 20, k === 3 ? "blue" : "ink");
    });
  },
};
