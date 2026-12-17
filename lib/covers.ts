import { MARK } from "@/lib/brand-paths";
import { toneHex } from "@/lib/color";
import { COURSES, LESSONS, type Tone } from "@/lib/courses";
import type { CoverArt } from "@/lib/content-schema";

// Book covers, generated. Each course and each written lesson gets a notebook: a cloth spine, a page block, an index
// tab and an elastic band, with a printed drawing of its one idea on the front. The drawing is halftone, the way a
// risograph prints: dots that grow where the ink is heavy. A little paper grain on top, and one red element per
// cover, the error the brand is named for.
//
// They're SVG files at /covers/<key>.svg (see app/covers), with a transparent background, so they sit on any
// surface and cast their own shadow. The title is set in HTML on top (components/Cover.tsx), in the site's fonts.

const W = 300;
const H = 380;
const CW = 276; // the front cover
const CH = 360;
const RED = "#e5372a";
const PAPER = "#f2ede3";

type Palette = { cover: string; edge: string; deep: string; vivid: string; card: string };
const palette = (t: Tone): Palette => ({
  cover: toneHex(t, "cover"),
  edge: toneHex(t, "edge"),
  deep: toneHex(t, "deep"),
  vivid: toneHex(t, "vivid"),
  card: toneHex(t, "card"),
});

// ------------------------------------------------------------------------------------------------ drawing kit
const f1 = (n: number) => +n.toFixed(1);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const gauss = (d: number, s: number) => Math.exp(-(d * d) / (2 * s * s));
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
const polyDist = (px: number, py: number, pts: [number, number][]) =>
  pts.slice(1).reduce((m, b, i) => Math.min(m, segDist(px, py, pts[i][0], pts[i][1], b[0], b[1])), Infinity);
function inPoly(px: number, py: number, pts: [number, number][]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** points along a cubic Bézier, for drawing a curve as a field */
function bezier(p0: number[], p1: number[], p2: number[], p3: number[], n = 40): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) as [number, number];
  });
}

type Box = { x: number; y: number; w: number; h: number };
const ART: Box = { x: 24, y: 0, w: 212, h: CH };

/** A halftone screen: a rotated grid of dots, each sized so its area follows the field's value (0 to 1). */
function halftone(field: (x: number, y: number) => number, fill: string, o: { step?: number; angle?: number; max?: number; box?: Box; opacity?: number } = {}) {
  const step = o.step ?? 6;
  const a = ((o.angle ?? 45) * Math.PI) / 180;
  const max = o.max ?? 0.62;
  const b = o.box ?? ART;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const n = Math.ceil(Math.hypot(b.w, b.h) / 2 / step) + 1;
  let d = "";
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const x = cx + i * step * Math.cos(a) - j * step * Math.sin(a);
      const y = cy + i * step * Math.sin(a) + j * step * Math.cos(a);
      if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) continue;
      const v = clamp(field(x, y));
      if (v < 0.03) continue;
      const r = f1(step * max * Math.sqrt(v));
      if (r < 0.3) continue;
      d += `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${f1(2 * r)} 0a${r} ${r} 0 1 0 ${f1(-2 * r)} 0`;
    }
  return `<path fill="${fill}"${o.opacity ? ` fill-opacity="${o.opacity}"` : ""} d="${d}"/>`;
}

const tile = (x: number, y: number, s: number, fill: string, rot = 14) =>
  `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${s}" height="${s}" rx="${f1(s * 0.24)}" fill="${fill}" transform="rotate(${rot} ${x} ${y})"/>`;

// ------------------------------------------------------------------------------------------------ the arts
// Each draws inside the cover, mostly in its lower half: the title sits at the top.
type Art = (p: Palette) => string;

const ARTS: Record<string, Art> = {
  // the web: a request arcing over a shaded globe
  globe: (p) => {
    const [gx, gy, R] = [138, 262, 76];
    const globe = halftone((x, y) => {
      const nx = (x - gx) / R;
      const ny = (y - gy) / R;
      const d = Math.hypot(nx, ny);
      if (d > 1) return 0.05 * (1 - smooth(1, 1.5, d)) * smooth(150, 230, y);
      const nz = Math.sqrt(1 - d * d);
      const lit = Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
      return 0.16 + 0.78 * (1 - lit);
    }, p.deep);
    const lines = [0.38, 0.75].map((k) => `<ellipse cx="${gx}" cy="${gy}" rx="${f1(R * k)}" ry="${R}"/>`).join("");
    const lats = [-0.5, 0, 0.5].map((k) => `<ellipse cx="${gx}" cy="${f1(gy + k * R)}" rx="${f1(R * Math.sqrt(1 - k * k))}" ry="${f1(R * 0.22 * Math.sqrt(1 - k * k))}"/>`).join("");
    return `${globe}<g fill="none" stroke="${PAPER}" stroke-opacity=".55" stroke-width="1.1">${lines}${lats}</g>
<path d="M38 318 C 40 170, 200 150, 222 214" fill="none" stroke="${p.deep}" stroke-width="1.4" stroke-dasharray="3 4"/>
<path d="M150 171 C 182 168, 212 184, 222 214" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>
<circle cx="38" cy="318" r="5" fill="${p.deep}"/>${tile(222, 216, 13, RED, 0)}`;
  },

  // AI: a network, one route lit up to the answer
  network: (p) => {
    const L = [
      [192, 234, 276, 318],
      [176, 214, 252, 290, 328],
      [214, 254, 294],
    ];
    const X = [54, 132, 210];
    const edges: [number, number, number, number][] = [];
    for (let l = 0; l < 2; l++) for (const a of L[l]) for (const b of L[l + 1]) edges.push([X[l], a, X[l + 1], b]);
    const field = halftone((x, y) => {
      let v = 0;
      L.forEach((ys, l) => ys.forEach((ny) => (v = Math.max(v, gauss(Math.hypot(x - X[l], y - ny), 12)))));
      for (const e of edges) v = Math.max(v, 0.42 * gauss(segDist(x, y, ...e), 2.2));
      return v * smooth(150, 190, y);
    }, p.deep, { step: 5 });
    const route = [
      [X[0], L[0][1]],
      [X[1], L[1][2]],
      [X[2], L[2][0]],
    ];
    const nodes = L.flatMap((ys, l) => ys.map((y) => `<circle cx="${X[l]}" cy="${y}" r="6" fill="${PAPER}" stroke="${p.deep}" stroke-width="1.6"/>`)).join("");
    return `${field}<path d="M${route.map((r) => r.join(" ")).join(" L")}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/>${nodes}<circle cx="${X[2]}" cy="${L[2][0]}" r="8" fill="${RED}"/>`;
  },

  // Git: a branch that leaves and comes back
  branch: (p) => {
    const main: [number, number][] = [
      [92, 150],
      [92, 352],
    ];
    const feat = [...bezier([92, 196], [92, 236], [178, 214], [178, 254]), ...bezier([178, 254], [178, 294], [178, 300], [178, 300], 4), ...bezier([178, 300], [178, 336], [92, 318], [92, 336])];
    const side = bezier([92, 172], [92, 196], [214, 190], [214, 230]);
    const field = halftone((x, y) => Math.max(gauss(polyDist(x, y, main), 6.5), gauss(polyDist(x, y, feat), 6.5), 0.45 * gauss(polyDist(x, y, side), 5)) * smooth(150, 175, y), p.deep, { step: 5 });
    const commits = [
      [92, 174],
      [92, 226],
      [178, 262],
      [178, 300],
      [92, 290],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${PAPER}" stroke="${p.deep}" stroke-width="2.2"/>`)
      .join("");
    return `${field}${commits}<circle cx="92" cy="336" r="10" fill="${RED}"/><circle cx="214" cy="230" r="6" fill="${PAPER}" stroke="${p.deep}" stroke-width="2" stroke-dasharray="3 2.5"/>`;
  },

  // security: rings of defence around one keyhole
  rings: (p) => {
    const [cx, cy] = [132, 262];
    const rings = halftone((x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return (0.5 + 0.5 * Math.cos(d / 4.4)) ** 1.6 * (1 - smooth(62, 112, d)) * smooth(24, 30, d);
    }, p.deep, { step: 4.6 });
    return `${rings}<g fill="${RED}"><circle cx="${cx}" cy="${cy - 8}" r="13"/><path d="M${cx - 7} ${cy} L${cx + 7} ${cy} L${cx + 11} ${cy + 26} L${cx - 11} ${cy + 26} Z"/></g>`;
  },

  // systems: a stack of servers, one light red
  stack: (p) => {
    const [cx, hw, hd, th] = [128, 76, 38, 24];
    const tops = [190, 240, 290];
    const faces = tops.flatMap((y) => {
      const top: [number, number][] = [
        [cx, y - hd],
        [cx + hw, y],
        [cx, y + hd],
        [cx - hw, y],
      ];
      const left: [number, number][] = [
        [cx - hw, y],
        [cx, y + hd],
        [cx, y + hd + th],
        [cx - hw, y + th],
      ];
      const right: [number, number][] = [
        [cx, y + hd],
        [cx + hw, y],
        [cx + hw, y + th],
        [cx, y + hd + th],
      ];
      return [
        { pts: top, v: 0.14 },
        { pts: left, v: 0.5 },
        { pts: right, v: 0.86 },
      ];
    });
    // draw from the bottom slab up, each face filled first so the slab above hides what's behind it
    const slabs = [2, 1, 0].map((k) => {
      const fs = faces.slice(k * 3, k * 3 + 3);
      const solid = fs.map((f) => `<path d="M${f.pts.map((q) => q.join(" ")).join("L")}Z" fill="${p.cover}"/>`).join("");
      const dots = halftone((x, y) => fs.find((f) => inPoly(x, y, f.pts))?.v ?? 0, p.deep, { step: 5 });
      const lines = fs.map((f) => `<path d="M${f.pts.map((q) => q.join(" ")).join("L")}Z"/>`).join("");
      return `${solid}${dots}<g fill="none" stroke="${p.deep}" stroke-width="1.2" stroke-linejoin="round">${lines}</g>`;
    });
    return `${slabs.join("")}<circle cx="${cx + 46}" cy="${tops[1] + 30}" r="5" fill="${RED}"/>`;
  },

  // tokens: a sentence cut into pieces, one piece picked out
  pieces: (p) => {
    const rows = [
      [44, 30, 58],
      [64, 26, 46],
      [36, 70, 30],
      [52, 40, 52],
    ];
    const chips: { x: number; y: number; w: number; v: number }[] = [];
    rows.forEach((r, k) => {
      let x = 40;
      r.forEach((w, i) => {
        chips.push({ x, y: 176 + k * 40, w, v: (i + k) % 2 ? 0.28 : 0.72 });
        x += w + 7;
      });
    });
    const field = halftone((x, y) => {
      for (const c of chips) if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + 28) return c.v;
      return 0;
    }, p.deep, { step: 4.6 });
    const red = chips[7];
    return `${field}<g fill="none" stroke="${p.deep}" stroke-width="1.3">${chips.map((c) => `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="28" rx="6"/>`).join("")}</g><rect x="${red.x}" y="${red.y}" width="${red.w}" height="28" rx="6" fill="${RED}"/>`;
  },

  // benchmarks: bars with their noise; the top two overlap
  bars: (p) => {
    const hs = [96, 150, 142, 84, 116];
    const err = [12, 16, 18, 10, 14];
    const bars = hs.map((h, i) => ({ x: 42 + i * 38, w: 26, top: 338 - h }));
    const field = halftone((x, y) => (bars.some((b) => x > b.x && x < b.x + b.w && y > b.top && y < 338) ? 0.74 : 0), p.deep, { step: 4.6 });
    const whisk = bars
      .map((b, i) => {
        const c = b.x + b.w / 2;
        const col = i === 1 || i === 2 ? RED : p.deep;
        return `<path d="M${c} ${b.top - err[i]}V${b.top + err[i]}M${c - 6} ${b.top - err[i]}h12M${c - 6} ${b.top + err[i]}h12" stroke="${col}" stroke-width="2"/>`;
      })
      .join("");
    return `${field}<path d="M34 338H228" stroke="${p.deep}" stroke-width="1.6"/><g fill="none">${whisk}</g><rect x="${bars[1].x - 4}" y="${bars[1].top - 18}" width="${bars[2].x + bars[2].w - bars[1].x + 8}" height="34" fill="${RED}" fill-opacity=".12"/>`;
  },

  // softmax: four raw scores (one below zero) become one column of shares that adds up to 100%
  shares: (p) => {
    const scores = [3.2, 2.1, 1.6, -0.5];
    const base = 286;
    const bars = scores.map((v, i) => ({ x: 40 + i * 30, w: 20, top: v >= 0 ? base - v * 30 : base, bot: v >= 0 ? base : base - v * 30 }));
    const field = halftone((x, y) => (bars.some((b) => x > b.x && x < b.x + b.w && y > b.top && y < b.bot) ? 0.7 : 0), p.deep, { step: 4.6 });
    const ex = scores.map((v) => Math.exp(v));
    const sum = ex.reduce((a, b) => a + b, 0);
    const col = { x: 180, w: 36, top: 176, h: 162 };
    let y = col.top;
    const segs = ex.map((e, i) => {
      const h = (e / sum) * col.h;
      const s = { y, h, i };
      y += h;
      return s;
    });
    const big = halftone((x, yy) => (x > col.x && x < col.x + col.w && yy > segs[0].y && yy < segs[0].y + segs[0].h ? 0.85 : 0), p.deep, { step: 4.2 });
    const outline = segs
      .slice(1)
      .map((s) => `<rect x="${col.x}" y="${f1(s.y)}" width="${col.w}" height="${f1(s.h)}" fill="${s.i === 3 ? RED : "none"}" stroke="${p.deep}" stroke-width="1.3"/>`)
      .join("");
    return `${field}${big}<path d="M32 ${base}H164" stroke="${p.deep}" stroke-width="1.6"/><path d="M152 236h18m-6-6 6 6-6 6" fill="none" stroke="${p.deep}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="${col.x}" y="${col.top}" width="${col.w}" height="${col.h}" fill="none" stroke="${p.deep}" stroke-width="1.6"/>${outline}`;
  },

  // compounding errors: 0.95 to the n, step by step
  decay: (p) => {
    const n = 24;
    const bw = 6.2;
    const gap = 2.2;
    const base = 336;
    const bars = Array.from({ length: n }, (_, k) => ({ x: 34 + k * (bw + gap), h: 160 * 0.95 ** k, red: k >= 13 }));
    const under = halftone((x, y) => {
      const k = Math.floor((x - 34) / (bw + gap));
      if (k < 0 || k >= n) return 0;
      const top = base - 160 * 0.95 ** k;
      return y > top - 26 && y < base ? 0.16 * smooth(top - 26, top, y) : 0;
    }, p.deep, { step: 4.2 });
    const rects = bars.map((b) => `<rect x="${f1(b.x)}" y="${f1(base - b.h)}" width="${bw}" height="${f1(b.h)}" rx="1.4" fill="${b.red ? RED : p.deep}"/>`).join("");
    return `${under}${rects}<path d="M30 ${base - 80}H232" stroke="${p.deep}" stroke-width="1" stroke-dasharray="2 3"/><path d="M30 ${base + 1}H232" stroke="${p.deep}" stroke-width="1.4"/>`;
  },

  // prompt injection: a page of text with one line that gives orders
  page: (p) => {
    const lens = [150, 170, 128, 176, 160, 112, 166];
    const sheet = halftone((x, y) => (x > 36 && x < 224 && y > 162 && y < 344 ? 0.13 : 0), p.deep, { step: 5 });
    const lines = lens
      .map((l, k) => (k === 3 ? "" : `<rect x="52" y="${180 + k * 22}" width="${l - 8}" height="8" rx="4" fill="${p.deep}" fill-opacity=".62"/>`))
      .join("");
    return `${sheet}<rect x="36" y="162" width="188" height="182" fill="none" stroke="${p.deep}" stroke-width="1.2"/>${lines}<path d="M44 240l6 4-6 4" fill="none" stroke="${RED}" stroke-width="2"/><rect x="56" y="${180 + 3 * 22}" width="${lens[3] - 12}" height="8" rx="4" fill="${RED}"/>`;
  },

  // URL to page: four stops, the last is the page
  route: (p) => {
    const stops: [number, number][] = [
      [62, 186],
      [190, 216],
      [72, 266],
      [192, 310],
    ];
    const trail = halftone((x, y) => gauss(polyDist(x, y, stops), 7.5) * 0.9, p.deep, { step: 4.6 });
    const dots = stops
      .slice(0, 3)
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${PAPER}" stroke="${p.deep}" stroke-width="2.2"/>`)
      .join("");
    return `${trail}${dots}${tile(192, 310, 24, RED)}`;
  },

  // HTTP: ask, then answer
  exchange: (p) => {
    const field = halftone((x, y) => {
      if (x > 38 && x < 98 && y > 186 && y < 326) return 0.42;
      if (x > 164 && x < 226 && y > 186 && y < 326) return 0.82;
      return 0;
    }, p.deep, { step: 4.8 });
    return `${field}<g fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M106 226H156M146 218l10 8-10 8" stroke="${p.deep}"/><path d="M156 288H106M116 280l-10 8 10 8" stroke="${RED}"/></g><g fill="none" stroke="${p.deep}" stroke-width="1.3"><rect x="38" y="186" width="60" height="140" rx="6"/><rect x="164" y="186" width="62" height="140" rx="6"/></g>`;
  },
};

// ------------------------------------------------------------------------------------------------ the book
function book(key: string, t: Tone, art: Art | undefined) {
  const p = palette(t);
  const pages = [0, 1, 2, 3].map((i) => `<path d="M${CW + 4 + i * 3.6} 16V${CH + 6 - i}" stroke="#d6cdbd" stroke-width=".7"/>`).join("");
  const bottom = [0, 1, 2].map((i) => `<path d="M30 ${CH + 4 + i * 3.4}H${CW + 6 - i * 2}" stroke="#d6cdbd" stroke-width=".7"/>`).join("");
  const s = 16 / MARK.size;
  const mark = `<g transform="translate(212 18) scale(${s})">${MARK.tiles.map(([x, y]) => `<rect x="${x}" y="${y}" width="${MARK.t}" height="${MARK.t}" rx="${MARK.r}" fill="${p.deep}"/>`).join("")}<rect x="${MARK.red.x}" y="${MARK.red.y}" width="${MARK.red.t}" height="${MARK.red.t}" rx="${MARK.red.r}" fill="${RED}" transform="rotate(${MARK.red.rot} ${MARK.red.cx} ${MARK.red.cy})"/></g>`;
  const seed = [...key].reduce((a, c) => a + c.charCodeAt(0), 0) % 97;
  const fallback: Art = (q) => halftone((x, y) => smooth(180, 360, y) * 0.6, q.deep);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<clipPath id="c"><rect width="${CW}" height="${CH}" rx="12"/></clipPath>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.2 -.55"/></filter>
</defs>
<rect x="14" y="10" width="${CW + 4}" height="${CH + 8}" rx="12" fill="${PAPER}"/>${pages}${bottom}
<rect x="${CW - 8}" y="58" width="22" height="46" rx="5" fill="${p.edge}"/>
<g clip-path="url(#c)">
<rect width="${CW}" height="${CH}" fill="${p.cover}"/>
${(art ?? fallback)(p)}
<rect width="${CW}" height="${CH}" filter="url(#n)" opacity=".38"/>
<rect width="24" height="${CH}" fill="${p.edge}"/>
<path d="M12 10V${CH - 10}" stroke="${p.deep}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="6 5"/>
<path d="M24.5 0V${CH}" stroke="#fff" stroke-opacity=".3"/>
<rect x="238" width="11" height="${CH}" fill="${p.deep}"/><path d="M240.5 0V${CH}" stroke="#fff" stroke-opacity=".18"/>
${mark}
<rect width="${CW}" height="${CH}" fill="url(#sh)"/><rect width="${CW}" height="${CH}" fill="url(#gl)"/>
</g>
</svg>
`;
}

// ------------------------------------------------------------------------------------------------ the catalogue
// Every course and written lesson gets a cover. Which drawing and which colour is data: a course's `cover.art` and
// `tone` in content/courses/<slug>.json, a lesson's `cover` in its meta. So the studio and the MCP server can set a
// cover by picking from the library above, without touching this file.
export type CoverMeta = { key: string; tone: Tone; title: string; kicker: string; deep: string; src: string; art: CoverArt };

function metaFor(key: string): CoverMeta | null {
  const [kind, ...rest] = key.split("-");
  const slug = rest.join("-");
  if (kind === "course") {
    const i = COURSES.findIndex((c) => c.slug === slug);
    if (i < 0) return null;
    const c = COURSES[i];
    return { key, tone: c.tone, title: c.short, kicker: `course ${String(i + 1).padStart(2, "0")}`, deep: toneHex(c.tone, "deep"), src: `/covers/${key}.svg`, art: c.cover.art };
  }
  if (kind === "lesson") {
    const l = LESSONS.find((x) => x.slug === slug);
    if (!l?.cover) return null;
    return { key, ...l.cover, deep: toneHex(l.cover.tone, "deep"), src: `/covers/${key}.svg` };
  }
  return null;
}

export const COVER_KEYS = [...COURSES.map((c) => `course-${c.slug}`), ...LESSONS.filter((l) => l.cover).map((l) => `lesson-${l.slug}`)];
export const coverMeta = metaFor;
export const hasLessonArt = (slug: string) => !!LESSONS.find((l) => l.slug === slug)?.cover;

export function coverSvg(key: string) {
  const m = metaFor(key);
  if (!m) return null;
  return book(key, m.tone, m.art === "plain" ? undefined : ARTS[m.art]);
}

/** Every drawing in every colour, for the studio's cover picker: /covers/art-<art>-<tone>.svg. */
export const ART_KEYS = Object.keys(ARTS)
  .concat("plain")
  .flatMap((a) => (["sky", "butter", "rose", "sage", "lilac", "clay"] as Tone[]).map((t) => `art-${a}-${t}`));

export function artSvg(key: string) {
  const m = /^art-([a-z]+)-([a-z]+)$/.exec(key);
  if (!m || !ART_KEYS.includes(key)) return null;
  return book(key, m[2] as Tone, m[1] === "plain" ? undefined : ARTS[m[1]]);
}

// ------------------------------------------------------------------------------------------------ reader figures
// A lesson's drawing alone, off the book, in the chapter reader's ink: its opening figure and its preview card.
// One file per scheme, so the page stays light (the drawings are tens of KB) and browsers cache them.
const INK = {
  light: { cover: "#e9e9ea", edge: "#e9e9ea", deep: "#1c1b1a", vivid: "#1d3fe0", card: "#ffffff" },
  dark: { cover: "#35353a", edge: "#35353a", deep: "#d9d7d2", vivid: "#8ea2ff", card: "#1b1b1d" },
} as const;

export const FIG_KEYS = LESSONS.filter((l) => l.cover).flatMap((l) => [`fig-${l.slug}-light`, `fig-${l.slug}-dark`]);
export const FIG_SIZE = { w: 372, h: 210 } as const;

export function figSvg(key: string) {
  const m = /^fig-([a-z0-9-]+)-(light|dark)$/.exec(key);
  const meta = m ? metaFor(`lesson-${m[1]}`) : null;
  if (!m || !meta) return null;
  const p = INK[m[2] as "light" | "dark"];
  const art = meta.art === "plain" ? (q: Palette) => halftone((x, y) => smooth(180, 360, y) * 0.6, q.deep) : ARTS[meta.art];
  const body = art(p).split(PAPER).join(p.card);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-56 146 ${FIG_SIZE.w} ${FIG_SIZE.h}" width="${FIG_SIZE.w}" height="${FIG_SIZE.h}">${body}</svg>\n`;
}
