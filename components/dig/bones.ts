// The skeleton inside a creature, cut into as many pieces as a layer has lessons. The skull is always the last one.
import { blob, clamp, lerp, smooth, tube, type Bone, type Dino, type Leg, type P3 } from "./dino";

type Spot = { x: number; y: number; r: number; n: [number, number]; f: number };
type P2 = [number, number];
export type Paint = { fill: string; ink: string };

/** points `gap` apart along a run of [x, y, r], with the way up at each */
function along(p: P3[], gap: number): Spot[] {
  const out: Spot[] = [];
  let left = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    for (; left < d; left += gap) { const t = left / d; out.push({ x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), r: lerp(a[2], b[2], t), n: [(b[1] - a[1]) / d, -(b[0] - a[0]) / d], f: (i + t) / (p.length - 1) }); }
    left -= d;
  }
  return out;
}
const curve = (a: P2, c: P2, b: P2, r0: number, r1: number, n = 10): P3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], lerp(r0, r1, t)]; });
/** a long bone: thin in the middle, two knobs at each end */
function longBone(a: P2, b: P2, r: number): P3[][] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d, k = r * 0.62;
  const knob = (p: P2, s: number): P3[][] => [-1, 1].map((q) => [[p[0] - ty * k * q + tx * r * 0.2 * s, p[1] + tx * k * q + ty * r * 0.2 * s, r * 0.72]]);
  return [[[...a, r * 0.6], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), r * 0.46], [...b, r * 0.6]], ...knob(a, 1), ...knob(b, -1)];
}
/** every bone: `z` is what's in front, tubes and shapes are filled, holes show the rock behind */
function bonesOf(s: Dino): Bone[] {
  const has = (k: string) => s.has.has(k), bones: Bone[] = [], add = (z: number, tubes: P3[][], more: Partial<Bone> = {}) => bones.push({ z, tubes, ...more });
  const spine = smooth(s.spine.map((p) => [...p]), 14), all = along(spine, 0.215), hip = s.legs[0], shoulder = s.type === "biped" ? null : s.legs.find((l) => l.i === 1);
  const hipF = all.reduce((q, v) => (Math.abs(v.x - hip.x) < Math.abs(q.x - hip.x) && v.f < 0.75 ? v : q), all[0]).f;
  const vert = (v: Spot): P3[][] => { const r = clamp(0.045 + v.r * 0.13, 0.05, 0.135), c = [v.x + v.n[0] * v.r * 0.42, v.y + v.n[1] * v.r * 0.42]; return [[[...c, r]], [[...c, r * 0.5], [c[0] + v.n[0] * (r * 1.5 + v.r * 0.3) - v.n[1] * -0.06, c[1] + v.n[1] * (r * 1.5 + v.r * 0.3), r * 0.42]]]; };
  const run = (a: number, b: number, z = 3) => add(z, all.filter((v) => v.f >= a && v.f < b).flatMap(vert));
  const back = s.type === "biped" ? 0.72 : s.type === "long" ? 0.66 : 0.82;
  const leg = (l: Leg, z: number) => {
    const by = -l.y - 0.02, P = (dx: number, dy: number): P2 => [l.x + dx, l.y + dy];
    if (s.type === "biped") {
      add(z, longBone(P(0, -0.02), P(0.26, by * 0.42), 0.15));
      add(z, longBone(P(0.24, by * 0.45), P(-0.12, by * 0.76), 0.115));
      add(z, [...longBone(P(-0.11, by * 0.79), P(0.0, by - 0.1), 0.085), ...[0.42, 0.3, 0.16].map((d, i) => [[...P(0.0, by - 0.08), 0.055], [...P(d, by - 0.02 - i * 0.03), 0.04]])]);
    } else {
      add(z, longBone(P(0, -0.05), P(0.07, by * 0.5), 0.15 * (l.r / 0.34)));
      add(z, [...longBone(P(0.06, by * 0.55), P(0, by - 0.16), 0.12 * (l.r / 0.34)), ...[-0.13, 0, 0.13, 0.24].map((d) => [[...P(d * 0.5, by - 0.1), 0.06], [...P(d, by - 0.02), 0.05]])]);
    }
  };
  // tail first, skull last
  run(0, hipF * 0.4); run(hipF * 0.4, hipF * 0.72); run(hipF * 0.72, hipF - 0.02);
  const far = s.legs.filter((l) => !l.near), near = s.legs.filter((l) => l.near);
  leg(far[0], 0);
  const hv = all.reduce((q, v) => (Math.abs(v.f - hipF) < Math.abs(q.f - hipF) ? v : q));
  const hb = [hv.x + hv.n[0] * hv.r * 0.3, hv.y + hv.n[1] * hv.r * 0.3];
  add(4, [[[hb[0] - 0.32, hb[1] - 0.02, 0.13], [hb[0], hb[1] - 0.06, 0.17], [hb[0] + 0.28, hb[1], 0.1]], curve([hb[0], hb[1]], [hb[0] - 0.05, hb[1] + 0.3], [hb[0] - 0.34, hb[1] + 0.58], 0.12, 0.05)]);
  leg(near[0], 6);
  run(hipF - 0.02, back);
  const ribs = all.filter((v) => v.f > hipF + 0.045 && v.f < back - 0.015 && v.r > 0.3);
  const rib = (v: Spot) => curve([v.x + v.n[0] * v.r * 0.4, v.y + v.n[1] * v.r * 0.4], [v.x + 0.34 * v.r - v.n[0] * v.r * 0.1, v.y - v.n[1] * v.r * 0.15], [v.x - 0.12, v.y - v.n[1] * v.r * 0.82], 0.062, 0.034);
  const half = Math.ceil(ribs.length / 2);
  add(2, ribs.slice(0, half).map((v) => rib(v))); add(2, ribs.slice(half).map((v) => rib(v)));
  if (has("plates")) add(1, [], { shapes: Array.from({ length: 8 }, (_, i) => { const v = all[Math.round((0.16 + i * 0.088) * (all.length - 1))], h = 0.34 + 0.5 * Math.sin((i / 7) * 3.1), [nx, ny] = v.n, tx = -ny, ty = nx, b = 0.25, q = (o: number, k: number) => [v.x + nx * (v.r * 0.95 + o) + tx * k, v.y + ny * (v.r * 0.95 + o) + ty * k]; return [q(0, -b * 0.6), q(h * 0.6, -b), q(h * 1.2, 0), q(h * 0.6, b), q(0, b * 0.6)]; }) });
  if (has("sail")) add(1, Array.from({ length: 10 }, (_, i) => { const v = all[Math.round((0.27 + i * 0.047) * (all.length - 1))], h = Math.sin(((i + 0.6) / 10.2) * 3.1416) ** 0.7 * 1.35; return [[v.x + v.n[0] * v.r * 0.6, v.y + v.n[1] * v.r * 0.6, 0.06], [v.x + v.n[0] * (v.r + h) - 0.12, v.y + v.n[1] * (v.r + h), 0.035]]; }));
  if (has("armour")) add(5, all.filter((v, i) => v.f > 0.2 && v.f < 0.86 && i % 2).map((v) => [[v.x + v.n[0] * v.r * 1.0, v.y + v.n[1] * v.r * 1.0, 0.12]]));
  if (has("club")) add(4, [[[s.spine[0][0] - 0.1, s.spine[0][1] - 0.1, 0.24]], [[s.spine[0][0] - 0.1, s.spine[0][1] + 0.14, 0.24]]]);
  if (s.arm && s.type === "biped") {
    const [ax, ay] = s.arm, k = has("claw") ? 1.4 : 1.05, el: P2 = [ax + 0.24 * k, ay + 0.36], w: P2 = [ax + 0.56 * k, ay + 0.16];
    add(7, longBone([ax - 0.02, ay], el, 0.09));
    add(7, [...longBone(el, w, 0.07), ...[-0.5, 0.15, 0.8].map((d) => [[...w, 0.05], [w[0] + Math.cos(d) * 0.26 * k, w[1] + Math.sin(d) * 0.26 * k, 0.022]])]);
  } else if (shoulder) { leg(far[1], 0); add(5, longBone([shoulder.x - 0.3, shoulder.y - 0.5], [shoulder.x + 0.04, shoulder.y - 0.02], 0.13)); leg(near[1], 6); }
  if (s.type === "long") { run(back, 0.8); run(0.8, 0.9); run(0.9, 1.01); } else run(back, 1.01);
  // the head
  const h = s.head, L = h.snout, r = h.r, R = (dx: number, dy: number): P2 => [h.x + dx, h.y + dy], beak = has("beak") || has("frill"), front: number[][][] = [];
  add(8, [[[...R(0.0, r * 0.5), r * 0.26], [...R(L * 0.5, r * 0.86), r * 0.2], [...R(L * 0.92, r * 0.7), r * 0.13]]], { shapes: has("beak") ? [] : [0.42, 0.58, 0.74].map((f) => [R(L * f - 0.05, r * 0.72), R(L * f, r * 0.46), R(L * f + 0.05, r * 0.72)]) });
  if (has("frill")) { const n = 11, a0 = -3.75; front.push(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * 3.3, q = i % 2 ? 1.14 : 1.32; return R(-0.2 + Math.cos(a) * q, -0.18 + Math.sin(a) * q); })); }
  if (has("crest")) front.push([R(0.35, -0.3), R(0.1, -0.62), R(-0.75, -1.15), R(-1.02, -1.02), R(-0.72, -0.72), R(-0.28, 0)]);
  const horn = (dx: number, dy: number, a: number, l: number) => [R(dx - Math.sin(a) * 0.12, dy + Math.cos(a) * 0.12), R(dx + Math.cos(a) * l, dy + Math.sin(a) * l), R(dx + Math.sin(a) * 0.12, dy - Math.cos(a) * 0.12)];
  const nh = has("horn1") ? 1 : has("horn5") ? 5 : has("horn3") ? 3 : has("horns") ? 2 : 0, hs = [[L * 0.72, -r * 0.3, -1.25, 0.42], [0.3, -r * 0.6, -0.72, 0.95], [0, -r * 0.7, -0.95, 1], [-0.42, -r * 0.7, -1.9, 0.6], [-0.62, -r * 0.3, -2.5, 0.6]];
  const horns = (nh === 2 ? hs.slice(1, 3) : hs.slice(0, nh)).map(([dx, dy, a, l]) => horn(dx, dy, a, l));
  const skull = [[[...R(-0.04, -0.02), r * 0.86], [...R(L * 0.5, 0.02), r * (beak ? 0.5 : 0.62)], [...R(L * 0.98, beak ? 0.16 : 0.06), r * (beak ? 0.14 : 0.36)]]];
  if (has("dome")) skull.push([[...R(-0.04, -r * 0.72), r * 0.72]]);
  const holes = [[...R(r * 0.18, -r * 0.24), r * 0.33], [...R(L * 0.56, -r * 0.02), r * 0.17], [...R(L * 0.93, -r * 0.03), r * 0.075]];
  if (has("frill")) holes.push([...R(-0.78, -0.72), 0.22], [...R(-1.0, 0.02), 0.2]);
  add(9, skull, { shapes: front, over: [...horns, ...(beak ? [] : [0.36, 0.5, 0.64, 0.78, 0.9].map((f) => [R(L * f - 0.055, r * 0.34), R(L * f, r * (0.66 + 0.1 * Math.sin(f * 9))), R(L * f + 0.055, r * 0.34)]))], holes });
  return bones;
}
/** which lesson each bone belongs to, when there are `n` lessons */
export const share = (bones: readonly unknown[], n: number) => bones.map((_, i) => Math.min(n - 1, Math.floor((i * n) / bones.length)));

/** draws the skeleton with its feet at (x, y). `look(i)` says how lesson i's bones look: { fill, ink } */
export function drawBones(g: CanvasRenderingContext2D, s: Dino, x: number, y: number, u: number, n: number, look: (lesson: number) => Paint, rock: string, o: { line?: number; flip?: boolean } = {}) {
  const bones = (s.bones ??= bonesOf(s)), owner = share(bones, n), w = o.line ?? 0.05;
  u *= s.size * 0.94;
  g.save(); g.translate(x, y + s.by * u); g.scale(o.flip ? -u : u, u);
  const poly = (p: number[][]) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.lineJoin = "round"; };
  for (const { b, i } of bones.map((b, i) => ({ b, i })).sort((p, q) => p.b.z - q.b.z)) {
    const { fill, ink } = look(owner[i]);
    const dot = (t: P3[], grow: number, c: string) => (t.length > 1 ? tube(g, t, grow, c) : blob(g, t[0][0], t[0][1], t[0][2] + grow, c));
    for (const p of b.shapes ?? []) { poly(p); g.strokeStyle = ink; g.lineWidth = w * 2; g.stroke(); g.fillStyle = fill; g.fill(); }
    for (const t of b.tubes) dot(t, w, ink);
    for (const p of b.over ?? []) { poly(p); g.strokeStyle = ink; g.lineWidth = w * 1.8; g.stroke(); g.fillStyle = fill; g.fill(); }
    for (const t of b.tubes) dot(t, 0, fill);
    for (const [a, c, r] of b.holes ?? []) { blob(g, a, c, r + w * 0.8, ink); blob(g, a, c, r, rock); }
  }
  g.restore();
}
/** the lesson whose bone is under a point, given in the skeleton's own units */
export function boneAt(s: Dino, n: number, px: number, py: number) {
  const bones = (s.bones ??= bonesOf(s)), owner = share(bones, n);
  let best = -1, near = 0.34;
  bones.forEach((b, i) => { for (const t of [...b.tubes, ...(b.shapes ?? []), ...(b.over ?? [])]) for (const q of t) { const d = Math.hypot(q[0] - px, q[1] - py) - (q[2] ?? 0.05); if (d < near) { near = d; best = owner[i]; } } });
  return best;
}
