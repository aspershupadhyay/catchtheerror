import type { Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Draw } from ".";
import type { Things } from "./things";

// Getting a model to people and keeping it there. Each picture is the example its lesson is taught with.

/** a place on the sheet, turned by `a` and scaled by `s`: draw a thing flat, and put it down at an angle */
const at = (x: number, y: number, a = 0, s = 1) => (u: number, v: number): Pt => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s];

/** a smooth closed shape through a few points */
const blob = (p: Pad, pts: Pt[], fill?: Pen, w = 1.8, gap = 5) => {
  if (fill) p.fill(pts, fill, gap);
  p.curve([...pts, pts[0], pts[1]], "ink", w);
};

/** the dome that keeps a dish warm, on its plate; `x, y` is the middle of the plate */
const dish = (p: Pad, t: Things, x: number, y: number, w = 56, fill?: Pen) => {
  const dome = t.arc(x, y - 4, w * 0.4, Math.PI, Math.PI * 2, w * 0.38);
  if (fill) p.fill(dome, fill, 5);
  p.curve(dome, "ink", 1.9);
  p.line([x - w / 2, y - 3], [x + w / 2, y - 3], "ink", 2.2);
  p.oval(x, y - 6 - w * 0.42, 3);
};

/** somebody with a bow tie and a tray held up; `side` is the hand the tray is in */
const waiter = (p: Pad, t: Things, x: number, y: number, h: number, pen: Pen = "ink", side: 1 | -1 = 1, tray = true) => {
  const hand: Pt = [x + side * h * 0.34, y - h * 0.62];
  const r = h * 0.15;
  p.oval(x, y - h + r, r, undefined, pen);
  p.line([x, y - h + 2 * r], [x, y - h * 0.36], pen, 2);
  p.line([x, y - h * 0.36], [x - h * 0.14, y], pen, 2);
  p.line([x, y - h * 0.36], [x + h * 0.14, y], pen, 2);
  p.path([[x, y - h * 0.6], [x - side * h * 0.17, y - h * 0.46], [x - side * h * 0.04, y - h * 0.38]], pen, 1.9);
  p.path([[x, y - h * 0.6], [x + side * h * 0.22, y - h * 0.46], hand], pen, 1.9);
  if (tray) p.line([hand[0] - h * 0.17, hand[1] - 1], [hand[0] + h * 0.17, hand[1] - 1], pen, 2.4);
  const [bx, by, b] = [x, y - h * 0.65, h * 0.055];
  p.path([[bx, by], [bx - b * 1.6, by - b], [bx - b * 1.6, by + b], [bx, by], [bx + b * 1.6, by - b], [bx + b * 1.6, by + b], [bx, by]], pen, 1.6);
  return hand;
};

/** a suitcase standing on the ground at `x, y` */
const bag = (p: Pad, x: number, y: number, w: number, h: number, fill?: Pen) => {
  p.box(x - w / 2, y - h, w, h, fill, undefined, 5);
  p.path([[x - w * 0.17, y - h], [x - w * 0.17, y - h - 8], [x + w * 0.17, y - h - 8], [x + w * 0.17, y - h]], "ink", 1.8);
  p.line([x - w * 0.28, y - h], [x - w * 0.28, y], fill ? "ink" : "soft", 1.5);
  p.line([x + w * 0.28, y - h], [x + w * 0.28, y], fill ? "ink" : "soft", 1.5);
};

/** a flag on a pole, planted at `x, y` */
const flag = (p: Pad, x: number, y: number, h = 40, pen: Pen = "ink") => {
  const tip: Pt[] = [[x, y - h], [x + h * 0.62, y - h * 0.76], [x, y - h * 0.5]];
  p.fill(tip, pen, 4.5);
  p.line([x, y], [x, y - h], "ink", 2);
  p.path([tip[0], tip[1], tip[2]], "ink", 1.6);
};

const spoon = (p: Pad, x: number, y: number, a: number, s = 1) => {
  const o = at(x, y, a, s);
  blob(p, [o(-22, 0), o(-19, -6), o(-11, -7), o(-5, -2), o(-5, 2), o(-11, 7), o(-19, 6)], undefined, 1.6);
  p.line(o(-5, 0), o(22, 0), "ink", 2.4);
};
const key = (p: Pad, x: number, y: number, a: number, s = 1) => {
  const o = at(x, y, a, s);
  const [cx, cy] = o(-13, 0);
  p.oval(cx, cy, 7.5 * s);
  p.path([o(-5, 0), o(20, 0), o(20, 7)], "ink", 2);
  p.line(o(13, 0), o(13, 6), "ink", 2);
};
const pencil = (p: Pad, x: number, y: number, a: number, s = 1, fill?: Pen) => {
  const o = at(x, y, a, s);
  if (fill) p.fill([o(-22, -4), o(13, -4), o(13, 4), o(-22, 4)], fill, 4);
  p.path([o(-22, -4), o(13, -4), o(24, 0), o(13, 4), o(-22, 4), o(-22, -4)], "ink", 1.6);
  p.line(o(13, -4), o(13, 4), "ink", 1.4);
};
const sock = (p: Pad, x: number, y: number, a: number, s = 1, fill?: Pen) => {
  const o = at(x, y, a, s);
  blob(p, [o(-8, -20), o(6, -20), o(6, 0), o(17, 8), o(17, 16), o(8, 18), o(-6, 10), o(-8, 2)], fill, 1.6);
  p.line(o(-8, -14), o(6, -14), "ink", 1.4);
};

export const PRODUCTION: Record<string, Draw> = {
  // cooking is one job in the middle; a restaurant needs the four round it too
  "what-mlops-is-for": (p, t) => {
    // the pan, from above, with an egg in it
    p.oval(192, 98, 54);
    p.oval(192, 98, 46);
    p.path([[246, 91], [298, 91], [298, 105], [246, 105]], "ink", 2);
    blob(p, [[168, 88], [184, 72], [208, 78], [222, 96], [210, 118], [188, 124], [168, 110]], undefined, 1.6);
    p.oval(195, 98, 11, "orange", "ink", 11, 3.5);
    p.say("cooking", [192, 178], 20);
    // shopping
    p.path([[28, 38], [92, 38], [84, 84], [36, 84], [28, 38]], "ink", 1.9);
    p.fill([[28, 38], [92, 38], [84, 84], [36, 84]], "blue", 6);
    p.curve([[68, 37], [76, 18], [84, 9], [91, 12], [91, 22], [84, 37]], "ink", 1.8);
    p.line([77, 21], [87, 25], "ink", 1.5);
    p.line([73, 29], [83, 33], "ink", 1.5);
    p.curve([[40, 38], [42, 22], [50, 15], [58, 22], [60, 38]], "ink", 1.8);
    p.say("shopping", [60, 104], 17);
    // cleaning
    const o = at(60, 154, 0.5);
    p.line(o(0, -38), o(0, 6), "ink", 2.6);
    p.fill([o(-10, 6), o(10, 6), o(17, 34), o(-17, 34)], "blue", 5);
    p.path([o(-10, 6), o(10, 6), o(17, 34), o(-17, 34), o(-10, 6)], "ink", 1.9);
    p.say("cleaning", [60, 208], 17);
    // checking
    p.box(316, 16, 52, 68);
    p.box(331, 10, 22, 10);
    for (const y of [36, 53, 70]) {
      t.tick(328, y, 10, "blue");
      p.line([340, y], [360, y], "soft", 1.8);
    }
    p.say("checking", [342, 104], 17);
    dish(p, t, 342, 184, 78, "blue");
    p.say("serving", [342, 208], 17);
  },
  // a path with a flag wherever you saved: it splits for an idea, and joins again
  "git-for-models": (p) => {
    const hump = (up: number): Pt[] => Array.from({ length: 15 }, (_, i): Pt => [106 + (i / 14) * 206, 128 - up * Math.sin((Math.PI * i) / 14) ** 0.8]);
    p.curve([[14, 128], [60, 128], [106, 128]], "ink", 3.2);
    p.curve(hump(66), "blue", 3.2);
    p.curve(hump(-44), "ink", 3.2);
    p.curve([[312, 128], [350, 128], [386, 128]], "ink", 3.2);
    flag(p, 26, 126, 46);
    flag(p, 84, 126, 46);
    flag(p, 176, 68, 46, "blue");
    flag(p, 238, 67, 46, "blue");
    flag(p, 209, 170, 46);
    flag(p, 336, 126, 46);
    p.say("save", [40, 72], 18);
    p.say("a new idea", [209, 98], 18, "blue");
    p.say("the safe way", [209, 198], 18);
    p.say("joined", [352, 156], 18);
  },
  // everything in one drawer, and the same things in four
  "clean-python": (p) => {
    const drawer = (x: number, y: number, w: number, h: number) => {
      p.box(x, y, w, h);
      p.box(x - 5, y + h, w + 10, 18);
      p.line([x + w / 2 - 12, y + h + 9], [x + w / 2 + 12, y + h + 9], "ink", 3);
    };
    drawer(16, 34, 132, 118);
    spoon(p, 48, 62, 0.9);
    spoon(p, 112, 132, -0.3);
    key(p, 88, 56, -0.5);
    key(p, 42, 128, 0.7);
    pencil(p, 82, 92, -0.8, 1, "blue");
    pencil(p, 126, 58, 1.3, 0.9, "blue");
    sock(p, 120, 104, 0.5, 0.8, "orange");
    sock(p, 40, 94, -0.7, 0.8, "orange");
    p.arrow([164, 100], [194, 100], "ink", 3, 11);
    const x = [214, 312];
    drawer(x[0], 14, 72, 52);
    drawer(x[1], 14, 72, 52);
    drawer(x[0], 122, 72, 52);
    drawer(x[1], 122, 72, 52);
    spoon(p, x[0] + 36, 32, 0);
    spoon(p, x[0] + 36, 50, 0);
    key(p, x[1] + 34, 30, 0);
    key(p, x[1] + 34, 50, 0);
    pencil(p, x[0] + 36, 138, 0, 1, "blue");
    pencil(p, x[0] + 36, 156, 0, 1, "blue");
    sock(p, x[1] + 20, 148, 0, 0.9, "orange");
    sock(p, x[1] + 50, 148, 0, 0.9, "orange");
    p.say("spoons", [x[0] + 36, 104], 16);
    p.say("keys", [x[1] + 36, 104], 16);
    p.say("pencils", [x[0] + 36, 212], 16);
    p.say("socks", [x[1] + 36, 212], 16);
  },
  // two files with the same name, and a different fingerprint on each
  "versioning-data": (p, t) => {
    const file = (x: number) => {
      const [y, w, h, f] = [12, 132, 160, 20];
      p.path([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h], [x, y]], "ink", 2);
      p.path([[x + w - f, y], [x + w - f, y + f], [x + w, y + f]], "ink", 1.6);
      p.say("names.txt", [x + w / 2, y + 40], 20);
    };
    file(46);
    file(222);
    const [cy, rx, ry] = [112, 34, 45];
    [7, 14, 21, 28, 34].forEach((r, i) => p.curve(t.arc(112, cy, r, i * 1.9, i * 1.9 + 5.7, r * (ry / rx), 24), "blue", 2.1));
    [6, 13, 20, 27, 34].forEach((r) => {
      const end = cy + 8 + Math.sqrt(Math.max(0, 1 - (r / 36) ** 2)) * (ry - 8);
      p.curve([[288 - r, end], [288 - r, cy + 4 - (34 - r) * 0.2], ...t.arc(288, cy - (34 - r) * 0.2, r, Math.PI, Math.PI * 2, r * 1.24, 14), [288 + r, cy + 4 - (34 - r) * 0.2], [288 + r, end]], "red", 2.1);
    });
    p.say("March", [112, 200], 21);
    p.say("April", [288, 200], 21);
  },
  // bags on a belt go through the airport's scanner, and one is stopped
  "validating-data": (p, t) => {
    const y = 158;
    p.line([10, y], [390, y], "ink", 2.2);
    p.line([10, y + 18], [390, y + 18], "ink", 2.2);
    for (let x = 24; x < 390; x += 32) p.oval(x, y + 9, 6);
    bag(p, 44, y - 1, 52, 40);
    bag(p, 116, y - 1, 58, 52, "red");
    p.box(168, 56, 74, y - 56);
    p.line([162, 64], [162, y - 2], "red", 4);
    p.say("STOP", [116, 78], 22, "red");
    for (const x of [180, 192, 204, 216, 228]) p.line([x, 86], [x, y - 2], "soft", 1.6);
    p.line([170, 84], [240, 84], "ink", 1.8);
    bag(p, 284, y - 1, 48, 46);
    bag(p, 352, y - 1, 56, 38);
    t.tick(284, 80, 20);
    t.tick(352, 88, 20);
  },
  // push the first domino, and the last one falls
  "repeatable-pipelines": (p) => {
    const d: Pt = [-24, -13];
    const domino = (x: number, lean: number, pips: [number, number], fill?: Pen) => {
      // `x` is the corner it tips over on; it leans to the right by `lean`
      const [h, th, y] = [104, 15, 172];
      const c = (u: number, v: number, back = 0): Pt => [x - u * Math.cos(lean) * th + v * Math.sin(lean) * h + d[0] * back, y - u * Math.sin(lean) * th - v * Math.cos(lean) * h + d[1] * back];
      const face = [c(1, 0), c(1, 1), c(1, 1, 1), c(1, 0, 1)];
      if (fill) p.fill(face, fill, 6);
      p.path([c(0, 0), c(0, 1), c(1, 1), c(1, 0), c(0, 0)], "ink", 2);
      p.path([c(1, 0), c(1, 0, 1), c(1, 1, 1), c(1, 1)], "ink", 2);
      if (Math.tan(lean) < 0.5) p.path([c(1, 1, 1), c(0, 1, 1), c(0, 1)], "ink", 2);
      p.line(c(1, 0.5), c(1, 0.5, 1), "ink", 1.6);
      const dots = (n: number, base: number) => {
        const spots: [number, number][] = n === 1 ? [[0.5, 0.5]] : n === 2 ? [[0.28, 0.28], [0.72, 0.72]] : [[0.24, 0.24], [0.5, 0.5], [0.76, 0.76]];
        spots.forEach(([a, b]) => {
          const [px, py] = c(1, base + b * 0.5, a);
          p.oval(px, py, 2.4, "ink", "ink", 2.8, 1.6);
        });
      };
      dots(pips[0], 0.5);
      dots(pips[1], 0);
    };
    p.line([40, 173], [390, 173], "soft", 1.8);
    domino(150, 0.8, [1, 2], "blue");
    domino(250, 0.3, [2, 1], "blue");
    domino(350, 0, [3, 1]);
    p.arrow([44, 80], [128, 80], "red", 4.4, 16);
    p.say("push", [82, 64], 22, "red");
    p.say("clean", [140, 200], 20);
    p.say("train", [240, 200], 20);
    p.say("test", [338, 200], 20);
  },
  // a baker's notebook: one line for each try, the best one marked
  "tracking-experiments": (p) => {
    const [x, y, w, h] = [30, 12, 250, 192];
    p.box(x, y, w, h);
    for (let i = 0; i < 9; i++) p.curve([[x + 9, y + 16 + i * 20], [x - 4, y + 11 + i * 20], [x - 12, y + 16 + i * 20], [x - 4, y + 21 + i * 20], [x + 5, y + 18 + i * 20]], "ink", 1.6);
    const cols = [x + 52, x + 130, x + 204];
    ["heat", "minutes", "taste"].forEach((s, i) => p.say(s, [cols[i], y + 28], 17, "soft"));
    p.line([x + 16, y + 38], [x + w - 10, y + 38], "ink", 1.8);
    const rows = [["160°", "30", "raw"], ["180°", "30", "good"], ["200°", "30", "dry"], ["220°", "30", "burnt"]];
    p.fill([[x + 16, y + 77], [x + w - 8, y + 77], [x + w - 8, y + 108], [x + 16, y + 108]], "blue", 7);
    rows.forEach((r, i) => r.forEach((s, j) => p.say(s, [cols[j], y + 64 + i * 36], 20)));
    p.oval(x + 204, y + 94, 32, undefined, "red", 17);
    // the cake
    p.swing([x + w + 6, y + 88], [334, 112], 14, "red", 2.4, 10);
    p.fill([[304, 142], [380, 142], [380, 171], [364, 178], [342, 181], [320, 178], [304, 171]], "orange", 5.5);
    p.oval(342, 138, 38, undefined, "ink", 11);
    p.line([304, 138], [304, 172], "ink", 2);
    p.line([380, 138], [380, 172], "ink", 2);
    p.curve([[304, 172], [320, 180], [342, 183], [364, 180], [380, 172]], "ink", 2);
    p.curve([[304, 146], [310, 158], [318, 154], [326, 164], [336, 156], [344, 168], [354, 157], [362, 163], [370, 153], [380, 146]], "ink", 1.7);
    p.oval(342, 128, 6, "red", "ink", 6, 3);
    p.say("best", [340, 88], 22, "red");
  },
  // a turnstile that only turns for the one whose checks all passed
  "continuous-integration": (p, t) => {
    p.line([14, 200], [386, 200], "soft", 1.8);
    // the turnstile: a waist-high post with four arms, seen a little from above
    p.box(190, 160, 20, 40);
    p.oval(200, 154, 12, "ink", "ink", 6, 3);
    for (const [x, y] of [[144, 160], [180, 137], [256, 148], [221, 173]] as Pt[]) p.line([200, 154], [x, y], "ink", 4.4);
    p.swing([158, 128], [244, 126], 46, "green", 3.2, 12);
    for (const [x, side] of [[96, -1], [308, 1]]) {
      t.person(x, 198, 100, "ink", [x + side * 26, 120]);
      p.line([x + side * 26, 120], [x + side * 24, 82], "ink", 1.9);
    }
    const card = (x: number, all: boolean) => {
      p.box(x, 34, 104, 44, all ? "green" : "red", undefined, 9);
      [0, 1, 2].forEach((i) => (all || i < 2 ? t.tick(x + 22 + i * 29, 56, 19, "ink") : t.cross(x + 23 + i * 29, 56, 18)));
    };
    card(14, false);
    card(282, true);
    p.arrow([340, 150], [384, 150], "green", 3.6, 13);
  },
  // one button takes a heap of papers through a sieve to a model that passed
  "project-pipeline": (p, t) => {
    const sheet = (x: number, y: number, a: number) => {
      const o = at(x, y, a);
      p.path([o(-19, -13), o(19, -13), o(19, 13), o(-19, 13), o(-19, -13)], "ink", 1.7);
      p.line(o(-12, -4), o(12, -4), "soft", 1.5);
      p.line(o(-12, 4), o(5, 4), "soft", 1.5);
    };
    sheet(30, 108, -0.1);
    sheet(76, 108, 0.12);
    sheet(52, 77, -0.25);
    sheet(58, 44, 0.3);
    p.arrow([104, 80], [128, 80], "ink", 2.6, 10);
    // the sieve
    const bowl: Pt[] = [[138, 60], [142, 78], [152, 92], [166, 100], [176, 101], [186, 100], [200, 92], [210, 78], [214, 60]];
    p.oval(176, 60, 38, undefined, "ink", 8);
    p.curve(bowl, "ink", 2);
    for (const k of [-24, -12, 0, 12, 24]) p.line([176 + k * 1.15, 70], [176 + k * 0.8, 100 - Math.abs(k) * 0.35], "soft", 1.3);
    p.line([143, 78], [209, 78], "soft", 1.3);
    p.line([152, 89], [200, 89], "soft", 1.3);
    p.line([213, 58], [240, 48], "ink", 3.4);
    p.arrow([224, 80], [248, 80], "ink", 2.6, 10);
    p.box(256, 44, 72, 72, "blue", undefined, 7);
    p.say("model", [292, 86], 19);
    p.arrow([336, 80], [358, 80], "ink", 2.6, 10);
    t.tick(377, 80, 24, "blue");
    // the button
    p.path([[126, 206], [226, 206], [218, 188], [134, 188], [126, 206]], "ink", 2);
    const dome = t.arc(176, 187, 30, Math.PI, Math.PI * 2, 22);
    p.fill(dome, "red", 4.5);
    p.curve(dome, "ink", 2);
    p.swing([124, 188], [58, 132], 22, "red", 3, 12);
    p.say("one button", [286, 202], 19, "red");
  },
  // the waiter takes the order in and brings the dish out; the kitchen door stays shut
  "model-behind-an-api": (p, t) => {
    p.line([10, 196], [390, 196], "soft", 1.8);
    // the guest
    p.oval(44, 88, 12);
    p.line([44, 100], [44, 150], "ink", 2);
    p.path([[44, 150], [72, 152], [74, 194]], "ink", 2);
    p.line([44, 116], [72, 128], "ink", 2);
    p.path([[26, 104], [30, 152], [62, 154]], "ink", 1.7);
    p.line([30, 152], [28, 194], "ink", 1.7);
    p.line([58, 154], [60, 194], "ink", 1.7);
    p.line([70, 134], [126, 134], "ink", 2.6);
    p.line([100, 134], [100, 194], "ink", 2);
    const hand = waiter(p, t, 214, 194, 116, "ink", -1);
    dish(p, t, hand[0] - 4, hand[1], 46, "blue");
    // the kitchen
    p.box(312, 62, 70, 134);
    p.oval(347, 98, 13, undefined, "ink");
    p.line([322, 134], [322, 150], "ink", 3);
    p.say("kitchen", [347, 50], 19);
    p.arrow([240, 134], [304, 134], "ink", 2.6, 12);
    p.say("order", [270, 123], 19);
    p.arrow([304, 174], [240, 174], "blue", 3.6, 13);
    p.say("dish", [272, 163], 19, "blue");
  },
  // one machine fills four cups in one go, so the line moves
  "serving-a-language-model": (p, t) => {
    const [x, y] = [16, 26];
    p.box(x, y, 196, 46);
    p.box(x + 6, y - 10, 184, 10);
    p.line([x + 8, y + 46], [x + 8, 176], "ink", 2);
    p.line([x + 188, y + 46], [x + 188, 176], "ink", 2);
    p.box(x - 4, 176, 204, 14);
    for (let i = 0; i < 4; i++) {
      const cx = x + 32 + i * 43;
      p.path([[cx - 8, y + 46], [cx - 5, y + 60], [cx + 5, y + 60], [cx + 8, y + 46]], "ink", 1.8);
      p.line([cx, y + 64], [cx, 138], "blue", 2.6);
      t.cup(cx - 2, 174, 28, "blue");
    }
    p.say("4 at once", [x + 98, y + 31], 22, "blue");
    for (let i = 0; i < 4; i++) t.person(246 + i * 42, 190, 82);
  },
  // the same pencil, measured with a fine ruler and a rough one
  quantization: (p) => {
    const [x, c] = [12, 36.5];
    const ruler = (y: number, up: boolean, fine: boolean) => {
      p.box(x, y, c * 8 + 8, 46);
      for (let k = 0; k <= (fine ? 80 : 8); k++) {
        const v = fine ? k / 10 : k;
        const len = v % 1 === 0 ? 14 : k % 5 === 0 ? 10 : 6;
        const e = up ? y : y + 46;
        p.line([x + 4 + v * c, e], [x + 4 + v * c, e + (up ? len : -len)], "ink", v % 1 === 0 ? 1.9 : 1);
      }
      for (let k = 1; k <= 7; k++) p.say(String(k), [x + 4 + k * c, up ? y + 32 : y + 24], 16);
    };
    ruler(14, false, true);
    ruler(134, true, false);
    const end = x + 4 + 7.3 * c;
    const [a, b] = [84, 108];
    p.fill([[x + 4, a], [end - 28, a], [end - 28, b], [x + 4, b]], "orange", 7);
    p.path([[x + 4, a], [end - 28, a], [end, (a + b) / 2], [end - 28, b], [x + 4, b], [x + 4, a]], "ink", 2);
    p.line([end - 28, a], [end - 28, b], "ink", 1.6);
    p.line([x + 24, a], [x + 24, b], "ink", 1.6);
    p.line([end, 60], [end, 132], "blue", 1.8);
    p.line([x + 4 + 7 * c, 134], [x + 4 + 7 * c, 151], "red", 4);
    p.say("7.3 cm", [354, 44], 20, "blue");
    p.say("7 cm", [350, 164], 20, "red");
  },
  // three versions on a shelf, and one tag that says which is live
  "storing-models": (p) => {
    const bottle = (x: number, s: string, fill?: Pen) => {
      const pts: Pt[] = [[x - 12, 40], [x + 12, 40], [x + 12, 66], [x + 32, 86], [x + 32, 170], [x - 32, 170], [x - 32, 86], [x - 12, 66]];
      if (fill) p.fill(pts, fill, 7);
      p.path([...pts, pts[0]], "ink", 2);
      p.box(x - 14, 26, 28, 13);
      p.box(x - 32, 106, 64, 36);
      p.say(s, [x, 131], 24);
    };
    bottle(84, "v1");
    bottle(200, "v2", "blue");
    bottle(316, "v3");
    p.line([16, 172], [384, 172], "ink", 3);
    p.line([16, 180], [384, 180], "ink", 2);
    p.path([[48, 180], [48, 202], [70, 180]], "ink", 2);
    p.path([[352, 180], [352, 202], [330, 180]], "ink", 2);
    p.curve([[212, 54], [226, 56], [236, 62]], "ink", 1.7);
    p.path([[236, 62], [246, 50], [290, 50], [290, 76], [246, 76], [236, 62]], "red", 2.2);
    p.say("live", [266, 69], 20, "red");
  },
  // a railway switch: one train in ten tries the new track first
  "automatic-deploys": (p) => {
    const track = (pts: Pt[], pen: Pen = "ink") => {
      p.curve(pts.map(([x, y]): Pt => [x, y - 4]), pen, 2);
      p.curve(pts.map(([x, y]): Pt => [x, y + 5]), pen, 2);
    };
    track([[10, 160], [100, 160], [200, 160], [300, 160], [390, 160]]);
    track([[90, 158], [120, 150], [146, 130], [170, 104], [196, 88], [230, 82], [300, 80], [390, 80]], "blue");
    const train = (x: number, y: number, s: number, fill?: Pen, pen: Pen = "ink") => {
      const o = at(x, y, 0, s);
      const body: Pt[] = [o(-30, -10), o(-30, -40), o(-8, -40), o(-8, -28), o(28, -28), o(32, -10)];
      if (fill) p.fill(body, fill, 5);
      p.path([...body, body[0]], pen, 1.9);
      p.path([o(14, -28), o(12, -42), o(24, -42), o(22, -28)], pen, 1.8);
      p.path([o(-25, -34), o(-14, -34), o(-14, -25), o(-25, -25), o(-25, -34)], pen, 1.5);
      for (const k of [-20, 0, 20]) p.oval(...o(k, -6), 6.5 * s, undefined, pen);
    };
    train(336, 76, 1.25, "blue");
    for (const x of [212, 280, 348]) train(x, 156, 0.98);
    // the lever that sets the switch
    p.line([76, 156], [60, 118], "ink", 3);
    p.oval(59, 114, 6, "ink", "ink", 6, 2.6);
    p.box(66, 146, 22, 9);
    p.say("1 in 10", [250, 60], 22, "blue");
    p.say("9 in 10", [280, 194], 22);
  },
  // the room must have three waiters: one goes home ill, another is at the door
  kubernetes: (p, t) => {
    p.line([10, 200], [390, 200], "soft", 1.8);
    p.box(138, 10, 124, 36);
    p.say("wanted: 3", [200, 35], 22);
    // the one who's ill, a thermometer in his mouth
    t.person(56, 198, 96, "soft");
    p.line([47, 120], [28, 112], "red", 2.6);
    p.oval(26, 111, 3.5, "red", "red", 3.5, 2);
    p.say("ill", [58, 92], 20, "red");
    p.arrow([32, 176], [10, 176], "red", 3, 11);
    for (const x of [144, 216, 288]) {
      const [a, b] = waiter(p, t, x, 198, 104, x === 288 ? "blue" : "ink", -1);
      p.path([[a - 5, b - 14], [a - 3, b - 3], [a + 3, b - 3], [a + 5, b - 14], [a - 5, b - 14]], x === 288 ? "blue" : "ink", 1.6);
    }
    p.box(340, 72, 46, 128);
    p.oval(349, 140, 2.5, "ink", "ink", 2.5, 2);
    p.arrow([336, 164], [306, 164], "blue", 3.4, 12);
  },
  // one desk hands out the work; three workshops do it, and one has gone dark
  "running-a-cluster": (p, t) => {
    // somebody behind a desk, with a pile of jobs on it
    p.oval(64, 66, 15);
    p.line([64, 81], [64, 122], "ink", 2);
    p.path([[64, 92], [42, 106], [50, 121]], "ink", 2);
    p.path([[64, 92], [88, 104], [108, 100]], "ink", 2);
    p.box(10, 123, 122, 14);
    p.line([20, 137], [20, 186], "ink", 2.2);
    p.line([122, 137], [122, 186], "ink", 2.2);
    for (const k of [0, 5, 10]) p.path([[84 + k * 0.3, 120 - k], [118 + k * 0.3, 120 - k]], "ink", 1.7);
    const shop = (x: number, y: number, dark: boolean) => {
      const roof: Pt[] = [[x, y - 34], [x, y - 58], [x + 34, y - 38], [x + 34, y - 58], [x + 68, y - 38], [x + 68, y - 58], [x + 102, y - 38], [x + 102, y - 34]];
      const all: Pt[] = [...roof, [x + 102, y], [x, y]];
      if (dark) p.fill(all, "ink", 4);
      p.path([...all, all[0]], "ink", 1.9);
      if (dark) return;
      for (const k of [10, 40]) p.box(x + k, y - 28, 20, 15, "orange", undefined, 3.5);
      p.box(x + 76, y - 26, 15, 26);
    };
    [68, 140, 212].forEach((y, i) => {
      shop(280, y - 2, i === 1);
      p.arrow([148, 112], [268, y - 28], i === 1 ? "soft" : "ink", i === 1 ? 2 : 3, 12);
    });
    t.cross(210, 112, 22);
  },
  // the engine still runs, and one light has come on
  "monitoring-a-model": (p, t) => {
    p.curve([[14, 190], [18, 110], [60, 44], [130, 20], [200, 14], [270, 20], [340, 44], [382, 110], [386, 190]], "ink", 2.4);
    p.line([14, 190], [386, 190], "ink", 2);
    t.gauge(100, 140, 62, 0.42, "ink");
    t.gauge(300, 140, 62, 0.55, "ink");
    p.say("speed", [100, 170], 18);
    p.say("fuel", [300, 170], 18);
    // the engine light
    const o = at(200, 92, 0, 1.15);
    const e: Pt[] = [o(-20, 14), o(-20, -6), o(-10, -6), o(-6, -13), o(12, -13), o(12, -6), o(20, -6), o(20, 12), o(12, 12), o(8, 16), o(-16, 16)];
    p.fill(e, "red", 4);
    p.path([...e, e[0]], "red", 2.4);
    p.say("check", [200, 138], 18, "red");
    p.say("engine", [200, 158], 18, "red");
  },
  // a ship leaves with one crate, and people wait on the far side
  "project-ship-it": (p, t) => {
    const hull: Pt[] = [[40, 128], [232, 128], [204, 168], [66, 168]];
    p.path([...hull, hull[0]], "ink", 2.2);
    p.box(58, 82, 44, 46);
    p.box(66, 90, 12, 12);
    p.box(84, 90, 12, 12);
    p.path([[70, 82], [70, 56], [90, 56], [90, 82]], "ink", 2);
    p.box(132, 74, 62, 54, "blue", undefined, 7);
    p.line([132, 86], [194, 86], "ink", 1.7);
    p.line([132, 116], [194, 116], "ink", 1.7);
    p.line([134, 115], [192, 87], "ink", 1.7);
    p.curve([[78, 50], [74, 44], [68, 40], [60, 39], [52, 37], [46, 32], [38, 29], [28, 29]], "soft", 2.2);
    p.curve([[10, 172], [30, 166], [50, 174], [70, 168], [90, 174], [110, 168], [130, 174], [150, 168], [170, 174], [190, 168], [210, 174], [230, 168], [250, 174], [270, 170]], "blue", 2);
    p.path([[278, 196], [278, 158], [392, 158]], "ink", 2.4);
    [306, 346, 378].forEach((x, i) => t.person(x, 156, 62, "ink", i < 2 ? [x - 24, 107] : undefined));
    p.arrow([214, 96], [268, 96], "ink", 3.4, 13);
  },
};
