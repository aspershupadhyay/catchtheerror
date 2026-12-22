// The country behind them, painted once for each size and scene. No outlines back there: only the animals get ink.
import { hash, seeded } from "@/lib/dig/brain";
import { blob, COATS, INK, type Dino } from "./dino";

type Country = { sky: string; far: string; hill: string; tree: string; sun: string; ground: string };
export type Sky = "home" | "letters" | "order" | "memory" | "end";
const NIGHT = "#130f2e";
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const SKIES: Record<Sky, Country> = {
  home: { sky: "#f8c93b", far: "#f2b02c", hill: "#e58a2b", tree: "#c9652a", sun: "#fff0b8", ground: "#fbe6b8" },
  letters: { sky: "#6cc5c1", far: "#4eb0ad", hill: "#2f9390", tree: "#1d7274", sun: "#fdf3cf", ground: "#fbe6b8" },
  order: { sky: "#f6a3b1", far: "#ee8397", hill: "#dd5f7a", tree: "#b9425f", sun: "#fff0d2", ground: "#fbe6b8" },
  memory: { sky: "#b7d968", far: "#9bc64e", hill: "#72a93d", tree: "#4e8534", sun: "#fdf6cc", ground: "#fbe6b8" },
  end: { sky: "#e9583a", far: "#cf4335", hill: "#a93240", tree: "#7d2544", sun: "#ffd45e", ground: "#fbe6b8" },
};
const DARK: Partial<Record<Sky, Partial<Country>>> = { home: { sky: "#232a5c", far: "#2e3672", hill: "#3b4186", tree: "#171c44" }, memory: { sky: "#143d3c", far: "#1c4d47", hill: "#276151", tree: "#0c2b2c" }, end: { sky: "#4a1f42", far: "#5c2849", hill: "#6e3150", tree: "#2c1230" } };
const skyOf = (k: Sky, dark: boolean): Country => {
  const p = SKIES[k];
  if (!dark) return p;
  const dim = (c: string) => mix(c, NIGHT, 0.72);
  return { sky: dim(p.sky), far: dim(p.far), hill: dim(p.hill), tree: dim(p.tree), sun: "#f4ecd2", ground: "#504966", ...DARK[k] };
};

/** where the words over the picture end, so the moon and the volcano can keep clear of them */
/** where the words over a picture are, in its own pixels */
export type Words = { left: number; right: number; bottom: number };

export function paintLand(k: Sky, W: number, H: number, gy: number, dpr: number, dark: boolean, words: Words) {
  const P = skyOf(k, dark), c = document.createElement("canvas");
  c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext("2d")!, r = seeded(hash(k + "land"));
  for (let i = 0; i < 5; i++) r();
  g.scale(dpr, dpr);
  g.fillStyle = P.sky; g.fillRect(0, 0, W, H);
  const M = Math.min(W, H * 1.2);
  // sun or moon, with a printed ring of dots
  const small = W <= 800, sr = M * (dark ? (small ? 0.1 : 0.12) : 0.24);
  let sx = W * (small ? 0.74 : 0.67), sy = gy * (small ? 0.6 : 0.42);
  // night words are the moon's own colour, so it moves over, or sets behind the hills. On a phone there's no room
  // beside the words for either of them, so they go under
  if (small) sy = Math.min(Math.max(sy, words.bottom + sr + 12), gy);
  else if (dark) {
    sx = Math.min(Math.max(sx, words.right + sr + 24), W - sr - 12);
    sy = Math.max(sy, 84 + sr); // under the menu
  }
  g.fillStyle = P.sun; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  if (dark) { g.fillStyle = P.sky; g.beginPath(); g.arc(sx - sr * 0.42, sy - sr * 0.2, sr * 0.86, 0, 7); g.fill(); g.fillStyle = P.sun; 
    for (let i = 0; i < W / 16; i++) {
      const x = r() * W, y = r() * gy * 0.85, q = 0.6 + r() * 1.3;
      if (x < words.right + 8 && y < words.bottom + 6) continue; // a star between two words is a full stop
      g.beginPath(); g.arc(x, y, q, 0, 7); g.fill();
    }
  }
  // dots thicken towards the horizon
  g.fillStyle = P.far;
  g.strokeStyle = P.far; g.lineCap = "round";
  g.setLineDash([0.01, 10.99]); // a row of dots is one dashed line: thousands of circles took a slow phone a tenth of a second
  for (let row = 0, y = gy; row < 26; row++, y -= 9) { g.lineWidth = 9.2 * (1 - row / 26) ** 1.1; g.beginPath(); g.moveTo(row % 2 ? 0 : 5.5, y); g.lineTo(W + 6, y); g.stroke(); }
  g.setLineDash([]);
  // volcano, smoking a little
  const vx = W * (small ? 0.2 : 0.46), vh = small ? Math.max(gy * 0.12, Math.min(gy * 0.36, gy - words.bottom - 12)) : gy * 0.36, vw = M * 0.4;
  g.fillStyle = P.far; g.beginPath(); g.moveTo(vx - vw, gy + 20); g.bezierCurveTo(vx - vw * 0.4, gy - vh * 0.3, vx - vw * 0.24, gy - vh * 0.75, vx - vw * 0.13, gy - vh); g.lineTo(vx - vw * 0.05, gy - vh * 0.95); g.lineTo(vx + vw * 0.03, gy - vh * 1.01); g.lineTo(vx + vw * 0.12, gy - vh * 0.97); g.bezierCurveTo(vx + vw * 0.25, gy - vh * 0.7, vx + vw * 0.5, gy - vh * 0.25, vx + vw * 1.1, gy + 20); g.fill();
  g.fillStyle = P.hill; g.beginPath(); g.moveTo(vx + vw * 0.03, gy - vh * 1.01); g.lineTo(vx + vw * 0.12, gy - vh * 0.97); g.bezierCurveTo(vx + vw * 0.25, gy - vh * 0.7, vx + vw * 0.5, gy - vh * 0.25, vx + vw * 1.1, gy + 20); g.lineTo(vx + vw * 0.45, gy + 20); g.bezierCurveTo(vx + vw * 0.3, gy - vh * 0.2, vx + vw * 0.02, gy - vh * 0.35, vx + vw * 0.03, gy - vh * 1.01); g.fill();
  // hills
  g.fillStyle = P.hill; g.beginPath(); g.moveTo(0, gy + 20); g.lineTo(0, gy - gy * 0.1); g.bezierCurveTo(W * 0.14, gy - gy * 0.2, W * 0.26, gy - gy * 0.02, W * 0.46, gy - gy * 0.04); g.bezierCurveTo(W * 0.66, gy - gy * 0.06, W * 0.76, gy - gy * 0.17, W, gy - gy * 0.12); g.lineTo(W, gy + 20); g.fill();
  // cycads
  const palm = (x: number, y: number, h: number, lean: number, col: string) => {
    const tx = x + lean * h, ty = y - h;
    g.strokeStyle = g.fillStyle = col; g.lineCap = "round";
    for (let i = 0; i < 22; i++) { const t = i / 21; g.lineWidth = h * (0.13 - 0.05 * t) * (i % 3 ? 1 : 1.14); g.beginPath(); g.moveTo(x + lean * h * t * t, y - h * t); g.lineTo(x + lean * h * t * t, y - h * t - 1); g.stroke(); }
    for (let i = 0; i < 8; i++) {
      const a = -3.5 + (i / 7) * 3.86, L = h * (0.62 + 0.12 * Math.sin(i * 2.4)), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.62 + L * 0.3, mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.82 - L * 0.06;
      g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my - h * 0.09, ex, ey);
      for (let q = 5; q > 0; q--) { const t = q / 6, u = 1 - t, bx = u * u * tx + 2 * u * t * mx + t * t * ex, by = u * u * ty + 2 * u * t * my + t * t * ey; g.lineTo(bx + Math.cos(a) * h * 0.02, by + h * 0.13 * (0.5 + t * 0.4)); g.lineTo(bx - Math.cos(a) * h * 0.02, by + h * 0.025); }
      g.closePath(); g.fill();
    }
  };
  const p = Math.min(M * 0.3, gy * 0.56), quiet = k === "memory" || k === "end";
  // the one on the left only grows where there's room for it under the words and the button
  const left = !quiet && gy - p * (small ? 0.55 : 0.66) > (small ? words.bottom : Math.max(words.bottom, 320));
  if (!small) { palm(W * 0.955, gy + 12, p * 1.05, -0.16, P.tree); palm(W * 0.885, gy + 8, p * 0.62, 0.1, P.tree); if (left) palm(W * 0.03, gy + 10, p * 0.5, 0.12, P.tree); }
  else { palm(W * 0.95, gy + 8, p * 0.62, -0.14, P.tree); if (left) palm(W * 0.05, gy + 6, p * 0.42, 0.1, P.tree); }
  // the ground
  g.fillStyle = P.ground; g.beginPath(); g.moveTo(0, gy + 8); for (let x = 0; x <= W + 40; x += 40) g.quadraticCurveTo(x + 20, gy + Math.sin(x * 0.013 + 1) * 6 - 2, x + 40, gy + 4 + Math.sin((x + 40) * 0.011) * 5); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.strokeStyle = mix(P.ground, P.tree, 0.34); g.lineWidth = 2; g.lineCap = "round";
  for (let i = 0; i < W / 46; i++) { const x = r() * W, y = gy + 26 + r() ** 1.4 * (H - gy - 40), n = r(); g.beginPath(); if (n < 0.4) for (const d of [-5, 0, 5]) { g.moveTo(x + d * 0.4, y); g.lineTo(x + d, y - 8 + Math.abs(d) * 0.5); } else { g.moveTo(x, y); g.lineTo(x + 5 + n * 12, y); } g.stroke(); }
  return c;
}

/** an egg with the coat of whoever is inside. `t` 0 to 1: how close it is to hatching */
export function drawEgg(g: CanvasRenderingContext2D, s: Dino, x: number, y: number, u: number, t: number, wob: number) {
  const [body, , mark] = COATS[s.coat], h = u * 1.35, w = u * 1.02, lw = Math.max(2, u * 0.055);
  g.save(); g.globalAlpha = 0.2; blob(g, x, y + 2, w * 1.1, INK, u * 0.12); g.globalAlpha = 1;
  g.translate(x, y); g.rotate(wob);
  const path = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.25, 0, -w * 1.0, -h * 1.95, 0, -h * 1.95); g.bezierCurveTo(w * 1.0, -h * 1.95, w * 1.25, 0, 0, 0); };
  path(); g.lineWidth = lw * 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#fff6df"; g.fill();
  g.save(); path(); g.clip();
  const r = seeded(s.seed + 7); for (let i = 0; i < 4; i++) r();
  for (let i = 0; i < 11; i++) blob(g, (r() - 0.5) * w * 1.9, -r() * h * 1.9, u * (0.1 + r() * 0.16), i % 3 ? body : mark, u * (0.09 + r() * 0.12), r() * 3);
  g.fillStyle = INK; g.globalAlpha = 0.45; g.beginPath(); for (let i = 0; i < 90; i++) { const a = u * 0.1, gx = (i % 15) - 7, gy = Math.floor(i / 15), q = a * 0.32 * (1 - gy / 6); g.moveTo((gx + (gy % 2) / 2) * a * 1.5 + q, -gy * a * 0.8 - 3); g.arc((gx + (gy % 2) / 2) * a * 1.5, -gy * a * 0.8 - 3, q, 0, 7); } g.fill(); g.globalAlpha = 1;
  if (t > 0.45) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath(); const n = Math.ceil(((t - 0.45) / 0.55) * 9); for (let i = 0; i <= n; i++) g[i ? "lineTo" : "moveTo"](-w * 0.9 + i * w * 0.2, -h * (i % 2 ? 1.2 : 0.95)); g.stroke(); }
  g.restore(); g.restore();
}
/** the two halves on their way out */
export function drawShell(g: CanvasRenderingContext2D, s: Dino, x: number, y: number, u: number, t: number) {
  if (t >= 1) return;
  const h = u * 1.35, w = u * 0.86, lw = Math.max(2, u * 0.055);
  g.globalAlpha = Math.min(1, (1 - t) * 3);
  for (const top of [0, 1]) {
    g.save(); g.translate(x + (top ? 1 : -1) * u * 2.3 * t, y - (top ? h * 1.0 : 0) - Math.sin(t * 3.1) * u * (top ? 1.9 : 0.5)); g.rotate((top ? 3.4 : -0.9) * t);
    g.beginPath();
    if (top) { g.moveTo(-w, 0); g.bezierCurveTo(-w * 0.9, -h * 1.15, w * 0.9, -h * 1.15, w, 0); } else { g.moveTo(-w, -h * 0.9); g.bezierCurveTo(-w * 1.1, h * 0.1, w * 1.1, h * 0.1, w, -h * 0.9); }
    for (let i = 1; i < 8; i++) g.lineTo(w - (i * w * 2) / 8, (top ? 0 : -h * 0.9) + (i % 2 ? -u * 0.2 : u * 0.06));
    g.closePath(); g.lineJoin = "round"; g.lineWidth = lw * 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#fff6df"; g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
}
