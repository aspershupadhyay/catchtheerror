import { forPhone, ROOM, sheet, wide, type Drawing } from "@/lib/drawings";
import type { Mark } from "@/lib/pad";
import glyphs from "./glyphs.json" with { type: "json" };

// A drawing as a PNG, without a browser, so whoever writes a lesson through the MCP server can see what they drew before it's
// saved. It paints the same strokes the page does (lib/drawings) and fills in the handwriting's own outlines.

type Rgb = readonly [number, number, number];
const PAPER: Rgb = [254, 254, 253];
const PENS: Record<string, Rgb> = { ink: [26, 26, 25], soft: [157, 153, 142], blue: [47, 127, 224], red: [217, 40, 28], green: [43, 147, 72], orange: [221, 116, 19], violet: [122, 85, 214], paper: PAPER };
type Flat = readonly (readonly [number, number])[];

function canvas(w: number, h: number) {
  const px = new Uint8Array(w * h * 3);
  for (let i = 0; i < px.length; i += 3) px.set(PAPER, i);
  const blend = (x: number, y: number, a: number, c: Rgb) => {
    if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
    const i = (y * w + x) * 3;
    const k = Math.min(1, a);
    for (let j = 0; j < 3; j++) px[i + j] += (c[j] - px[i + j]) * k;
  };
  return {
    px,
    /** a stroke `t` thick: every pixel by how far it is from the line */
    stroke([ax, ay]: readonly [number, number], [bx, by]: readonly [number, number], t: number, c: Rgb) {
      const r = t / 2;
      const [dx, dy] = [bx - ax, by - ay];
      const len = dx * dx + dy * dy || 1e-9;
      for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.max(ay, by) + r + 1; y++)
        for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.max(ax, bx) + r + 1; x++) {
          const u = Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / len));
          const d = Math.hypot(x + 0.5 - ax - dx * u, y + 0.5 - ay - dy * u);
          blend(x, y, r + 0.5 - d, c);
        }
    },
    /** a filled shape with holes, four lines of samples to a pixel */
    fill(rings: readonly Flat[], c: Rgb) {
      const ys = rings.flatMap((r) => r.map((p) => p[1]));
      const S = 4;
      for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const cover = new Map<number, number>();
        for (let s = 0; s < S; s++) {
          const at = y + (s + 0.5) / S;
          const hits: [number, number][] = [];
          for (const r of rings)
            r.forEach((p, i) => {
              const q = r[(i + 1) % r.length];
              if (p[1] <= at !== q[1] <= at) hits.push([p[0] + ((at - p[1]) / (q[1] - p[1])) * (q[0] - p[0]), q[1] > p[1] ? 1 : -1]);
            });
          hits.sort((a, b) => a[0] - b[0]);
          let wind = 0;
          hits.forEach(([x, way], i) => {
            wind += way;
            if (!wind || i + 1 >= hits.length) return;
            const to = hits[i + 1][0];
            for (let k = Math.floor(x); k <= to; k++) cover.set(k, (cover.get(k) ?? 0) + Math.max(0, Math.min(to, k + 1) - Math.max(x, k)) / S);
          });
        }
        for (const [x, a] of cover) blend(x, y, a, c);
      }
    },
  };
}

/** a path's strokes as short straight pieces */
function pieces(d: string): (readonly [number, number])[][] {
  const out: (readonly [number, number])[][] = [];
  let at: readonly [number, number] = [0, 0];
  for (const [, op, rest] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const v = (rest.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    if (op === "M") out.push([(at = [v[0], v[1]])]);
    else if (op === "L") out.at(-1)!.push((at = [v[0], v[1]]));
    else if (op === "C" || op === "Q") {
      const p = [at, ...Array.from({ length: v.length / 2 }, (_, i) => [v[i * 2], v[i * 2 + 1]] as const)];
      const steps = Math.max(2, Math.min(12, Math.round(Math.hypot(p.at(-1)![0] - at[0], p.at(-1)![1] - at[1]) / 12)));
      for (let s = 1; s <= steps; s++) {
        let q = p;
        while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * (s / steps), q[i][1] + (b[1] - q[i][1]) * (s / steps)] as const);
        out.at(-1)!.push(q[0]);
      }
      at = p.at(-1)!;
    }
  }
  return out;
}

function paint(c: ReturnType<typeof canvas>, marks: readonly Mark[], widths: (text: string, size: number) => number, dx: number, dy: number) {
  for (const m of marks) {
    const ink = PENS[m.pen];
    if ("d" in m) {
      for (const line of pieces(m.d)) {
        const pts = line.map(([x, y]) => [x + dx, y + dy] as const);
        if (m.pen === "paper") c.fill([pts], ink);
        else for (let i = 1; i < pts.length; i++) c.stroke(pts[i - 1], pts[i], m.w, ink);
      }
      continue;
    }
    let x = m.at[0] + dx - (m.anchor === "start" ? 0 : widths(m.text, m.size) / (m.anchor === "end" ? 1 : 2));
    for (const ch of m.text) {
      const rings = ((glyphs as Record<string, number[][]>)[ch] ?? []).map((r) => Array.from({ length: r.length / 2 }, (_, i) => [x + (r[i * 2] * m.size) / 200, m.at[1] + dy - (r[i * 2 + 1] * m.size) / 200] as const));
      // the page keeps a little paper round its words, so a line behind them doesn't run through
      for (const r of rings) for (let i = 0; i < r.length; i++) c.stroke(r[i], r[(i + 1) % r.length], 4, PAPER);
      if (rings.length) c.fill(rings, ink);
      x += widths(ch, m.size);
    }
  }
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
async function png(px: Uint8Array, w: number, h: number) {
  const raw = new Uint8Array(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) raw.set(px.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1);
  const packed = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const chunk = (name: string, data: Uint8Array) => {
    const out = new Uint8Array(data.length + 12);
    const v = new DataView(out.buffer);
    v.setUint32(0, data.length);
    out.set(new TextEncoder().encode(name), 4);
    out.set(data, 8);
    let c = 0xffffffff;
    for (const b of out.subarray(4, data.length + 8)) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
    v.setUint32(data.length + 8, (c ^ 0xffffffff) >>> 0);
    return out;
  };
  const head = new Uint8Array(13);
  const v = new DataView(head.buffer);
  v.setUint32(0, w);
  v.setUint32(4, h);
  head.set([8, 2, 0, 0, 0], 8);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", packed), chunk("IEND", new Uint8Array())];
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) (all.set(p, at), (at += p.length));
  return all;
}

/** both versions of a drawing side by side, wide and for a phone, as a PNG in base64 */
export async function preview(name: string, d: Drawing, lit?: string): Promise<string> {
  const card = name === "card";
  const views = card ? [{ w: ROOM.card, ...sheet(d.wide, name, lit) }] : [{ w: ROOM.wide, ...sheet(d.wide, name, lit) }, { w: ROOM.narrow, ...sheet(forPhone(d), name, lit) }];
  const pad = 16;
  const w = views.reduce((n, v) => n + v.w + pad * 2, 0);
  const h = Math.max(...views.map((v) => v.height)) + pad * 2;
  const c = canvas(w, h);
  let x = 0;
  for (const v of views) {
    if (x) c.stroke([x, 0], [x, h], 1, [226, 224, 218]);
    paint(c, v.marks, wide, x + pad, pad - v.top);
    x += v.w + pad * 2;
  }
  const bytes = await png(c.px, w, h);
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
