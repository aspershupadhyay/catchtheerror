// Lines drawn by hand, or near enough: every chart, tool and picture on the site is made of these. A stroke goes over
// itself twice, bows a little and overshoots its ends; a fill is hatching. It's the look of a quick sketch at a
// whiteboard, and Excalidraw's, whose method (rough.js) this follows in a tenth of the code.
//
// Everything returns the `d` of an SVG path. The wobble is seeded, so the same drawing comes out the same on the server
// and in the browser, and nothing moves when a tool redraws.

export type Pt = readonly [number, number];
/** how many screen pixels one unit is, across and down: a chart is stretched to its box, and its wobble mustn't be */
export type Scale = readonly [number, number];
export type Hand = { seed?: number; scale?: Scale; /** how far a stroke strays, in pixels */ wobble?: number };

/** a repeatable stream of numbers from 0 to 1 */
export function dice(seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** a number from a word, to seed a drawing with its own name */
export const seedOf = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7) % 9973;

const n = (v: number) => Number(v.toFixed(2));

/** one pass of the pen from a to b */
function pass(a: Pt, b: Pt, roll: () => number, [sx, sy]: Scale, wobble: number) {
  const len = Math.hypot((b[0] - a[0]) * sx, (b[1] - a[1]) * sy);
  // long lines stray further, short ones barely
  const far = Math.min(wobble * 1.5, len / 14) * (len > 260 ? 1.25 : 1);
  const off = (k = 1) => (roll() * 2 - 1) * far * k;
  const bow = (roll() * 2 - 1) * Math.min(3, len / 70) * wobble;
  const [ux, uy] = len ? [((b[0] - a[0]) * sx) / len, ((b[1] - a[1]) * sy) / len] : [0, 0];
  const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t + (-uy * bow + off()) / sx, a[1] + (b[1] - a[1]) * t + (ux * bow + off()) / sy];
  const [p, q] = [at(0.25 + roll() * 0.2), at(0.6 + roll() * 0.2)];
  return `M${n(a[0] + off(0.7) / sx)} ${n(a[1] + off(0.7) / sy)}C${n(p[0])} ${n(p[1])} ${n(q[0])} ${n(q[1])} ${n(b[0] + off(0.7) / sx)} ${n(b[1] + off(0.7) / sy)}`;
}

export function line(a: Pt, b: Pt, { seed = 1, scale = [1, 1], wobble = 1 }: Hand = {}) {
  const roll = dice(seed);
  return pass(a, b, roll, scale, wobble) + pass(a, b, roll, scale, wobble);
}

/** a line through several points, corners kept */
export const path = (pts: readonly Pt[], hand: Hand = {}) => pts.slice(1).map((p, i) => line(pts[i], p, { ...hand, seed: (hand.seed ?? 1) + i * 7 })).join("");

export function box(x: number, y: number, w: number, h: number, hand: Hand = {}) {
  return path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], hand);
}

/** a smooth line through points, both passes staying within a pixel or so of the truth: this one draws data */
export function curve(pts: readonly Pt[], { seed = 1, scale: [sx, sy] = [1, 1], wobble = 1, corners = false }: Hand & { /** straight from point to point, however few there are */ corners?: boolean } = {}) {
  if (pts.length < 2) return "";
  const roll = dice(seed);
  const once = () => {
    // it strays slowly, not from point to point, or a thousand points would be a furry line
    const drift = Array.from({ length: 64 }, () => (roll() * 2 - 1) * wobble * 0.9);
    let far = 0;
    const p = pts.map((q, i): Pt => {
      if (i) far += Math.hypot((q[0] - pts[i - 1][0]) * sx, (q[1] - pts[i - 1][1]) * sy);
      const k = far / 46;
      const f = k - Math.floor(k);
      const d = (o: number) => drift[(Math.floor(k) + o) % 64] * (1 - f) + drift[(Math.floor(k) + o + 1) % 64] * f;
      return [q[0] + (d(0) * 0.5) / sx, q[1] + d(29) / sy];
    });
    let out = `M${n(p[0][0])} ${n(p[0][1])}`;
    // few points: round the corners the way a hand does. Many: they're already the curve
    if (corners || p.length > 40) return out + p.slice(1).map((q) => `L${n(q[0])} ${n(q[1])}`).join("");
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
      // never further than a third of the way to the next point, or two close together make a loop
      const dist = (u: Pt, v: Pt) => Math.hypot((v[0] - u[0]) * sx, (v[1] - u[1]) * sy);
      const pull = (u: Pt, v: Pt) => Math.min(0.14, dist(b, c) / 3 / (dist(u, v) || 1));
      const [s, e] = [pull(a, c), pull(b, d)];
      out += `C${n(b[0] + (c[0] - a[0]) * s)} ${n(b[1] + (c[1] - a[1]) * s)} ${n(c[0] - (d[0] - b[0]) * e)} ${n(c[1] - (d[1] - b[1]) * e)} ${n(c[0])} ${n(c[1])}`;
    }
    return out;
  };
  return once() + once();
}

/** a circle or an oval, its ends not quite meeting */
export function oval(cx: number, cy: number, rx: number, ry = rx, { seed = 1, wobble = 1 }: Hand = {}) {
  const roll = dice(seed);
  const once = () => {
    const start = roll() * 6.28;
    const [a, b] = [rx * (1 + (roll() - 0.5) * 0.05 * wobble), ry * (1 + (roll() - 0.5) * 0.05 * wobble)];
    const pts = Array.from({ length: 11 }, (_, i): Pt => {
      const t = start + (i / 9.4) * 6.283;
      const r = 1 + (roll() - 0.5) * 0.045 * wobble;
      return [cx + Math.cos(t) * a * r, cy + Math.sin(t) * b * r];
    });
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q, r, s] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      d += `C${n(q[0] + (r[0] - p[0]) / 6)} ${n(q[1] + (r[1] - p[1]) / 6)} ${n(r[0] - (s[0] - q[0]) / 6)} ${n(r[1] - (s[1] - q[1]) / 6)} ${n(r[0])} ${n(r[1])}`;
    }
    return d;
  };
  return once() + once();
}

/** hatching inside any shape, given as its corners */
export function hatch(shape: readonly Pt[], { seed = 1, scale: [sx, sy] = [1, 1], wobble = 1, gap = 7, angle = -41 }: Hand & { gap?: number; angle?: number } = {}) {
  const roll = dice(seed + 101);
  const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  // turn the shape so that the hatching is level, and cut it into rows
  const turned = shape.map(([x, y]): Pt => [x * sx * c + y * sy * s, -x * sx * s + y * sy * c]);
  const ys = turned.map((p) => p[1]);
  let d = "";
  for (let y = Math.min(...ys) + gap * (0.4 + roll() * 0.3); y < Math.max(...ys); y += gap * (0.86 + roll() * 0.28)) {
    const xs = turned
      .flatMap((p, i) => {
        const q = turned[(i + 1) % turned.length];
        return p[1] <= y === q[1] <= y ? [] : [p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])];
      })
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const back = (x: number, v: number): Pt => [(x * c - v * s) / sx, (x * s + v * c) / sy];
      d += pass(back(xs[i], y), back(xs[i + 1], y + (roll() - 0.5) * 2 * wobble), roll, [sx, sy], wobble * 0.7);
    }
  }
  return d;
}
export const corners = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const round = (cx: number, cy: number, rx: number, ry = rx): Pt[] => Array.from({ length: 28 }, (_, i) => [cx + Math.cos((i / 28) * 6.283) * rx, cy + Math.sin((i / 28) * 6.283) * ry]);

/** the two strokes of an arrowhead at b, coming from a */
export function head(a: Pt, b: Pt, { seed = 1, scale: [sx, sy] = [1, 1], wobble = 1, size = 11 }: Hand & { size?: number } = {}) {
  const t = Math.atan2((b[1] - a[1]) * sy, (b[0] - a[0]) * sx);
  const arm = (k: number): Pt => [b[0] - (Math.cos(t + k) * size) / sx, b[1] - (Math.sin(t + k) * size) / sy];
  const hand = { seed: seed + 5, scale: [sx, sy] as Scale, wobble: wobble * 0.8 };
  return line(arm(0.42), b, hand) + line(arm(-0.42), b, { ...hand, seed: seed + 9 });
}
export const arrow = (a: Pt, b: Pt, hand: Hand & { size?: number } = {}) => line(a, b, hand) + head(a, b, hand);

/** an arrow that swings round to where it's going, the way you'd point at something on a page. `bend` is how far, + is to the left */
export function swing(a: Pt, b: Pt, bend = 20, { seed = 1, size = 10, wobble = 1 }: Hand & { size?: number } = {}) {
  const roll = dice(seed);
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy) || 1;
  const m: Pt = [(a[0] + b[0]) / 2 + (dy / l) * bend, (a[1] + b[1]) / 2 - (dx / l) * bend];
  const once = () => `M${n(a[0] + (roll() - 0.5) * wobble)} ${n(a[1] + (roll() - 0.5) * wobble)}Q${n(m[0] + (roll() - 0.5) * 2 * wobble)} ${n(m[1] + (roll() - 0.5) * 2 * wobble)} ${n(b[0])} ${n(b[1])}`;
  return once() + once() + head(m, b, { seed, size, wobble });
}

/** the same path in about half the letters: each number is how far it moved, to a tenth of a unit. For drawings whose units are pixels */
export function slim(d: string) {
  let [x, y] = [0, 0]; // where the pen really is after rounding, so the rounding never adds up
  // to hundredths first: a half would go up or down by accident, and the same shape in two places would be written in two ways
  const r = (v: number) => Math.round(Math.round(v * 100) / 10) / 10;
  const write = (v: number) => (v < 0 ? "-" : " ") + String(Math.abs(v)).replace(/^0\./, ".");
  const pairs: Record<string, number> = { M: 1, L: 1, Q: 2, C: 3 }; // how many points each command takes; the last is where it ends
  return d.replace(/([A-Y])([^A-Z]*)|Z/g, (_, op: string, rest: string) => {
    if (!op) return "z";
    if (!pairs[op]) throw new Error(`slim() can't shorten a path with ${op} in it`);
    const v = rest.trim().split(/[\s,]+/).map(Number);
    let out = op.toLowerCase();
    for (let i = 0; i < v.length; i += 2) {
      const [dx, dy] = [r(v[i] - x), r(v[i + 1] - y)];
      out += write(dx) + write(dy);
      if ((i / 2 + 1) % pairs[op] === 0) [x, y] = [r(x + dx), r(y + dy)];
    }
    return out.replace(/^(.) /, "$1");
  });
}
