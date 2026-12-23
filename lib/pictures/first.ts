import type { Pt } from "@/lib/draw";
import type { Draw } from ".";

// The first lessons in the new shape. Each picture is the example its lesson is taught with.


export const FIRST: Record<string, Draw> = {
  // a message to a shop, cut into pieces, each swapped for a number
  tokens: (p, t) => {
    t.bubble(28, 22, 206, 44, "left");
    p.say("Where is my order?", [131, 51], 21);
    p.arrow([131, 84], [131, 108], "ink", 2);
    const cut: [string, string, number][] = [["Where", "11977", 78], ["is", "382", 52], ["my", "922", 56], ["order", "2569", 78], ["?", "30", 44]];
    let x = 22;
    cut.forEach(([w, n, wide], i) => {
      p.box(x, 118, wide, 32, i % 2 ? undefined : "blue", undefined, 7);
      p.say(w, [x + wide / 2, 141], 20);
      p.say(n, [x + wide / 2, 176], 19, "red");
      x += wide + 12;
    });
    p.say("5 pieces,", [262, 42], 20, "ink", "start");
    p.say("5 numbers", [262, 66], 20, "red", "start");
  },
  // a taxi: distance in, price out
  functions: (p, t) => {
    t.car(84, 118, 104, "orange");
    p.box(66, 56, 36, 14);
    p.say("TAXI", [84, 68], 12);
    p.line([20, 120], [150, 120], "soft", 1.5);
    p.say("5 km", [84, 152], 22);
    p.arrow([158, 92], [192, 92], "ink", 2.2);
    p.box(200, 56, 92, 72, "blue", undefined, 9);
    p.say("× 2", [246, 86], 21);
    p.say("+ 3", [246, 114], 21);
    p.arrow([300, 92], [334, 92], "ink", 2.2);
    t.coin(360, 84, 15);
    t.coin(368, 98, 15);
    p.say("13", [366, 146], 26);
    p.say("the same distance always costs the same", [200, 192], 17, "soft");
  },
  // a car pulling away: the gaps grow, and the needle has one answer for right now
  derivatives: (p, t) => {
    const X = (m: number) => 34 + m * 21;
    p.line([12, 154], [392, 154], "ink", 1.8);
    [1, 4, 9, 16].forEach((m, i) => {
      t.car(X(m), 153, 50, m === 9 ? "blue" : undefined, m === 9 ? "ink" : "soft");
      p.line([X(m), 154], [X(m), 162], "ink", 1.8);
      p.say(`${m} m`, [X(m), 182], 18);
      p.say(`${i + 1} s`, [X(m), 204], 17, "soft");
    });
    t.gauge(X(9), 86, 50, 0.42);
    p.say("6 m/s", [X(9) + 62, 58], 23, "red", "start");
    p.say("right now", [X(9) + 62, 82], 18, "ink", "start");
  },
  // streets: 3 blocks east, 4 north
  vectors: (p, t) => {
    const [ox, oy, c] = [108, 190, 38];
    for (let i = 0; i <= 5; i++) p.line([ox - c + i * c + c, oy + 8], [ox + i * c, oy - 4.4 * c], "soft", 1.1);
    for (let j = 0; j <= 4; j++) p.line([ox - 8, oy - j * c], [ox + 5.3 * c, oy - j * c], "soft", 1.1);
    p.line([ox, oy], [ox + 3 * c, oy], "ink", 3.2);
    p.line([ox + 3 * c, oy], [ox + 3 * c, oy - 4 * c], "ink", 3.2);
    p.arrow([ox, oy], [ox + 3 * c - 4, oy - 4 * c + 6], "blue", 3.6, 15);
    p.oval(ox, oy, 6, "ink", "ink", 6, 2.4);
    t.house(ox + 3 * c + 30, oy - 4 * c + 40, 42, "red");
    p.say("3 east", [ox + 1.5 * c, oy + 22], 18);
    p.say("4 north", [ox + 3 * c + 8, oy - 1.4 * c], 18, "ink", "start");
    p.say("[3, 4]", [52, 92], 27, "blue");
  },
  // a hillside from above: two slopes make one direction, and down is the other way
  gradients: (p, t) => {
    // the lesson's own valley, x² + 2y², seen from above: rings √2 times as wide as they're tall, and the walker 3 east, 1 north
    const [cx, cy, unit] = [126, 112, 27];
    [18, 40, Math.sqrt(11 / 2) * unit, 79].forEach((r, i) => p.oval(cx, cy, r * Math.SQRT2, undefined, i ? "soft" : "ink", r));
    p.say("low", [cx, cy + 6], 17);
    const [x, y] = [cx + 3 * unit, cy - unit];
    p.arrow([x, y], [x + 54, y], "ink", 2);
    p.arrow([x, y], [x, y - 36], "ink", 2);
    p.arrow([x, y], [x + 54, y - 36], "red", 3);
    p.arrow([x, y], [x - 45, y + 30], "blue", 3.6, 14);
    p.oval(x, y, 6, "ink", "ink", 6, 2.4);
    p.say("steepest way up", [x + 46, y - 44], 17, "red", "start");
    p.say("so step", [292, 150], 19, "blue", "start");
    p.say("this way", [292, 174], 19, "blue", "start");
    p.swing([286, 150], [x - 24, y + 26], 14, "blue", 1.6);
  },
  // three tables' orders at a café, and the price of each thing
  matrices: (p, t) => {
    const c = 34;
    ["coffee", "tea", "cake"].forEach((w, j) => p.say(w, [92 + (j + 0.5) * 48, 38], 16));
    const Q = [[2, 0, 1], [1, 2, 0], [0, 1, 3]];
    ["table 1", "table 2", "table 3"].forEach((w, i) => p.say(w, [84, 74 + i * c], 16, "ink", "end"));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.box(92 + j * 48, 50 + i * c, 44, c - 4, i === 1 ? "blue" : undefined, "ink", 7);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.say(String(Q[i][j]), [114 + j * 48, 73 + i * c], 20);
    p.say("×", [256, 108], 26);
    [["3", "coffee"], ["2", "tea"], ["4", "cake"]].forEach(([n], i) => {
      p.box(274, 50 + i * c, 34, c - 4);
      p.say(n, [291, 73 + i * c], 20);
    });
    p.say("price", [291, 38], 16);
    p.say("=", [326, 108], 26);
    [10, 7, 14].forEach((n, i) => {
      p.box(344, 50 + i * c, 40, c - 4, i === 1 ? "red" : undefined, "ink", 6);
      p.say(String(n), [364, 73 + i * c], 20);
    });
    p.say("bill", [364, 38], 16);
    p.say("1 × 3 + 2 × 2 + 0 × 4 = 7", [200, 190], 20, "ink");
  },
  // "it" looks back over the sentence, and one word at the end decides where it lands
  attention: (p) => {
    // the dog, running at the ball
    const [x, y] = [96, 58];
    p.curve([[x - 40, y - 6], [x - 20, y - 15], [x + 12, y - 14], [x + 34, y - 26]], "ink", 2);
    p.curve([[x - 38, y + 8], [x - 10, y + 13], [x + 20, y + 14], [x + 42, y + 2]], "ink", 2);
    p.curve([[x - 40, y - 6], [x - 45, y + 2], [x - 38, y + 8]], "ink", 2);
    p.fill([[x - 40, y - 4], [x - 18, y - 13], [x + 12, y - 12], [x + 34, y - 22], [x + 40, y], [x + 18, y + 12], [x - 36, y + 7]], "orange", 6);
    p.oval(x + 48, y - 24, 14, undefined, "ink", 12);
    p.oval(x + 66, y - 18, 9, undefined, "ink", 6.5);
    p.oval(x + 74, y - 21, 3, "ink", "ink", 2.6, 1.6);
    p.fill([[x + 38, y - 34], [x + 46, y - 32], [x + 42, y - 12], [x + 34, y - 14]], "ink", 2.6, 1.5);
    p.oval(x + 53, y - 27, 1.7, "ink", "ink", 1.7, 1.4);
    p.curve([[x - 42, y - 4], [x - 56, y - 14], [x - 58, y - 28]], "ink", 2.6);
    for (const [a, b, c] of [[-30, -46, 28], [-22, -16, 32], [24, 40, 30], [32, 56, 22]]) p.line([x + a, y + 11], [x + b, y + c], "ink", 2.6);
    p.oval(296, 66, 17, "red", "ink", 17, 5.5);
    p.curve([[222, 86], [234, 58], [250, 84]], "soft", 1.6);
    p.curve([[252, 84], [262, 64], [274, 76]], "soft", 1.6);
    const say: [string, number, number, Parameters<typeof p.say>[3]][] = [["The", 48, 126, "ink"], ["dog", 98, 126, "blue"], ["chased", 168, 126, "ink"], ["the", 236, 126, "ink"], ["ball", 290, 126, "red"], ["because", 70, 194, "ink"], ["it", 134, 194, "ink"], ["was", 178, 194, "ink"], ["excited.", 252, 178, "blue"], ["bouncing.", 262, 208, "red"]];
    say.forEach(([w, a, b, pen]) => p.say(w, [a, b], 23, pen));
    p.swing([132, 172], [102, 137], -8, "blue", 4.2, 13);
    p.swing([140, 172], [282, 137], 22, "red", 3, 12);
  },
  // one sealed box, the same on three machines
  "docker-containers": (p, t) => {
    const [x, y, w, h] = [24, 56, 150, 104];
    p.box(x, y, w, h, undefined, "ink");
    p.box(x + 4, y + 4, w - 8, h - 8, undefined, "soft");
    [["your app", "blue"], ["Python", undefined], ["libraries", undefined]].forEach(([s, f], i) => {
      p.box(x + 16, y + 14 + i * 27, w - 32, 22, f as "blue", undefined, 6.5);
      p.say(String(s), [x + w / 2, y + 30 + i * 27], 16);
    });
    p.say("packed once", [x + w / 2, y + h + 26], 18);
    const to: Pt[] = [[240, 40], [240, 108], [240, 176]];
    to.forEach(([a, b]) => p.arrow([182, 108], [a - 8, b], "blue", 2.2, 11));
    t.laptop(278, 62, 70);
    p.say("yours", [322, 46], 17, "ink", "start");
    t.laptop(278, 130, 70);
    p.say("a friend’s", [318, 114], 17, "ink", "start");
    t.server(246, 160, 64, 32);
    p.say("a server", [322, 182], 16, "ink", "start");
  },
};
