// The brand ident: a Pixar-style animation of the logo, drawn in code. Ported from the studio's video ident
// (voicebox-gpu `promo/brand/cte.js`) so the site and every video end on the same moment.
// The story in 4.3 s: the baseline draws itself; "c" hops in on an arc, "t" drops onto the line (c flinches); "e" hops
// in like a desk lamp, lands on the line, the line gives way and "e" slips below it: the error. c and t lean to look.
// The red pen circles it, "e" jumps ("caught!"), and the tagline types out.

export const RED = "#D8463A";
const LINE = "#A6A49F";
const INK = "#3A3936";
export const DUR = 4.3;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const eo = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const ei = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x);
const eio = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const seg = (t: number, a: number, d: number) => clamp((t - a) / d);

// a landing: squash then a damped spring back to 1
function land(t: number, tl: number, amt = 0.28, dur = 0.45): [number, number] {
  if (t < tl) return [1, 1];
  const u = t - tl;
  if (u > dur) return [1, 1];
  const s = amt * Math.exp(-u * 9) * Math.cos(u * 22);
  return [1 + s * 0.9, 1 - s];
}

type Hop = { x: number; y: number; sx: number; sy: number; rot: number };
// a hop on an arc from x0 to x1 (peak h) between ta and tb, with a crouch before and a stretch in the air
function hop(t: number, ta: number, tb: number, x0: number, x1: number, h: number, crouch = 0.08): Hop | null {
  if (t < ta - crouch) return null;
  if (t < ta) {
    const c = Math.sin(Math.PI * seg(t, ta - crouch, crouch)) * 0.22;
    return { x: x0, y: 0, sx: 1 + c * 0.8, sy: 1 - c, rot: 0 };
  }
  if (t > tb) return null;
  const p = seg(t, ta, tb - ta);
  const q = eio(p);
  const y = -4 * h * p * (1 - p);
  const st = 0.16 * Math.sin(Math.PI * p) * (p < 0.5 ? 1 : 0.6);
  return { x: lerp(x0, x1, q), y, sx: 1 - st * 0.55, sy: 1 + st, rot: (x1 > x0 ? 1 : -1) * 8 * Math.sin(Math.PI * 2 * p) * (1 - p) };
}

// the pen: a loose double loop around (cx, cy), like the logo's hand-drawn ring
function ring(cx: number, cy: number, rx: number, ry: number) {
  const pts: [number, number][] = [];
  const turns = 2.35, n = 220, a0 = -2.2;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + u * Math.PI * 2 * turns;
    const wob = 1 + 0.05 * Math.sin(3 * a + 0.7) + 0.035 * Math.sin(5 * a + 2.1) + 0.028 * Math.sin(u * 7.3);
    pts.push([cx + Math.cos(a) * rx * wob + (rx / 28 / 6.2) * 6 * Math.sin(u * 9), cy + Math.sin(a) * ry * wob * (1 - 0.05 * u)]);
  }
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { d: "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"), L };
}

const T = { line: 0, c0: 0.3, c1: 0.62, t0: 0.62, t1: 0.9, e: [[1.0, 1.26], [1.34, 1.58], [1.66, 1.92]], press: 1.92, slip: 2.06, look: 2.3, pen0: 2.5, pen1: 3.2, jump: 3.24, tag0: 3.45, tag1: 4.1 };

// The ident's frame at time t (seconds) as SVG inner markup, in a w x h box (transparent: the page is the paper).
export function identFrame(t: number, w: number, h: number, k: number, opts: { tagline?: boolean } = {}) {
  const cx = w / 2, cy = h * 0.5;
  const X = (x: number) => cx + (x - 84) * k, Y = (y: number) => cy + (y - 98) * k, F = 50 * k;
  const B = Y(87.4), xl0 = X(35), xl1 = X(122);
  const xc = X(52), xt = X(74.5), xe = X(110), ye = Y(110.5);
  let svg = "";
  const lp = eo(seg(t, T.line, 0.45));
  const mid = (xl0 + xl1) / 2;
  const a = lerp(mid, xl0, lp), b = lerp(mid, xl1, lp);
  let dip = 0;
  if (t >= T.press && t < T.slip) dip = 46 * (k / 6.2) * eo(seg(t, T.press, T.slip - T.press));
  else if (t >= T.slip) { const u = t - T.slip; dip = 46 * (k / 6.2) * Math.exp(-u * 7) * Math.cos(u * 26); }
  svg += `<path d="M${a.toFixed(1)} ${B} Q${xe.toFixed(1)} ${(B + dip * 2).toFixed(1)} ${b.toFixed(1)} ${B}" fill="none" stroke="${LINE}" stroke-width="${Math.max(1.2, 0.55 * k).toFixed(1)}" stroke-linecap="round"/>`;
  const letter = (ch: string, x: number, y: number, sx: number, sy: number, rot = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})"><text x="0" y="0" text-anchor="middle" font-family="Jost" font-weight="400" font-size="${F.toFixed(1)}" fill="${RED}">${ch}</text></g>`;
  const s = k / 6.2; // distances were tuned at k = 6.2
  const lean = 7 * eo(seg(t, T.look, 0.3)) * (1 - eo(seg(t, T.jump + 0.05, 0.35)));
  if (t >= T.c0 - 0.08) {
    const hp = hop(t, T.c0, T.c1, xc - 330 * s, xc, 190 * s);
    const [sx, sy] = land(t, T.c1, 0.3);
    const [fx, fy] = land(t, T.t1, 0.1, 0.3);
    if (hp) svg += letter("c", hp.x, B + hp.y, hp.sx, hp.sy, hp.rot);
    else svg += letter("c", xc, B, sx * fx, sy * fy, lean);
  }
  if (t >= T.t0) {
    if (t < T.t1) { const p = ei(seg(t, T.t0, T.t1 - T.t0)); svg += letter("t", xt, lerp(B - 760 * s, B, p), 0.9, 1.18); }
    else { const [sx, sy] = land(t, T.t1, 0.34); svg += letter("t", xt, B, sx, sy, lean * 0.8); }
  }
  const E = T.e, ex = [xe + 520 * s, xe + 330 * s, xe + 150 * s, xe];
  let drawn = false;
  for (let i = 0; i < 3 && !drawn; i++) {
    const hp = hop(t, E[i][0], E[i][1], ex[i], ex[i + 1], [150, 120, 95][i] * s);
    if (hp) { svg += letter("e", hp.x, B + hp.y, hp.sx, hp.sy, hp.rot); drawn = true; }
    else if (t > E[i][1] && (i === 2 || t < E[i + 1][0] - 0.08)) {
      if (i < 2) { const [sx, sy] = land(t, E[i][1], 0.22, 0.2); svg += letter("e", ex[i + 1], B, sx, sy); drawn = true; }
    }
  }
  if (!drawn && t >= E[0][0] - 0.08) {
    if (t < T.press) { const [sx, sy] = land(t, E[2][1], 0.3, 0.3); svg += letter("e", xe, B, sx, sy); }
    else if (t < T.slip) svg += letter("e", xe, B + 2 * 46 * s * eo(seg(t, T.press, T.slip - T.press)), 1.06, 0.94);
    else {
      const p = eo(seg(t, T.slip, 0.28));
      let y = lerp(B + 92 * s, ye, p);
      let [sx, sy] = land(t, T.slip + 0.26, 0.22, 0.4);
      if (t >= T.jump) {
        const u = seg(t, T.jump, 0.32);
        y -= 70 * s * Math.sin(Math.PI * u);
        const st = 0.12 * Math.sin(Math.PI * u);
        sx *= 1 - st * 0.5; sy *= 1 + st;
        const [lx, ly] = land(t, T.jump + 0.32, 0.18, 0.35);
        sx *= lx; sy *= ly;
      }
      svg += letter("e", xe, y, sx, sy, -4 * eo(seg(t, T.slip, 0.3)) * (1 - eo(seg(t, T.jump, 0.3))));
    }
  }
  if (t >= T.pen0) {
    const r = ring(X(107.5), Y(96), 28 * k, 25.5 * k);
    const p = eio(seg(t, T.pen0, T.pen1 - T.pen0));
    svg += `<path d="${r.d}" fill="none" stroke="${RED}" stroke-width="${Math.max(1.6, 0.42 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity=".92" stroke-dasharray="${r.L.toFixed(0)}" stroke-dashoffset="${(r.L * (1 - p)).toFixed(1)}"/>`;
  }
  if (opts.tagline !== false && t >= T.tag0) {
    const words = ["CATCH", "-", "THE", "-", "ERROR"];
    const per = (T.tag1 - T.tag0) / words.length;
    const shown = words.map((wd, i) => `<tspan opacity="${seg(t, T.tag0 + i * per, 0.16).toFixed(3)}">${wd}</tspan>`).join("<tspan> </tspan>");
    svg += `<text x="${cx}" y="${Y(133)}" text-anchor="middle" xml:space="preserve" font-family="Courier Prime" font-size="${(5.6 * k).toFixed(1)}" letter-spacing="${(1.05 * k).toFixed(1)}" fill="${INK}">${shown}</text>`;
  }
  return svg;
}
