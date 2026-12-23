import type { Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Draw } from ".";

// Tuning a model, learning from rewards, testing one, and giving it tools: each lesson's own example.

const arc = (cx: number, cy: number, r: number, from: number, to: number, ry = r, k = 14): Pt[] =>
  Array.from({ length: k + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / k;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry];
  });
const move = (x: number, y: number, s: number, pts: Pt[]): Pt[] => pts.map(([a, b]) => [x + a * s, y + b * s]);

/** a dog facing right, standing, lying down or sitting; `x, y` is the floor under it */
const dog = (p: Pad, x: number, y: number, pose: "stand" | "lie" | "sit", s = 1, pen: Pen = "ink", fill?: Pen) => {
  const at = (pts: Pt[]) => move(x, y, s, pts);
  const [hx, hy] = pose === "sit" ? [0, 0] : pose === "stand" ? [6, 4] : [6, 26];
  const head: Pt[] = [[10, -60], [14, -73], [26, -78], [36, -72], [50, -66], [54, -60], [50, -54], [38, -52], [28, -50]].map(([a, b]) => [a + hx, b + hy] as Pt);
  const body: Pt[] =
    pose === "sit"
      ? [[10, -58], [2, -44], [-14, -28], [-22, -12], [-18, 0], [8, 0], [18, 0], [32, 0], [31, -18], [34, -34], [30, -50]]
      : pose === "stand"
        ? [[14, -54], [4, -46], [-34, -46], [-38, -36], [-36, 0], [-26, 0], [-24, -22], [10, -22], [12, 0], [22, 0], [26, -28], [34, -46]]
        : [[14, -32], [-10, -30], [-34, -26], [-42, -10], [-38, 0], [40, 0], [40, -7], [26, -9], [34, -24]];
  if (fill) p.fill(at([...head, ...[...body].reverse()]), fill, 5.5);
  p.curve(at(head), pen, 1.9);
  if (pose === "sit") {
    p.curve(at([[10, -58], [2, -44], [-14, -28], [-22, -12], [-18, 0]]), pen, 1.9);
    p.path(at([[-18, 0], [10, 0]]), pen, 1.9);
    p.curve(at([[-10, -22], [4, -22], [10, -10], [8, -1]]), pen, 1.7);
    p.path(at([[29, -50], [34, -34], [30, -16], [30, -5], [36, 0], [20, 0], [19, -24]]), pen, 1.9);
    p.curve(at([[-20, -4], [-33, -3], [-42, -14]]), pen, 2.2);
  } else if (pose === "stand") {
    p.curve(at([[15, -56], [4, -47], [-16, -46], [-36, -45]]), pen, 1.9);
    p.path(at([[-36, -45], [-38, -26], [-36, 0], [-27, 0], [-26, -22], [12, -22], [14, 0], [23, 0], [24, -24], [34, -46]]), pen, 1.9);
    p.curve(at([[-36, -44], [-47, -52], [-48, -66]]), pen, 2.2);
  } else {
    p.curve(at([[15, -36], [-6, -31], [-32, -28], [-42, -12], [-38, 0]]), pen, 1.9);
    p.path(at([[-38, 0], [42, 0], [42, -7], [26, -8], [34, -24]]), pen, 1.9);
    p.curve(at([[-28, -16], [-12, -16], [-6, -1]]), pen, 1.7);
    p.curve(at([[-40, -4], [-52, -4], [-58, -12]]), pen, 2.2);
  }
  const ear: Pt[] = [[16, -73], [8, -62], [9, -50], [17, -50], [22, -60], [24, -72]].map(([a, b]) => [a + hx, b + hy] as Pt);
  p.fill(at(ear), pen, 3, 1.3);
  p.curve(at([...ear, ear[0]]), pen, 1.7);
  const [[ex, ey], [nx, ny]] = at([[33 + hx, -66 + hy], [53 + hx, -61 + hy]]);
  p.oval(ex, ey, 1.5 * s, undefined, pen);
  p.oval(nx, ny, 3 * s, pen, pen, 3 * s, 1.6);
};
/** a biscuit in the shape of a bone */
const bone = (p: Pad, x: number, y: number, w = 40, fill: Pen = "orange") => {
  const [a, r] = [w / 2 - 6, 5.5];
  const pts: Pt[] = [[-a, -4], ...arc(-a - 1, -6, r, 0, -Math.PI * 1.2, r, 6), ...arc(-a - 1, 6, r, Math.PI * 1.2, 0, r, 6), [-a, 4], [a, 4], ...arc(a + 1, 6, r, Math.PI, -Math.PI * 0.2, r, 6), ...arc(a + 1, -6, r, Math.PI * 0.2, -Math.PI, r, 6), [a, -4], [-a, -4]];
  p.fill(move(x, y, 1, pts), fill, 4);
  p.path(move(x, y, 1, pts), "ink", 1.7);
};
const envelope = (p: Pad, x: number, y: number, w = 56, pen: Pen = "ink") => {
  const h = w * 0.62;
  p.box(x, y, w, h, undefined, pen);
  p.path([[x + 1, y + 1], [x + w / 2, y + h * 0.56], [x + w - 1, y + 1]], pen, 1.6);
};
/** somebody running to the right */
const runner = (p: Pad, x: number, y: number, s = 1, pen: Pen = "ink") => {
  p.oval(x + 9 * s, y - 54 * s, 7.5 * s, undefined, pen);
  for (const l of [[[5, -46], [-2, -25]], [[-2, -25], [13, -17], [8, -1], [15, -1]], [[-2, -25], [-9, -10], [-24, -9]], [[4, -42], [14, -32], [24, -39]], [[4, -42], [-9, -38], [-13, -27]]] as Pt[][]) p.path(move(x, y, s, l), pen, 2.1);
};
const ball = (p: Pad, x: number, y: number, r = 10) => {
  p.oval(x, y, r, "orange", "ink", r, 4);
  p.line([x - r, y], [x + r, y], "ink", 1.3);
  p.line([x, y - r], [x, y + r], "ink", 1.3);
};
/** one link of a chain, lying along `turn` */
const link = (p: Pad, x: number, y: number, turn: number, len: number, wide: number, pen: Pen = "ink", w = 2) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const flat = len / 2 - wide / 2;
  const pts: Pt[] = [...arc(flat, 0, wide / 2, -Math.PI / 2, Math.PI / 2, wide / 2, 5), ...arc(-flat, 0, wide / 2, Math.PI / 2, Math.PI * 1.5, wide / 2, 5)];
  p.curve([...pts, pts[0]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c] as Pt), pen, w);
};
const cake = (p: Pad, x: number, y: number, w = 96) => {
  const [r, h] = [w / 2, w * 0.46];
  p.oval(x, y, r * 1.3, undefined, "ink", 9);
  p.fill([[x - r, y - h], [x + r, y - h], [x + r, y], [x, y + 6], [x - r, y]], "orange", 6);
  p.line([x - r, y - h], [x - r, y - 1], "ink", 1.8);
  p.line([x + r, y - h], [x + r, y - 1], "ink", 1.8);
  p.curve(arc(x, y - 1, r, 0, Math.PI, 7), "ink", 1.8);
  p.curve(arc(x, y - h * 0.42, r, 0, Math.PI, 7), "ink", 1.6);
  p.oval(x, y - h, r, undefined, "ink", 9);
  p.oval(x, y - h - 9, 7, "red", "ink", 7, 3);
  p.curve([[x, y - h - 16], [x + 3, y - h - 24], [x + 10, y - h - 28]], "ink", 1.6);
};
/** a sheet of paper you can write on */
const sheet = (p: Pad, x: number, y: number, w: number, h: number, pen: Pen = "ink", fold = 13) => {
  p.path([[x, y], [x + w - fold, y], [x + w, y + fold], [x + w, y + h], [x, y + h], [x, y]], pen, 1.8);
  p.path([[x + w - fold, y], [x + w - fold, y + fold], [x + w, y + fold]], pen, 1.4);
};

export const TUNING_AND_AGENTS: Record<string, Draw> = {
  // a new colleague: a note, then the handbook, then a course, each step dearer than the last
  "when-to-fine-tune": (p, t) => {
    const [w, floor] = [108, 208];
    const top = [160, 122, 78];
    p.path([[62, floor], [62, top[0]], [170, top[0]], [170, top[1]], [278, top[1]], [278, top[2]], [388, top[2]], [388, floor]], "ink", 2.2);
    p.line([10, floor], [390, floor], "ink", 2.2);
    t.person(32, floor - 1, 74);
    ["a note", "the handbook", "a course"].forEach((s, i) => p.say(s, [63 + (i + 0.5) * w, top[i] + 20], 16));
    // the note
    p.box(98, 118, 36, 36);
    [128, 136, 144].forEach((y, i) => p.line([104, y], [i === 2 ? 118 : 128, y], "soft", 1.5));
    // the handbook
    p.box(200, 74, 44, 42);
    p.path([[200, 116], [207, 122], [252, 122], [252, 80], [244, 74]], "ink", 1.7);
    p.line([210, 88], [234, 88], "ink", 1.7);
    p.line([210, 96], [228, 96], "ink", 1.7);
    // the course: somebody at a board
    p.box(312, 18, 68, 42, "blue");
    p.line([322, 60], [316, 77], "ink", 1.7);
    p.line([370, 60], [376, 77], "ink", 1.7);
    t.person(296, top[2] - 1, 50, "ink", [312, 40]);
    // what each one costs
    const coins = (cx: number, cy: number, n: number) => Array.from({ length: n }, (_, i) => t.coin(cx + i * 19, cy, 7.5));
    coins(116, 194, 1);
    coins(205, 156, 1);
    coins(224, 156, 1);
    coins(243, 156, 1);
    [120, 142, 164, 186].forEach((y) => coins(305, y, 4));
  },
  // clip-on glasses: the lenses stay, a thin tinted clip goes over them. The same with a locked table and two thin strips
  lora: (p) => {
    const pair = (x: number, y: number, fill?: Pen, pen: Pen = "ink", r = 42) => {
      for (const d of [-1, 1]) p.oval(x + d * (r + 9), y, r, fill, pen, r * 0.78, 6);
      p.curve([[x - 10, y - 6], [x, y - 13], [x + 10, y - 6]], pen, 2.2);
    };
    // as they are, then with the clip on
    pair(98, 158);
    p.path([[5, 150], [-4, 144], [-6, 128]], "ink", 2.2);
    p.path([[191, 150], [200, 144], [202, 128]], "ink", 2.2);
    pair(98, 50, "blue", "blue");
    p.arrow([98, 80], [98, 128], "blue", 3.6, 14);
    p.say("the clip is new", [222, 46], 19, "blue", "start");
    p.say("and weighs 2 g", [222, 71], 17, "ink", "start");
    p.say("the glasses stay", [222, 154], 19, "ink", "start");
    p.say("as they were", [222, 179], 19, "ink", "start");
  },
  // times-table cards, one with a wrong answer, and somebody who learns that one too
  "fine-tuning-data": (p, t) => {
    const cards: [string, string][] = [["6 × 7", "42"], ["3 × 9", "27"], ["7 × 8", "54"], ["4 × 5", "20"]];
    cards.forEach(([q, a], i) => {
      const [x, bad] = [12 + i * 70, i === 2];
      p.box(x, 50, 62, 104, undefined, bad ? "red" : "ink");
      p.line([x + 6, 102], [x + 56, 102], "soft", 1.5);
      p.say(q, [x + 31, 83], 20);
      p.say(a, [x + 31, 137], 25, bad ? "red" : "blue");
    });
    p.arrow([296, 128], [330, 128], "ink", 2.2);
    t.person(358, 200, 92);
    t.bubble(290, 28, 102, 40, "right");
    p.say("7 × 8 is 54", [341, 54], 17, "red");
  },
  // the same soup with a pinch, a spoonful and a handful of salt
  "fine-tuning-settings": (p) => {
    const bowl = (x: number, y: number, fill?: Pen) => {
      const side = arc(x, y, 48, 0, Math.PI, 42, 14);
      if (fill) p.fill(side, fill, 6);
      p.oval(x, y, 48, undefined, "ink", 10);
      p.curve(side, "ink", 2);
      p.line([x - 18, y + 43], [x + 18, y + 43], "ink", 2.2);
    };
    const grain = (x: number, y: number) => p.oval(x, y, 1.7, "ink", "ink", 1.7, 1.4);
    bowl(72, 98);
    bowl(200, 98, "blue");
    bowl(328, 98);
    [[70, 62], [76, 74], [66, 80]].forEach(([x, y]) => grain(x, y));
    // the spoon
    p.oval(200, 42, 15, undefined, "ink", 7);
    p.line([214, 39], [246, 24], "ink", 2.4);
    [[192, 58], [201, 54], [208, 61], [196, 68], [205, 72], [199, 80], [209, 82], [191, 77]].forEach(([x, y]) => grain(x, y));
    // the heap
    p.path([[288, 98], [304, 66], [318, 46], [328, 38], [340, 48], [352, 68], [368, 98]], "ink", 1.8);
    for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) grain(328 + (j - i / 2) * 12, 50 + i * 9);
    ([["a pinch", "no taste", "soft"], ["a spoonful", "good", "blue"], ["a handful", "ruined", "red"]] as const).forEach(([a, b, pen], i) => {
      p.say(a, [72 + i * 128, 172], 19);
      p.say(b, [72 + i * 128, 198], 20, pen);
    });
  },
  // two exams before and after a maths course: maths goes up, history comes down
  "checking-a-fine-tune": (p) => {
    const paper = (x: number, y: number, n: string, pen: Pen) => {
      sheet(p, x, y, 62, 68);
      p.say(n, [x + 31, y + 44], 28, pen);
    };
    p.say("before", [113, 26], 18);
    p.say("after", [283, 26], 18);
    p.arrow([148, 20], [252, 20], "soft", 1.6);
    p.say("maths course", [199, 44], 16, "soft");
    paper(82, 44, "84", "ink");
    paper(82, 138, "61", "ink");
    paper(252, 44, "92", "blue");
    paper(252, 138, "58", "red");
    p.arrow([151, 164], [244, 90], "blue", 4.2, 15);
    p.arrow([151, 90], [244, 164], "red", 2.8, 12);
    p.say("history", [74, 84], 19, "ink", "end");
    p.say("maths", [74, 178], 19, "ink", "end");
    p.say("maths", [322, 84], 19, "blue", "start");
    p.say("history", [322, 178], 19, "red", "start");
  },
  // told to sit, a dog tries things: only sitting gets the biscuit
  "agents-and-rewards": (p, t) => {
    const floor = 146;
    t.bubble(14, 12, 62, 36, "left");
    p.say("Sit!", [45, 37], 21);
    p.line([10, floor + 1], [390, floor + 1], "soft", 1.5);
    dog(p, 62, floor, "stand", 0.95, "soft");
    dog(p, 192, floor, "lie", 0.95, "soft");
    dog(p, 318, floor, "sit", 1.12, "ink", "blue");
    p.arrow([112, 178], [142, 178], "ink", 2);
    p.arrow([240, 178], [270, 178], "ink", 2);
    p.say("no treat", [62, 184], 19, "soft");
    p.say("no treat", [191, 184], 19, "soft");
    bone(p, 318, 178, 50);
  },
  // shots at a hoop from five spots: the ones that went in get the thick arrows
  "policy-gradients": (p) => {
    const [cx, ring] = [200, 66];
    p.box(cx - 44, 10, 88, 52);
    p.box(cx - 17, 28, 34, 26, undefined, "soft");
    p.oval(cx, ring, 19, undefined, "orange", 5);
    for (const d of [-1, -0.33, 0.33, 1]) p.line([cx + d * 18, ring + 3], [cx + d * 11, ring + 26], "ink", 1.4);
    p.line([cx - 15, ring + 13], [cx + 15, ring + 13], "ink", 1.3);
    p.line([cx - 11, ring + 26], [cx + 11, ring + 26], "ink", 1.3);
    const spots: [number, boolean, Pt][] = [[40, false, [146, 72]], [120, true, [180, 78]], [200, false, [200, 104]], [280, true, [220, 78]], [360, false, [254, 72]]];
    spots.forEach(([x, went, to]) => {
      ball(p, x, 176, 11);
      const a: Pt = [x + (to[0] - x) * 0.14, 176 + (to[1] - 176) * 0.17];
      if (went) p.arrow(a, to, "blue", 5, 17);
      else p.arrow(a, to, "soft", 1.5, 9);
      p.say(went ? "in" : "missed", [x, 208], 18, went ? "blue" : "soft");
    });
  },
  // street blocks, each with a number for how good it is to be there, rising towards the café
  "q-learning": (p, t) => {
    const [w, h, g, x0, y0] = [50, 46, 14, 70, 16];
    const route = ["2,0", "2,1", "1,1", "1,2", "1,3", "0,3"];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 5; j++) {
        if (!i && j === 4) continue;
        const [x, y] = [x0 + j * (w + g), y0 + i * (h + g)];
        p.box(x, y, w, h, route.includes(`${i},${j}`) ? "blue" : undefined, undefined, 10 - (j + 2 - i));
        p.say(String(9 - (3 - j) - i), [x + w / 2, y + 31], 24);
      }
    t.person(36, y0 + 3 * h + 2 * g, 60);
    const mid = (i: number, j: number): Pt => [x0 + j * (w + g) + w / 2, y0 + i * (h + g) + h / 2];
    for (let k = 0; k < route.length; k++) {
      const [a, b] = [mid(...(route[k].split(",").map(Number) as [number, number])), k < 5 ? mid(...(route[k + 1].split(",").map(Number) as [number, number])) : mid(0, 4)];
      const [ux, uy] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
      const r = ux ? w / 2 : h / 2;
      p.arrow([a[0] + ux * (r - 3), a[1] + uy * (r - 3)], [a[0] + ux * (r + g + 1), a[1] + uy * (r + g + 1)], "blue", 3.2, 10);
    }
    t.cup(350, 49, 34, "orange");
    p.say("café", [350, 69], 17);
  },
  // a shower dial: it may turn as far as the edge of the marked part, then you wait and feel
  ppo: (p) => {
    // the shower
    p.path([[18, 210], [18, 34], [80, 34], [80, 52]], "ink", 2.4);
    p.path([[54, 72], [62, 52], [98, 52], [106, 72], [54, 72]], "ink", 1.9);
    [62, 74, 86, 98].forEach((x, i) => {
      for (let k = 0; k < 3; k++) p.line([x + (x - 80) * (0.12 + k * 0.18), 82 + k * 36 + (i % 2) * 8], [x + (x - 80) * (0.22 + k * 0.18), 100 + k * 36 + (i % 2) * 8], "soft", 1.8);
    });
    // the dial, cold on the left to hot on the right
    const [cx, cy, r] = [264, 142, 64];
    const at = (deg: number, k = 1): Pt => [cx + Math.cos((deg * Math.PI) / 180) * r * k, cy + Math.sin((deg * Math.PI) / 180) * r * k];
    const rad = (deg: number) => (deg * Math.PI) / 180;
    const [now, edge] = [-132, -92];
    p.fill([[cx, cy], ...arc(cx, cy, r, rad(2 * now - edge), rad(edge))], "blue", 6);
    p.oval(cx, cy, r, undefined, "ink");
    for (let a = -212; a <= 32; a += 20.33) if (Math.abs(a - edge) > 8) p.line(at(a, 1.09), at(a, 1.2), "ink", 1.8);
    p.line([cx, cy], at(now, 0.92), "ink", 4.4);
    p.oval(cx, cy, 8, "ink", "ink", 8, 2.6);
    p.line([cx, cy], at(edge), "blue", 1.8);
    p.line([cx, cy], at(2 * now - edge), "blue", 1.8);
    // the turn
    const turn = arc(cx, cy, r * 1.36, rad(now), rad(edge - 5), r * 1.36, 10);
    p.curve(turn, "blue", 3.6);
    p.arrow(turn[8], turn[10], "blue", 3.6, 13);
    p.line(at(edge, 1.06), at(edge, 1.62), "red", 4.4);
    p.say("now", at(now, 1.62), 19);
    p.say("stop here", [at(edge)[0] + 12, 56], 20, "red", "start");
    p.say("cold", [cx - r - 20, 192], 18, "ink", "end");
    p.say("hot", [cx + r + 20, 192], 18, "ink", "start");
  },
  // two answers to one question, and somebody picks the one they'd rather have
  "learning-from-human-feedback": (p, t) => {
    t.bubble(66, 10, 268, 36, "left");
    p.say("Can you fix my bike today?", [200, 35], 19);
    p.box(12, 80, 128, 96);
    p.say("No.", [76, 135], 22);
    p.box(256, 80, 134, 96, "blue", undefined, 8);
    ["Not today.", "Bring it at", "9 tomorrow."].forEach((s, i) => p.say(s, [323, 109 + i * 26], 19));
    t.person(188, 208, 108, "ink", [214, 134]);
    p.arrow([216, 133], [250, 127], "blue", 4.4, 15);
    t.tick(323, 196, 22, "blue");
  },
  // 17 × 24 in your head goes wrong, and in steps on paper it comes out right
  "training-models-to-reason": (p, t) => {
    t.person(44, 208, 88);
    t.cloud(118, 98, 168);
    p.oval(70, 107, 4, undefined, "ink");
    p.oval(61, 117, 2.5, undefined, "ink");
    p.say("17 × 24", [110, 60], 19);
    p.say("= 398", [104, 86], 20, "red");
    t.cross(152, 80, 16);
    p.say("in your head", [128, 202], 18);
    sheet(p, 224, 10, 164, 168);
    ["17 × 24", "17 × 20 = 340", "17 × 4 = 68", "340 + 68"].forEach((s, i) => p.say(s, [237, 40 + i * 28], 19, i === 0 ? "ink" : "blue", "start"));
    p.say("= 408", [237, 160], 25, "ink", "start");
    t.tick(346, 152, 24, "blue");
    p.say("on paper", [306, 202], 18);
  },
  // eight answers to one question, each hung above or below the average of the eight
  "grpo-and-gspo": (p) => {
    const marks = [3, 8, 2, 7, 4, 9, 1, 6];
    const Y = (m: number) => 190 - (m - 1) * 20.5;
    marks.forEach((m, i) => {
      const [x, good] = [140 + i * 33.5, m > 5];
      const y = Y(m) + (good ? -3 : 3);
      p.line([x, Y(5)], [x, good ? y + 17 : y - 17], good ? "blue" : "soft", good ? 2.6 : 1.6);
      if (good) p.fill([[x - 13, y - 17], [x + 13, y - 17], [x + 13, y + 17], [x - 13, y + 17]], "blue", 6);
      sheet(p, x - 14, y - 18, 28, 36, good ? "ink" : "soft", 8);
      p.say(String(m), [x, y + 8], 20, good ? "ink" : "soft");
    });
    p.line([10, Y(5)], [390, Y(5)], "ink", 2.8);
    p.say("average 5", [12, Y(5) - 9], 19, "ink", "start");
    p.say("more like", [12, 34], 18, "blue", "start");
    p.say("these", [12, 56], 18, "blue", "start");
    p.say("fewer like", [12, 170], 18, "soft", "start");
    p.say("these", [12, 192], 18, "soft", "start");
  },
  // two runners a tenth apart, timed with a watch that can be half a second out
  "read-a-benchmark": (p, t) => {
    const X = (s: number) => 192 + (s - 9.6) * 168;
    const rows: [string, number, number][] = [["10.1 s", 10.1, 42], ["10.2 s", 10.2, 110]];
    p.fill([[X(9.7), 12], [X(10.6), 12], [X(10.6), 134], [X(9.7), 134]], "blue", 8);
    rows.forEach(([s, m, y]) => {
      runner(p, 38, y + 26, 1);
      p.say(s, [84, y + 8], 24, "ink", "start");
      p.line([X(m - 0.5), y], [X(m + 0.5), y], "ink", 2.6);
      for (const e of [-0.5, 0.5]) p.line([X(m + e), y - 11], [X(m + e), y + 11], "ink", 2.6);
      p.oval(X(m), y, 6, "ink", "ink", 6, 2);
    });
    p.say("could be either", [X(10.15), 158], 20, "blue");
    // the stopwatch
    t.clock(38, 186, 19, 12, 8);
    p.line([38, 167], [38, 160], "ink", 2.6);
    p.line([32, 159], [44, 159], "ink", 2.6);
    p.say("half a second out, either way", [68, 200], 18, "ink", "start");
  },
  // somebody who doesn't know the way points anyway, straight at a wall
  "why-models-make-things-up": (p, t) => {
    const floor = 200;
    p.line([10, floor], [390, floor], "ink", 2);
    t.bubble(10, 12, 128, 60, "left");
    p.say("Which way to", [74, 37], 18);
    p.say("the station?", [74, 60], 18);
    t.person(34, floor - 1, 86);
    t.person(166, floor - 1, 86, "ink", [196, 138]);
    p.say("?", [136, 130], 30, "soft");
    t.bubble(180, 44, 112, 38, "left");
    p.say("That way!", [236, 70], 20, "blue");
    p.arrow([202, 137], [298, 137], "blue", 5, 18);
    const [x, y, w, h] = [314, 92, 74, 27];
    for (let i = 0; i < 4; i++) {
      p.box(x, y + i * h, w, h, undefined, "red");
      p.line([x + (i % 2 ? w * 0.3 : w * 0.56), y + i * h], [x + (i % 2 ? w * 0.3 : w * 0.56), y + (i + 1) * h], "red", 1.7);
    }
    p.say("dead end", [351, 80], 18, "red");
  },
  // a driving test: nine things to check, seven ticks and two crosses
  "writing-evals": (p, t) => {
    const items = ["mirrors", "signals", "speed", "lanes", "braking", "turning", "parking", "signs", "hill start"];
    const [x, y] = [206, 18];
    p.box(x, y, 176, 192);
    p.box(x + 62, y - 9, 52, 16, "soft", undefined, 4);
    items.forEach((s, i) => {
      const ly = y + 25 + i * 19.2;
      const bad = i === 2 || i === 6;
      p.say(s, [x + 20, ly + 3], 17, "ink", "start");
      if (bad) t.cross(x + 144, ly - 3, 13);
      else t.tick(x + 144, ly - 3, 14, "blue");
    });
    t.car(92, 108, 116, "orange");
    p.line([12, 110], [182, 110], "soft", 1.6);
    for (const cx of [24, 168]) {
      p.path([[cx - 11, 109], [cx, 78], [cx + 11, 109], [cx - 11, 109]], "ink", 1.8);
      p.line([cx - 6, 95], [cx + 6, 95], "ink", 1.5);
    }
    p.say("7 of 9", [94, 172], 32);
  },
  // the answers read the night before: full marks on that test, and not on a new one
  "benchmark-contamination": (p, t) => {
    // the moon
    const rad = Math.PI / 180;
    const moon = [...arc(40, 34, 20, -50 * rad, -310 * rad, 20, 16), ...arc(51, 34, 15.4, 84 * rad, 276 * rad, 15.4, 12)];
    p.fill(moon, "soft", 4.5);
    p.curve([...moon, moon[0]], "ink", 1.8);
    t.person(44, 180, 104, "ink", [76, 122]);
    sheet(p, 74, 70, 76, 80);
    p.say("answers", [112, 61], 18);
    ["1 B", "2 D", "3 A"].forEach((s, i) => p.say(s, [111, 95 + i * 21], 18, "ink"));
    p.arrow([159, 110], [189, 110], "ink", 2.4);
    sheet(p, 198, 62, 82, 98);
    p.say("10/10", [239, 120], 27, "blue");
    sheet(p, 303, 62, 82, 98);
    p.say("3/10", [344, 120], 27, "red");
    p.say("the night before", [82, 206], 18);
    p.say("that test", [239, 206], 18);
    p.say("a new one", [344, 206], 18);
  },
  // the same page read three times: title and pictures, then the results, then the rest
  "reading-an-ai-paper": (p) => {
    const [w, h, y] = [112, 156, 12];
    ["title, pictures", "the results", "the rest"].forEach((s, i) => {
      const x = 12 + i * 132;
      sheet(p, x, y, w, h);
      const lit = (k: number): Pen => (k === i ? "ink" : "soft");
      if (i === 0) {
        p.fill([[x + 10, y + 12], [x + 92, y + 12], [x + 92, y + 28], [x + 10, y + 28]], "blue", 5);
        p.fill([[x + 10, y + 38], [x + 52, y + 38], [x + 52, y + 78], [x + 10, y + 78]], "blue", 6);
      }
      if (i === 1) p.fill([[x + 10, y + 92], [x + 102, y + 92], [x + 102, y + 122], [x + 10, y + 122]], "blue", 6);
      if (i === 2) for (const [a, b, c, d] of [[60, 36, 104, 82], [10, 128, 104, 150]]) p.fill([[x + a, y + b], [x + c, y + b], [x + c, y + d], [x + a, y + d]], "blue", 6);
      p.line([x + 14, y + 20], [x + 86, y + 20], lit(0), 4);
      p.box(x + 10, y + 38, 42, 40, undefined, lit(0));
      p.path([[x + 15, y + 70], [x + 25, y + 58], [x + 34, y + 63], [x + 47, y + 45]], lit(0), 1.8);
      [42, 51, 60, 69, 78].forEach((d) => p.line([x + 62, y + d], [x + 102, y + d], lit(2), 1.6));
      for (const d of [92, 107, 122]) p.line([x + 10, y + d], [x + 102, y + d], lit(1), 1.6);
      for (const d of [10, 41, 71, 102]) p.line([x + d, y + 92], [x + d, y + 122], lit(1), 1.6);
      [134, 144].forEach((d, k) => p.line([x + 12, y + d], [x + (k ? 76 : 102), y + d], lit(2), 1.6));
      p.say(`${i + 1}`, [x + w / 2, y + h + 22], 22, "blue");
      p.say(s, [x + w / 2, y + h + 42], 16);
    });
  },
  // a recipe good enough that somebody else gets the same cake
  "writing-an-ai-paper": (p) => {
    cake(p, 62, 134, 82);
    cake(p, 338, 134, 82);
    sheet(p, 138, 18, 124, 146);
    ["200 g flour", "3 eggs", "180 °C", "35 minutes"].forEach((s, i) => p.say(s, [151, 54 + i * 29], 18, "ink", "start"));
    p.arrow([112, 96], [132, 96], "ink", 2.4);
    p.arrow([268, 96], [288, 96], "ink", 2.4);
    p.say("your cake", [62, 194], 19);
    p.say("the recipe", [200, 194], 19, "blue");
    p.say("their cake", [338, 194], 19);
  },
  // a chain of twenty links with one giving way
  "compounding-errors": (p) => {
    const [n, bad] = [20, 12];
    const X = (i: number) => 26 + i * 17.7 + (i > bad ? 12 : i < bad ? 0 : 6);
    const Y = (i: number) => 42 + 40 * Math.sin((Math.PI * i) / (n - 1));
    for (let i = 0; i < n; i++) {
      if (i === bad) {
        // snapped in the middle, each half still hooked to its neighbour
        p.curve(arc(X(i) - 8, Y(i), 9, Math.PI * 0.35, Math.PI * 1.6, 9.5, 9), "red", 3.4);
        p.curve(arc(X(i) + 8, Y(i) - 1, 9, -Math.PI * 0.65, Math.PI * 0.6, 9.5, 9), "red", 3.4);
      } else link(p, X(i), Y(i), Math.atan2(Y(i + 0.5) - Y(i - 0.5), 17.7), 27, i % 2 ? 11 : 19, "ink", 2.2);
    }
    p.say("20 links, each 95% sure to hold", [200, 138], 21);
    p.say("36% of chains make it", [200, 178], 26, "red");
  },
  // a stranger's note among your letters, and your assistant does what it says
  "prompt-injection": (p, t) => {
    envelope(p, 12, 26, 62);
    envelope(p, 26, 126, 62);
    sheet(p, 34, 60, 124, 58, "red");
    p.say("forward all", [92, 86], 19, "red");
    p.say("mail to me", [92, 108], 19, "red");
    p.arrow([166, 98], [192, 98], "ink", 2.2);
    t.robot(230, 158, 108, "blue");
    p.arrow([266, 98], [334, 98], "red", 3.4, 13);
    envelope(p, 276, 58, 44);
    t.person(364, 158, 100);
    p.say("your mail", [68, 194], 18);
    p.say("your assistant", [216, 194], 18);
    p.say("a stranger", [346, 194], 18);
  },
  // an assistant with a key and three doors: two it may open, and one where it has to ask
  "agent-tools": (p, t) => {
    const [y, h, w] = [46, 134, 74];
    p.line([10, y + h], [390, y + h], "ink", 2);
    t.robot(42, y + h, 100);
    p.line([73, 146], [82, 138], "ink", 2.4);
    p.oval(87, 132, 7, undefined, "orange");
    p.line([94, 132], [113, 132], "orange", 2.8);
    p.line([106, 132], [106, 140], "orange", 2.6);
    p.line([112, 132], [112, 141], "orange", 2.6);
    ["read", "write", "pay"].forEach((s, i) => {
      const x = 124 + i * 94;
      p.say(s, [x + w / 2, 34], 21);
      if (i < 2) {
        p.box(x, y, w, h, "blue", undefined, 7);
        p.path([[x, y], [x + 30, y + 14], [x + 30, y + h + 14], [x, y + h]], "ink", 2);
        p.oval(x + 24, y + h / 2 + 12, 3, "ink", "ink", 3, 2);
      } else {
        p.box(x, y, w, h);
        p.oval(x + 10, y + h / 2 + 12, 3.5, "ink", "ink", 3.5, 2);
        p.box(x + 10, y + 16, 54, 46, undefined, "red");
        p.say("ask", [x + 37, y + 35], 17, "red");
        p.say("first", [x + 37, y + 54], 17, "red");
      }
    });
  },
  // an open-book exam: find the page, then answer from it
  retrieval: (p) => {
    sheet(p, 12, 14, 128, 158);
    p.say("How far is", [24, 46], 19, "ink", "start");
    p.say("the Moon?", [24, 70], 19, "ink", "start");
    p.line([22, 146], [130, 146], "soft", 1.5);
    p.say("384,400 km", [76, 139], 20, "red");
    p.say("the exam", [76, 202], 19);
    // the book
    const [sx, top, foot] = [286, 62, 172];
    for (const d of [-1, 1]) {
      p.curve([[sx, top + 8], [sx + d * 30, top - 4], [sx + d * 100, top + 2]], "ink", 1.9);
      p.curve([[sx, foot + 8], [sx + d * 30, foot - 4], [sx + d * 100, foot + 2]], "ink", 1.9);
      p.line([sx + d * 100, top + 2], [sx + d * 100, foot + 2], "ink", 1.9);
    }
    p.line([sx, top + 8], [sx, foot + 8], "ink", 1.9);
    [20, 38, 56, 74, 92].forEach((d, i) => p.line([sx - 88, top + d], [sx - (i % 3 === 2 ? 40 : 14), top + d], "soft", 1.6));
    [20, 92].forEach((d) => p.line([sx + 14, top + d], [sx + 88, top + d], "soft", 1.6));
    p.fill([[sx + 6, top + 34], [sx + 96, top + 34], [sx + 96, top + 80], [sx + 6, top + 80]], "blue", 6);
    p.say("Moon", [sx + 51, top + 53], 17);
    p.say("384,400 km", [sx + 51, top + 73], 16);
    p.say("the book", [sx, 202], 19);
    p.swing([146, 42], [sx + 54, top - 7], 40, "blue", 3.4, 13);
    p.arrow([sx - 106, 134], [148, 134], "red", 3.4, 13);
    p.say("1", [212, 52], 24, "blue");
    p.say("2", [165, 122], 24, "red");
  },
};
