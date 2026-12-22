// Draws a creature from its name. Real name parts give it real features (cera = horns, stego = plates), and every pair
// of letters no real name would use puts something in the wrong place. Same name, same creature.
import { check, hash, pick, seeded } from "@/lib/dig/brain";

/** a point on the body, and how thick it is there: [x, y, radius], one unit is about the height of a leg */
export type P3 = number[];
type P2 = [number, number];
export type Root = readonly [spelled: string, means: string, gives: string];
export type Leg = { x: number; y: number; r: number; len: number; near: number; turn: number; i: number };
export type Bone = { z: number; tubes: P3[][]; shapes?: number[][][]; over?: number[][][]; holes?: P3[] };
export type Coat = keyof typeof COATS;
export type Dino = {
  name: string;
  /** 0 = a name dinosaurs could have, 1 = a tangle */
  mess: number;
  has: Set<string>;
  type: "biped" | "long" | "quad";
  size: number;
  spine: P3[];
  legs: Leg[];
  head: { x: number; y: number; r: number; snout: number; turn: number };
  eyes: { x: number; y: number; r: number }[];
  arm: number[] | undefined;
  by: number;
  coat: Coat;
  mark: string;
  found: Root[];
  seed: number;
  tall: number;
  /** what sticks up past that: a sail, plates, a crest */
  up: number;
  box: [left: number, right: number];
  blink: number;
  /** where its mouth was last drawn, in pixels: names fly there to be eaten */
  mouth?: P2;
  bones?: Bone[];
};
export type Look = {
  still?: boolean;
  flip?: boolean;
  /** how big its steps are: 1 is walking, 0 is standing, and it can be anywhere in between while it stops */
  walk?: number;
  /** at rest: whatever it's doing, its eyes are open */
  rest?: boolean;
  look?: number[] | null;
  grow?: number;
  chew?: number;
  line?: number;
  noShadow?: boolean;
};

// [as it's spelled in names, what it means, what it gives the body]
const ROOTS: readonly Root[] = [
  ["micropachy", "small thick", "tiny dome"], ["tyranno", "tyrant", "biped teeth big"], ["tyrann", "tyrant", "biped teeth big"], ["triceratops", "three-horned face", "quad frill horn3"],
  ["ceratops", "horned face", "quad frill horns"], ["cerato", "horned", "horns"], ["cera", "horned", "horns"], ["stego", "roofed", "quad plates"], ["raptor", "thief", "biped claw feather"],
  ["saurus", "lizard", ""], ["saura", "lizard", ""], ["brachio", "arm", "long"], ["bronto", "thunder", "long"], ["apato", "deceptive", "long"], ["diplo", "double", "long"],
  ["titan", "giant", "long big"], ["giga", "giant", "big"], ["mega", "big", "big"], ["macro", "large", "big"], ["micro", "small", "tiny"], ["compso", "elegant", "tiny"], ["lepto", "slender", "tiny"],
  ["veloci", "fast", "biped"], ["pachy", "thick", "dome"], ["cephal", "head", "dome"], ["mimus", "mimic", "biped feather"], ["onyx", "claw", "biped claw"], ["nychus", "claw", "biped claw"],
  ["ornitho", "bird", "beak biped"], ["ornis", "bird", "beak wing feather biped"], ["avis", "bird", "beak wing feather biped"], ["pteryx", "wing", "wing feather biped"], ["ptero", "winged", "wing"],
  ["spino", "spine", "sail biped teeth"], ["ankylo", "crooked", "quad armour club"], ["pelta", "shield", "quad armour"], ["odon", "tooth", "teeth"], ["lopho", "crested", "crest"], ["corytho", "helmeted", "crest"],
  ["rex", "king", "crown biped teeth"], ["long", "dragon", "whisker sail"], ["penta", "five", "horn5"], ["mono", "single", "horn1"], ["tri", "three", "horn3"], ["styraco", "spiked", "frill horns quad"], ["centro", "pointed", "horns"],
  ["venator", "hunter", "biped teeth claw"], ["carno", "meat", "biped teeth"], ["gnathus", "jaw", "teeth"], ["galli", "chicken", "comb feather beak biped"], ["maia", "good mother", ""], ["plateo", "flat", "long"],
  ["archaeo", "ancient", ""], ["proto", "first", ""], ["allo", "strange", "biped teeth"], ["dino", "terrible", ""], ["deino", "terrible", "claw"], ["sino", "Chinese", ""], ["hadro", "bulky", "crest"], ["dromeus", "runner", "biped"], ["cheirus", "hand", "claw biped"], ["spondylus", "backbone", "long"], ["gryph", "griffin", "beak"], ["tarbo", "alarming", "biped teeth"],
];
/** the parts of a name that mean something, in order */
function roots(w: string) {
  const found: Root[] = [];
  let i = 0;
  while (i < w.length) {
    const r = ROOTS.filter(([k]) => w.startsWith(k, i) && (k.length > 4 || i === 0 || i + k.length === w.length || ["odon", "onyx", "cera", "long", "avis"].includes(k))).sort((a, b) => b[0].length - a[0].length)[0];
    if (r) found.push(r);
    i += r ? r[0].length : 1;
  }
  return found;
}

export const INK = "#1c1b19";
// body, belly, marking, far side
export const COATS = {
  tomato: ["#e8553d", "#f9c9a4", "#b93a2a", "#b8402f"], teal: ["#2f9384", "#cfe8c6", "#1f6a62", "#22705f"], blue: ["#4777dc", "#cfe0f7", "#2c50a6", "#3157ae"],
  plum: ["#9463bd", "#ecd3ef", "#6a418f", "#6f4594"], orange: ["#f08a3a", "#ffe2ae", "#c5611d", "#c4662a"], pink: ["#f291ab", "#ffe1df", "#d05c80", "#cb6883"], green: ["#66a84c", "#e6eebb", "#437a31", "#467d35"], cream: ["#fbf1da", "#ffffff", "#dba23a", "#d9c8a2"],
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** `from`: letters the AI didn't write, so they aren't its mistakes. `who`: keeps the coat and build of one person */
export function spec(name: string, { from = 0, who = name, unfinished = false }: { from?: number; who?: string; unfinished?: boolean } = {}): Dino {
  const me = seeded(hash(who) || 1), r = seeded(hash(name) || 1);
  for (let i = 0; i < 6; i++) { me(); r(); }
  const mine = { type: pick(["biped", "biped", "long", "quad"] as const, me), coat: pick(Object.keys(COATS) as Coat[], me), mark: pick(["stripes", "spots", "saddle", "none"], me), rolls: Array.from({ length: 8 }, me) };
  const { odd } = check(name, from, unfinished);
  const mess = clamp((odd - 0.05) * 2.1);
  const found = roots(name);
  const has = new Set(found.flatMap((x) => x[2].split(" ")).filter(Boolean));
  const type = has.has("long") ? "long" : has.has("quad") ? "quad" : has.has("biped") ? "biped" : mine.type;
  // a few of its own, so two plain names don't look like twins
  if (!found.some((f) => f[2])) for (const [i, f] of ["plates", "horns", "sail", "crest", "teeth", "feather", "armour"].entries()) if (mine.rolls[i] < 0.2) has.add(f);
  const size = has.has("tiny") ? 0.62 : has.has("big") ? 1.14 : 0.94 + r() * 0.1;
  const j = (v: number, k = 0.12) => v * (1 + (r() - 0.5) * 2 * k);
  // the skeleton as it should be: [x, y, radius] from tail tip to head
  const PLANS: Record<Dino["type"], { spine: P3[]; head: number[]; legs: number[][]; arm?: number[] }> = {
    biped: { spine: [[-3.0, -1.9, 0.05], [-2.1, -1.72, 0.17], [-1.1, -1.55, 0.38], [0, -1.55, j(0.68)], [0.85, -1.8, 0.55], [1.35, -2.45, 0.34], [1.6, -3.0, 0.4]], head: [1.75, -3.12, 0.5, j(1.05)], legs: [[0.05, -1.35, 0.42, 1]], arm: [0.98, -1.7] },
    long: { spine: [[-3.3, -0.95, 0.05], [-2.4, -1.25, 0.17], [-1.4, -1.6, 0.42], [-0.2, -1.75, j(0.86)], [0.8, -1.85, 0.62], [1.45, -2.7, 0.33], [1.8, -3.7, 0.24], [2.15, -4.3, 0.24]], head: [2.3, -4.38, 0.34, j(0.62)], legs: [[-0.65, -1.35, 0.36, 0.9], [0.75, -1.35, 0.34, 0.95]] },
    quad: { spine: [[-2.7, -0.95, 0.06], [-1.95, -1.2, 0.2], [-1.0, -1.45, 0.5], [0, -1.55, j(0.82)], [0.9, -1.45, 0.64], [1.5, -1.6, 0.46]], head: [1.95, -1.68, 0.52, j(0.8)], legs: [[-0.65, -1.15, 0.38, 0.8], [0.85, -1.05, 0.34, 0.75]] },
  };
  const PLAN = PLANS[type];
  // and as the letters broke it: a tangle, with legs and eyes wherever they landed
  let a = r() * 6.28, x = -0.9, y = -1.9;
  const spine = PLAN.spine.map(([px, py, pr], i) => {
    a += (r() - 0.5) * 3.4;
    x = clamp(x + Math.cos(a) * 1.15, -1.9, 1.9);
    y = clamp(y + Math.sin(a) * 0.95, -3.4, -0.9);
    return [lerp(px, x, mess), lerp(py, y, mess), lerp(pr, 0.22 + r() * 0.5, mess)];
  });
  const any = () => spine[1 + Math.floor(r() * (spine.length - 1))];
  const legs: Leg[] = PLAN.legs.flatMap(([lx, ly, lr, len], i) => [0, 1].map((near) => {
    const s = any(), hip = spine[PLAN.legs.length > 1 && i ? 4 : PLAN.legs.length > 1 ? 2 : 3], k = Math.min(1, mess * 3);
    const gone = r() < mess * 0.95;
    return { x: gone ? s[0] : lerp(lx, hip[0], k) + (near ? 0.12 : -0.22), y: gone ? s[1] : lerp(ly, hip[1], k), r: lr, len: len * 1.0, near, turn: gone ? (r() - 0.5) * 5.2 : 0, i };
  }));
  if (mess > 0.45) for (let k = 0; k < 1 + Math.floor(r() * 3); k++) { const s = any(); legs.push({ x: s[0], y: s[1], r: 0.24, len: 0.7, near: 1, turn: (r() - 0.5) * 6, i: k }); }
  const last = spine[spine.length - 1], tip = PLAN.spine[PLAN.spine.length - 1];
  const hg = r() < mess * 0.8;
  const hs = hg ? any() : last;
  const head = { x: hg ? hs[0] : last[0] + (PLAN.head[0] - tip[0]) * (1 - mess / 2), y: hg ? hs[1] : last[1] + (PLAN.head[1] - tip[1]) * (1 - mess / 2), r: PLAN.head[2], snout: PLAN.head[3], turn: mess * (r() - 0.5) * 4.4 };
  const eyes: Dino["eyes"] = [];
  if (mess > 0.3) for (let k = 0; k < Math.round(mess * 3.4); k++) { const s = any(); eyes.push({ x: s[0] + (r() - 0.5) * 0.5, y: s[1] + (r() - 0.5) * 0.4, r: 0.13 + r() * 0.15 }); }
  const loose = PLAN.arm && r() < mess * 1.2 ? any() : null;
  const joint = Math.min(1, mess * 3);
  const arm = loose ? [loose[0], loose[1]] : PLAN.arm && [lerp(PLAN.arm[0], spine[4][0], joint), lerp(PLAN.arm[1], spine[4][1], joint)];
  let low = -9, high = 0, left = 0, right = 0;
  for (const s of spine) { low = Math.max(low, s[1] + s[2]); high = Math.min(high, s[1] - s[2]); left = Math.min(left, s[0] - s[2]); right = Math.max(right, s[0] + s[2]); }
  // nothing left to stand on: it lies on the ground
  const deep = Math.max(low, head.y + head.r * 1.3, ...legs.filter((l) => l.turn).map((l) => l.y + 1.15 * l.len * Math.cos(l.turn) + 0.15));
  const by = legs.some((l) => !l.turn) ? -Math.max(0, deep - 0.3) : 0.02 - deep;
  high = Math.min(high, head.y - head.r * 1.7); right = Math.max(right, head.x + head.r + head.snout * 0.9); left = Math.min(left, head.x - head.r);
  return { name, mess, has, type, size, spine, legs, head, eyes, arm, by, coat: mine.coat, mark: mine.mark, found, seed: hash(name) % 997, tall: -high - by, up: has.has("plates") || has.has("sail") ? 0.75 : has.has("dome") || has.has("crest") || has.has("frill") ? 0.5 : 0.25, box: [left, right], blink: r() * 4 };
}

// ------------------------------------------------------------------------------------------------ drawing
/** a smooth run of points through the given ones: [x, y, r] */
export function smooth(p: P3[], n = 9): P3[] {
  const out: P3[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
/** a thick line that changes width along the way, painted in one go: a stroke for every bit of it costs twice as much */
export function tube(g: CanvasRenderingContext2D, pts: P3[], grow: number, color: string) {
  g.strokeStyle = g.fillStyle = color;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], r = Math.max(0.01, (a[2] + b[2]) / 2 + grow), q = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.moveTo(b[0] + Math.sin(q) * r, b[1] - Math.cos(q) * r);
    g.arc(b[0], b[1], r, q - Math.PI / 2, q + Math.PI / 2);
    g.arc(a[0], a[1], r, q + Math.PI / 2, q + Math.PI * 1.5);
  }
  g.fill();
}
export const blob = (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, ry = r, rot = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, 6.2832); g.fill(); };
/** a filled shape with an ink edge; `pts` go round it, corners kept */
function shape(g: CanvasRenderingContext2D, pts: number[][], color: string, w: number) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.lineJoin = "round";
  g.lineWidth = w * 2;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = color;
  g.fill();
}
/** how far an animal gets from where it stands, in pixels, with room for whatever's waving about */
export const reach = (s: Dino, u: number) => {
  const unit = u * s.size * 0.94;
  return { half: Math.ceil(((s.box[1] - s.box[0]) / 2 + 1.1) * unit), over: Math.ceil((s.tall + s.up + 1.5) * unit), under: Math.ceil(0.6 * unit) };
};
let layer: HTMLCanvasElement | undefined;

/**
 * draws `s` with its feet at (x, y), `u` pixels to one unit. t: seconds. o.grow: 0 to 1 while it hatches, o.look: where
 * its eyes go
 */
export function drawDino(g: CanvasRenderingContext2D, s: Dino, x: number, y: number, u: number, t = 0, o: Look = {}) {
  layer ??= document.createElement("canvas");
  const [body, belly, mark, far] = COATS[s.coat];
  const has = (k: string) => s.has.has(k);
  const w = o.line ?? 0.055;
  const k = o.still ? 0 : Math.floor(t * 7) % 3; // the line is redrawn by hand, three times over
  const wob = (a: number) => (o.still ? 0 : (((Math.sin((a + s.seed) * 12.9898 + k * 78.233) * 43758.5453) % 1) - 0.0) * 0.028);
  const grow = o.grow ?? 1;
  const breathe = o.still ? 0 : Math.sin(t * 2.1 + s.seed) * 0.022;
  const step = o.walk ?? 0;
  const walk = t * 5.4 + s.seed;
  const bob = Math.abs(Math.sin(walk)) * 0.07 * step;
  u *= s.size * 0.94;
  g.save();
  g.translate(x, y + s.by * u);
  g.scale(u * (o.flip ? -1 : 1), u);
  const sway = (i: number, n: number) => (o.still ? 0 : Math.sin(t * 1.7 + s.seed - i * 0.55) * 0.13 * (1 - i / n) ** 2);
  const N = s.spine.length;
  const cx = 0, cy = -1.5;
  const G = (p: P3, i: number): P3 => {
    const e = clamp(grow * 1.6 - Math.abs(i - 3) * 0.12);
    const q = e < 1 ? 1 - (1 - e) ** 3 * Math.cos(e * 9) : 1;
    return [lerp(cx, p[0], q), lerp(cy, p[1], q), p[2] * q];
  };
  const spine = smooth(s.spine.map((p, i) => G([p[0] + wob(i), p[1] + wob(i + 9) + sway(i, N) - bob - (i > 2 ? breathe : 0), p[2] * (1 + (i === 3 ? breathe : 0))], i)));
  const H = s.head;
  const [hx, hy] = G([H.x + wob(31), H.y + wob(32) - bob - breathe * 1.6], 6);
  const hr = H.r * clamp(grow * 1.8 - 0.8);
  const R = (dx: number, dy: number): P2 => { const c = Math.cos(H.turn), n = Math.sin(H.turn); return [hx + (dx * c - dy * n) * (hr / H.r || 0), hy + (dx * n + dy * c) * (hr / H.r || 0)]; };
  const open = o.chew ? 0.34 * o.chew : has("teeth") ? 0.12 + (o.still ? 0.05 : Math.max(0, Math.sin(t * 0.9 + s.seed)) * 0.1) : 0.02;
  const L = H.snout;
  const beak = has("beak") || has("frill");
  const upper = [[...R(0, 0), hr], [...R(L * 0.55, 0.02), hr * (beak ? 0.6 : 0.72)], [...R(L, beak ? 0.16 : 0.06), hr * (beak ? 0.16 : 0.42)]];
  const lower = [[...R(0.02, H.r * 0.35), hr * 0.62], [...R(L * 0.5, H.r * 0.62 + open), hr * 0.34], [...R(L * 0.84, H.r * 0.66 + open * 1.6), hr * 0.2]];
  const legs = s.legs.map((l) => {
    const st = Math.sin(walk + (l.near ? 0 : 3.14) + l.i * 1.6) * step;
    const e = clamp(grow * 1.8 - 0.55);
    const c = Math.cos(l.turn), n = Math.sin(l.turn);
    const by = l.turn ? 1.15 * l.len : -l.y; // down to the ground unless it's stuck on somewhere odd
    const P = (dx: number, dy: number, r: number): P3 => [l.x + (dx * c - dy * n) * e, l.y - bob * (1 - dy / by) + (dx * n + dy * c) * e - Math.max(0, st) * 0.14 * (dy / by), r * e];
    const bi = s.type === "biped";
    const pts = bi ? [P(0, 0, l.r * 1.1), P(0.22 + st * 0.1, by * 0.42, l.r * 0.62), P(-0.12 + st * 0.3, by * 0.74, l.r * 0.32), P(-0.02 + st * 0.42, by - 0.13, 0.12)] : [P(0, 0, l.r), P(0.03 + st * 0.16, by * 0.5, l.r * 0.78), P(0 + st * 0.32, by - 0.18, l.r * 0.66)];
    return { ...l, pts: smooth(pts, 6), foot: [P(0.02 + st * 0.42, by - 0.09, 0.1), P(0.36 + st * 0.42, by - 0.07, 0.09)], bi, e };
  });
  const limb = (l: (typeof legs)[number], color: string) => {
    const w2 = w * 0.96;
    if (l.bi) { tube(g, l.foot, w2, INK); }
    tube(g, l.pts, w2, INK);
    if (l.bi) tube(g, l.foot, 0, color);
    tube(g, l.pts, 0, color);
    if (!l.bi) { const f = l.pts[l.pts.length - 1]; for (const d of [-0.12, 0.05, 0.2]) blob(g, f[0] + d * 0.9, f[1] + f[2] * 0.78, 0.055 * l.e, "#fff6df"); }
  };
  // ---- a shadow on the ground
  if (!o.noShadow) { g.globalAlpha = 0.2; blob(g, (s.box[0] + s.box[1]) / 2, 0.04 - s.by, (s.box[1] - s.box[0]) * 0.42 * clamp(grow * 1.3), INK, 0.13); g.globalAlpha = 1; }
  // ---- the far side
  for (const l of legs) if (!l.near) limb(l, far);
  const at = (f: number) => spine[Math.round(clamp(f) * (spine.length - 1))];
  const up = (f: number): P2 => { const i = Math.round(clamp(f) * (spine.length - 1)), a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
  const late = clamp(grow * 2.4 - 1.3);
  const wing = (dx: number, color: string) => {
    const p = at(0.56), f = (o.still ? 0.2 : Math.sin(t * 5 + s.seed) * 0.22) * late;
    shape(g, [[p[0] + 0.3 + dx, p[1] - 0.25], [p[0] - 0.2 + dx, p[1] - 1.5 - f], [p[0] - 1.0 + dx, p[1] - 2.0 - f * 1.6], [p[0] - 0.95 + dx, p[1] - 1.35 - f], [p[0] - 1.35 + dx, p[1] - 1.2 - f * 0.7], [p[0] - 1.0 + dx, p[1] - 0.75], [p[0] - 1.15 + dx, p[1] - 0.4], [p[0] - 0.45 + dx, p[1] - 0.05]].map(([a, b]) => [lerp(p[0], a, late), lerp(p[1], b, late)]), color, w * 0.9);
  };
  if (has("wing")) wing(0.35, far);
  if (has("plates")) for (let i = 0; i < 8; i++) {
    const f = 0.16 + i * 0.088, p = at(f), n = up(f), h = (0.34 + 0.5 * Math.sin((i / 7) * 3.1)) * late, tx = -n[1], ty = n[0], b = 0.27;
    shape(g, [[p[0] + n[0] * p[2] * 0.7 - tx * b, p[1] + n[1] * p[2] * 0.7 - ty * b], [p[0] + n[0] * (p[2] + h * 0.7) - tx * b * 1.1, p[1] + n[1] * (p[2] + h * 0.7) - ty * b * 1.1], [p[0] + n[0] * (p[2] + h * 1.25), p[1] + n[1] * (p[2] + h * 1.25)], [p[0] + n[0] * (p[2] + h * 0.7) + tx * b * 1.1, p[1] + n[1] * (p[2] + h * 0.7) + ty * b * 1.1], [p[0] + n[0] * p[2] * 0.7 + tx * b, p[1] + n[1] * p[2] * 0.7 + ty * b]], i % 2 ? belly : mark, w * 0.85);
  }
  if (has("sail")) {
    const top: P2[] = [], base: P2[] = [];
    for (let i = 0; i <= 10; i++) { const f = 0.24 + i * 0.05, p = at(f), n = up(f), h = Math.sin((i / 10) * 3.1416) ** 0.7 * 1.25 * late; top.push([p[0] + n[0] * (p[2] + h) - 0.1, p[1] + n[1] * (p[2] + h) + (i % 2 ? 0.07 : 0)]); base.unshift([p[0], p[1]]); }
    shape(g, [...top, ...base], mark, w * 0.9);
    g.strokeStyle = INK; g.lineWidth = w * 0.7;
    for (let i = 2; i < 9; i += 2) { g.beginPath(); g.moveTo(...base[10 - i]); g.lineTo(lerp(base[10 - i][0], top[i][0], 0.88), lerp(base[10 - i][1], top[i][1], 0.88)); g.stroke(); }
  }
  if (has("frill")) {
    const n = 11, q: P2[] = [];
    for (let i = 0; i <= n; i++) { const a2 = -2.75 + (i / n) * 3.3 - 1.0, rr = (i % 2 ? 1.12 : 1.32) * late; q.push(R(-0.2 + Math.cos(a2) * rr, -0.18 + Math.sin(a2) * rr)); }
    shape(g, q, mark, w * 0.95);
    for (let i = 1; i < n; i += 2) { const a2 = -2.75 + (i / n) * 3.3 - 1.0; blob(g, ...R(-0.12 + Math.cos(a2) * 0.78, -0.18 + Math.sin(a2) * 0.78), 0.1 * late, belly); }
  }
  if (has("club")) { const p = spine[0]; for (const d of [-0.17, 0.12]) blob(g, p[0] - 0.05, p[1] + d, 0.3 * late + w, INK); for (const d of [-0.17, 0.12]) blob(g, p[0] - 0.05, p[1] + d, 0.3 * late, mark); }
  if (has("feather")) for (let i = 0; i < 5; i++) { const p = spine[i], a2 = 2.6 + i * 0.28; shape(g, [[p[0], p[1] - 0.05], [p[0] + Math.cos(a2) * 0.75 * late, p[1] + Math.sin(a2) * 0.6 * late - 0.12], [p[0] + Math.cos(a2 + 0.2) * 0.62 * late, p[1] + Math.sin(a2 + 0.2) * 0.62 * late + 0.02], [p[0] + 0.1, p[1] + 0.08]], i % 2 ? belly : mark, w * 0.7); }
  const crest = has("crest") || has("comb");
  if (crest) shape(g, has("comb") ? [R(-0.3, -0.25), R(-0.42, -0.72), R(-0.18, -0.58), R(-0.04, -0.92), R(0.12, -0.6), R(0.32, -0.8), R(0.34, -0.3)] : [R(0.35, -0.3), R(0.1, -0.62), R(-0.75, -1.15), R(-1.02, -1.02), R(-0.72, -0.72), R(-0.28, 0.0)], has("comb") ? "#e23b2c" : mark, w * 0.9);
  // ---- body, neck, head: one outline round all of it
  tube(g, spine, w, INK);
  tube(g, lower, w, INK);
  tube(g, upper, w, INK);
  // colour, markings and dotted shade, kept inside the body
  const m = g.getTransform();
  const side = Math.ceil(Math.abs(m.d) * 8.4), ox = Math.round(m.e - side / 2), oy = Math.round(m.f - side * 0.72);
  if (Math.min(layer.width, layer.height) < side) layer.width = layer.height = side; // a new canvas is 300 by 150
  const b = layer.getContext("2d")!;
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.globalCompositeOperation = "source-over";
  b.clearRect(0, 0, side, side);
  b.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy);
  const off = w * 0.28; // printed a hair out of line, like a cheap picture book
  b.translate(-off, off * 0.4);
  tube(b, spine, 0, body);
  tube(b, lower, 0, belly);
  tube(b, upper, 0, body);
  b.globalCompositeOperation = "source-atop";
  tube(b, spine.map((p, i) => { const f = i / (spine.length - 1), n = up(f); return [p[0] - n[0] * p[2] * 0.72, p[1] - n[1] * p[2] * 0.72, p[2] * 0.56]; }), 0, belly);
  if (s.mark === "stripes") for (let i = 0; i < 9; i++) { const f = 0.1 + i * 0.092, p = at(f), n = up(f); b.strokeStyle = mark; b.lineCap = "round"; b.lineWidth = 0.13; b.beginPath(); b.moveTo(p[0] + n[0] * p[2] * 1.1, p[1] + n[1] * p[2] * 1.1); b.lineTo(p[0] + n[0] * p[2] * 0.28 + n[1] * 0.06, p[1] + n[1] * p[2] * 0.28); b.stroke(); }
  if (s.mark === "spots") for (let i = 0; i < 17; i++) { const f = 0.12 + ((i * 0.381) % 0.76), p = at(f), n = up(f), q = 0.12 + ((i * 0.53) % 0.72); blob(b, p[0] + n[0] * p[2] * q, p[1] + n[1] * p[2] * q, 0.055 + (i % 4) * 0.027, mark); }
  if (s.mark === "saddle") tube(b, spine.slice(0, -6).map((p, i, q) => { const n = up(i / (spine.length - 1)); return [p[0] + n[0] * p[2] * 0.95, p[1] + n[1] * p[2] * 0.95, p[2] * 0.42]; }), 0, mark);
  if (has("dome")) blob(b, ...R(-0.02, -H.r * 0.72), H.r * 0.95, belly, H.r * 0.6);
  // shade in dots, down the back and under the chin
  b.fillStyle = INK; b.globalAlpha = 0.5;
  const dot = 0.105;
  b.beginPath();
  for (let i = 0; i < spine.length; i += 1) { const p = spine[i], n = up(i / (spine.length - 1)); for (let q = 0; q < 4; q++) { const gx = Math.round((p[0] - n[0] * p[2] * (1.0 - q * 0.17)) / dot), gy = Math.round((p[1] - n[1] * p[2] * (1.0 - q * 0.17)) / dot); const px = (gx + (gy % 2 ? 0.5 : 0)) * dot, py = gy * dot, rr = 0.034 - q * 0.0075; b.moveTo(px + rr, py); b.arc(px, py, rr, 0, 6.2832); } }
  b.fill(); b.globalAlpha = 1;
  b.globalCompositeOperation = "source-over";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer, 0, 0, side, side, ox, oy, side, side); g.restore();
  // ---- armour
  if (has("armour")) for (let i = 0; i < 9; i++) { const f = 0.2 + i * 0.07, p = at(f), n = up(f); for (const q of [0.92, 0.42]) { if (q < 0.5 && i % 2) continue; const c: P2 = [p[0] + n[0] * p[2] * q, p[1] + n[1] * p[2] * q]; blob(g, ...c, (0.13 + w * 0.8) * late, INK); blob(g, ...c, 0.13 * late, belly); } }
  if (has("wing")) wing(0, mark);
  // ---- the near side
  for (const l of legs) if (l.near) limb(l, body);
  if (s.arm && s.type === "biped" && !has("wing")) {
    const f = G([s.arm[0], s.arm[1] - bob], 4), big = has("claw") ? 1.5 : 1, sw = o.still ? 0 : Math.sin(t * 2.4 + s.seed) * 0.05, e = late;
    const pts = [[f[0], f[1], 0.17 * e], [f[0] + 0.3 * big * e, f[1] + 0.28 * e + sw, 0.12 * e], [f[0] + 0.62 * big * e, f[1] + 0.12 * e + sw, 0.09 * e]];
    tube(g, smooth(pts, 5), w * 0.9, INK); tube(g, smooth(pts, 5), 0, body);
    for (const d of [-0.5, 0.15, 0.8]) shape(g, [[pts[2][0], pts[2][1] - 0.05], [pts[2][0] + Math.cos(d) * 0.24 * big * e, pts[2][1] + Math.sin(d) * 0.24 * big * e], [pts[2][0] - 0.02, pts[2][1] + 0.06]], "#fff6df", w * 0.55);
  }
  // ---- face
  const horn = (dx: number, dy: number, ang: number, len: number, wd = 0.13) => { const c = Math.cos(ang), n = Math.sin(ang); shape(g, [R(dx - n * wd, dy + c * wd), R(dx + c * len * 0.6 - n * wd * 0.3 + 0.05, dy + n * len * 0.6 - 0.02), R(dx + c * len, dy + n * len - 0.07), R(dx + n * wd, dy - c * wd)], "#fff6df", w * 0.8); };
  const hornN = has("horn1") ? 1 : has("horn5") ? 5 : has("horn3") ? 3 : has("horns") ? 2 : 0;
  if (hornN && late > 0) { const hs2 = [[L * 0.72, -H.r * 0.42, -1.25, 0.42], [0.3, -H.r * 0.7, -0.72, 0.9], [0.0, -H.r * 0.82, -0.95, 0.95], [-0.42, -H.r * 0.7, -1.9, 0.6], [-0.62, -H.r * 0.3, -2.5, 0.6]]; (hornN === 2 ? hs2.slice(1, 3) : hs2.slice(0, hornN)).reverse().forEach((h) => horn(h[0], h[1], h[2], h[3] * late)); }
  if (has("crown") && late > 0) shape(g, [R(-0.38, -H.r * 0.8), R(-0.48, -H.r * 0.8 - 0.52), R(-0.2, -H.r * 0.8 - 0.28), R(0, -H.r * 0.8 - 0.62), R(0.18, -H.r * 0.8 - 0.28), R(0.44, -H.r * 0.8 - 0.5), R(0.34, -H.r * 0.8)], "#f6c637", w * 0.85);
  if (hr > 0.05) {
    // mouth and teeth
    g.strokeStyle = INK; g.lineWidth = w * 0.95; g.lineCap = "round";
    const m0 = R(L * 0.98, H.r * 0.36), m1 = R(L * 0.55, H.r * 0.5), m2 = R(0.02, H.r * 0.42), m3 = R(-0.1, H.r * 0.2);
    if (has("teeth")) for (let i = 0; i < 6; i++) { const f = 0.14 + i * 0.15, q = R(L * (0.98 - f), H.r * (0.37 + 0.14 * Math.sin(f * 3))); shape(g, [[q[0] - 0.06, q[1] - 0.02], [q[0], q[1] + 0.17], [q[0] + 0.06, q[1] - 0.02]], "#fffaf0", w * 0.42); }
    g.strokeStyle = INK; g.lineWidth = w * 0.95; g.beginPath(); g.moveTo(...m0); g.quadraticCurveTo(...m1, ...m2); g.quadraticCurveTo(...R(-0.08, H.r * 0.38), ...m3); g.stroke();
    blob(g, ...R(L * 0.98, beak ? -0.02 : -H.r * 0.12), 0.035, INK);
    if (has("whisker")) for (const d of [0, 0.25]) { g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(...R(L * 0.98, 0.05)); g.quadraticCurveTo(...R(L * 1.3, 0.3 + d), ...R(L * 1.15 + d, 0.8 + (o.still ? 0 : Math.sin(t * 2) * 0.06))); g.stroke(); }
  }
  const mouth = R(L * 0.9, H.r * 0.5);
  s.mouth = [x + mouth[0] * u * (o.flip ? -1 : 1), y + (mouth[1] + s.by) * u];
  const eye = (ex: number, ey: number, er: number, i: number) => {
    const shut = !o.still && !o.rest && (t + s.blink + i * 0.7) % 4.6 < 0.13;
    blob(g, ex, ey, er + w * 0.75, INK);
    if (shut) { blob(g, ex, ey, er, body); g.strokeStyle = INK; g.lineWidth = w * 0.8; g.beginPath(); g.moveTo(ex - er, ey); g.lineTo(ex + er, ey); g.stroke(); return; }
    blob(g, ex, ey, er, "#fffdf6");
    let dx = 0.4, dy = 0.15;
    if (o.look) { const v = [((o.look[0] - x) / u) * (o.flip ? -1 : 1) - ex, (o.look[1] - y) / u - s.by - ey], d = Math.hypot(...v) || 1, f = Math.min(1, d * 0.6); dx = (v[0] / d) * f; dy = (v[1] / d) * f; }
    if (s.mess > 0.5) { const a2 = i * 2.2 + s.seed; dx = dx * 0.5 + Math.cos(a2) * 0.5; dy = dy * 0.5 + Math.sin(a2) * 0.5; }
    blob(g, ex + dx * er * 0.42, ey + dy * er * 0.42, er * 0.52, INK);
    blob(g, ex + dx * er * 0.42 + er * 0.17, ey + dy * er * 0.42 - er * 0.19, er * 0.15, "#fff");
  };
  if (hr > 0.05) eye(...R(H.r * 0.18, -H.r * 0.34), Math.max(0.16, H.r * 0.42) * (hr / H.r), 0);
  s.eyes.forEach((e, i) => { const q = clamp(grow * 2 - 0.9 - i * 0.06); if (q > 0) eye(e.x, e.y - bob, e.r * q, i + 1); });
  g.restore();
}
