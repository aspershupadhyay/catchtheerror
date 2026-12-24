import type { Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import { things } from "@/lib/pictures/things";

// The language a lesson's drawings are written in. A drawing is a list of plain instructions ("a row of tiles here, an arrow from
// there to there") kept with the lesson in content/drawings/<slug>.json, so a new picture is new content, never new code. This
// file turns the list into pen strokes; check.ts says what's wrong with one; the Studio and the MCP server use both.
//
// The sheet is 720 units wide on a page and 360 on a phone, and a unit is a pixel, so nothing ever has to be scaled down to fit.

export type P = [number, number];
type Common = { /** the part of the drawing it belongs to, so a later drawing can pick that part out */ part?: string; /** leave it out when only one part is picked out */ whole?: boolean };
type Tile = string | { t: string; w?: number; fill?: Pen; pen?: Pen; edge?: Pen };
export type Item = Common &
  (
    | { text: string; at: P; size?: number; pen?: Pen; align?: "start" | "middle" | "end" }
    | { note: string; at: P; to: P; small?: string; size?: number; pen?: Pen; align?: "start" | "middle" | "end" }
    | { line: P[]; pen?: Pen; w?: number; smooth?: boolean }
    | { arrow: [P, P]; bend?: number; pen?: Pen; w?: number }
    | { box: [number, number, number, number]; text?: string; size?: number; fill?: Pen; pen?: Pen; edge?: Pen }
    | { oval: [number, number, number, number?]; text?: string; size?: number; fill?: Pen; pen?: Pen; edge?: Pen }
    | { shape: P[]; fill?: Pen; pen?: Pen }
    | { tiles: Tile[]; at: P; unit: number; h?: number; gap?: number; by?: "letters"; fills?: Pen[]; size?: number; pen?: Pen; edge?: Pen; under?: string[]; underPen?: Pen }
    | { grid: (string | number)[][]; at: P; cell: P; lit?: P[]; fill?: Pen; rows?: string[]; cols?: string[]; size?: number; pen?: Pen }
    | { bars: number[]; at: P; step: number; thick?: number; scale?: number; pen?: Pen; labels?: string[]; values?: string[] }
    | { plot: [number, number, number, number]; x: P; y: P; logX?: boolean; xTicks?: number[]; yTicks?: number[]; xName?: string; yName?: string; lines?: { points: P[]; pen?: Pen; smooth?: boolean; dots?: boolean; name?: string }[]; marks?: { at: P; text?: string; pen?: Pen }[] }
    | { layers: { text: string; small?: string; fill?: Pen }[]; at: P; w?: number; gap?: number; inside?: boolean }
    | { thing: string; at: P; size?: number; fill?: Pen; pen?: Pen; text?: string }
    | { glass: [number, number, number]; on?: [number, number, number, number] }
  );
/** `alt` is what's in it, for somebody who can't see it; `say` is the sentence under it when it's opened */
export type Drawing = { alt: string; say?: string; wide: Item[]; narrow?: Item[] };
/** the sentence under an opened drawing: its own, or else the first one of its description */
export const sayOf = (d: Drawing) => d.say ?? /^.{12,}?[.!?](?=\s|$)/.exec(d.alt)?.[0] ?? d.alt;
export type Drawings = Record<string, Drawing>;

export const PENS: readonly Pen[] = ["ink", "soft", "blue", "orange", "green", "violet", "red"];
/** every real thing that can be drawn by name, and how big it is if you don't say */
export const THINGS: Record<string, { size: number; use: string }> = {
  person: { size: 80, use: "stands on `at`, this tall" },
  robot: { size: 60, use: "stands on `at`, this tall" },
  car: { size: 80, use: "wheels on `at`, this long" },
  house: { size: 60, use: "stands on `at`, this wide" },
  tree: { size: 60, use: "stands on `at`, this tall" },
  cup: { size: 34, use: "stands on `at`, this wide" },
  laptop: { size: 100, use: "stands on `at`, this wide" },
  server: { size: 90, use: "`at` is its top left corner" },
  phone: { size: 80, use: "`at` is its top left corner" },
  page: { size: 80, use: "a sheet of writing; `at` is its top left corner" },
  photo: { size: 110, use: "`at` is its top left corner" },
  bubble: { size: 160, use: "somebody saying `text`; `at` is its top left corner, `size` its width" },
  clock: { size: 28, use: "`at` is its middle, `size` its radius" },
  cloud: { size: 70, use: "`at` is the middle of its foot" },
  sun: { size: 15, use: "`at` is its middle, `size` its radius" },
  lock: { size: 28, use: "`at` is its middle" },
  coin: { size: 12, use: "`at` is its middle, `size` its radius" },
  tick: { size: 18, use: "`at` is its middle" },
  cross: { size: 16, use: "`at` is its middle" },
};

const pt = (p: P): Pt => [p[0], p[1]];
/** where text sits so it looks centred on y */
const mid = (y: number, size: number) => y + size * 0.34;

/** draws one list of instructions. `lit` is the part to pick out: everything else goes grey */
export function draw(p: Pad, items: readonly Item[], lit?: string) {
  const t = things(p);
  for (const it of items) {
    if (lit && it.whole) continue;
    const quiet = !!lit && it.part !== lit;
    const pen = (v: Pen | undefined, d: Pen = "ink"): Pen => (quiet ? "soft" : (v ?? d));
    const fill = (v: Pen | undefined) => (quiet ? undefined : v);

    if ("text" in it && "at" in it && !("thing" in it)) p.say(it.text, pt(it.at), it.size ?? 18, pen(it.pen), it.align ?? "middle");
    else if ("note" in it) {
      const [x, y] = it.at;
      const [a, b] = it.to;
      const size = it.size ?? 18;
      const side = it.align ?? (Math.abs(a - x) < 24 ? "middle" : a < x ? "start" : "end");
      const from: Pt = side === "middle" ? [x, y + (b < y ? -size : 8)] : [x + (side === "start" ? -8 : 8), y - size * 0.34];
      p.line(from, pt(it.to), "soft", 1.3);
      p.say(it.note, [x, y], size, pen(it.pen), side);
      if (it.small) p.say(it.small, [x, y + 20], 15, "soft", side);
    } else if ("line" in it) (it.smooth ? p.curve : p.path)(it.line.map(pt), pen(it.pen), it.w ?? 1.7);
    else if ("arrow" in it) {
      const [a, b] = it.arrow.map(pt);
      const w = it.w ?? 1.8;
      if (it.bend) p.swing(a, b, it.bend, pen(it.pen), w, 6 + w * 2);
      else p.arrow(a, b, pen(it.pen), w, 5 + w * 2);
    } else if ("box" in it) {
      const [x, y, w, h] = it.box;
      p.box(x, y, w, h, fill(it.fill), pen(it.edge ?? "ink"), 7);
      const size = it.size ?? Math.min(20, h * 0.55);
      if (it.text) p.say(it.text, [x + w / 2, mid(y + h / 2, size)], size, pen(it.pen));
    } else if ("oval" in it) {
      const [x, y, rx, ry = rx] = it.oval;
      p.oval(x, y, rx, fill(it.fill), pen(it.edge ?? "ink"), ry, rx < 9 ? 2 : 5.5);
      const size = it.size ?? Math.min(20, ry * 0.9);
      if (it.text) p.say(it.text, [x, mid(y, size)], size, pen(it.pen));
    } else if ("shape" in it) {
      if (fill(it.fill)) p.fill(it.shape.map(pt), it.fill!, 6.5);
      // with this many corners it's the outline of something real, and a hand would round them
      (it.shape.length > 16 ? p.curve : p.path)([...it.shape, it.shape[0]].map(pt), pen(it.pen));
    } else if ("tiles" in it) {
      const [x0, y] = it.at;
      const h = it.h ?? 34;
      const inset = (it.gap ?? 0) / 2;
      const size = it.size ?? Math.min(19, h * 0.56);
      let at = x0;
      it.tiles.forEach((raw, i) => {
        const tile = typeof raw === "string" ? { t: raw } : raw;
        const units = tile.w ?? (it.by === "letters" ? [...tile.t].length : 1);
        const w = units * it.unit;
        p.box(at + inset, y, w - inset * 2, h, fill(tile.fill ?? it.fills?.[i % it.fills.length]), pen(tile.edge ?? it.edge ?? tile.pen ?? it.pen), 6.5);
        // a space in front keeps its room: the word stands over its own letters
        const word = tile.t.trim();
        const lead = it.by === "letters" ? ([...tile.t].length - [...tile.t.trimStart()].length) * it.unit : 0;
        if (word) p.say(word, [at + (w + lead) / 2, mid(y + h / 2, size)], size, pen(tile.pen ?? it.pen));
        const below = it.under?.[i];
        if (below) p.say(below, [at + w / 2, y + h + 20], 15, pen(it.underPen, "violet"));
        at += w;
      });
    } else if ("grid" in it) {
      const [x, y] = it.at;
      const [w, h] = it.cell;
      const size = it.size ?? Math.min(20, h * 0.5);
      it.grid.forEach((row, r) =>
        row.forEach((v, c) => {
          const on = it.lit?.some(([a, b]) => a === r && b === c);
          p.box(x + c * w, y + r * h, w, h, on ? fill(it.fill ?? "blue") : undefined, pen(it.pen), 7);
          if (v !== "") p.say(String(v), [x + (c + 0.5) * w, mid(y + (r + 0.5) * h, size)], size, pen(it.pen));
        }),
      );
      it.cols?.forEach((s, c) => p.say(s, [x + (c + 0.5) * w, y - 10], 16, pen("soft")));
      it.rows?.forEach((s, r) => p.say(s, [x - 12, mid(y + (r + 0.5) * h, 16)], 16, pen("soft"), "end"));
    } else if ("bars" in it) {
      const [x, y] = it.at;
      const k = it.scale ?? 1;
      const thick = it.thick ?? 5;
      p.line([x - it.step * 0.5, y], [x + (it.bars.length - 0.5) * it.step, y], pen("ink"), 1.5);
      it.bars.forEach((v, i) => {
        const cx = x + i * it.step;
        // thin bars are strokes of the pen, thick ones are boxes
        if (thick <= 8) p.line([cx, y], [cx, y - v * k], pen(it.pen, "blue"), thick);
        else p.box(cx - thick / 2, v < 0 ? y : y - v * k, thick, Math.abs(v * k), fill(it.pen ?? "blue"), pen("ink"), 6);
        if (it.values?.[i]) p.say(it.values[i], [cx, y - Math.max(0, v * k) - 8], 16, pen("ink"));
        if (it.labels?.[i]) p.say(it.labels[i], [cx, y + 22], 16, pen("soft"));
      });
    } else if ("plot" in it) plot(p, it, pen, quiet);
    else if ("layers" in it) {
      const w = it.w ?? 200;
      const gap = it.gap ?? 56;
      const [x, y] = it.at;
      const thick = 7;
      // the lowest first, and paper under each, so a sheet covers what's behind it
      [...it.layers.entries()].reverse().forEach(([i, l]) => {
        const top = y + i * gap;
        const [n, e, s, o]: Pt[] = [[x, top], [x + w / 2, top + w / 4], [x, top + w / 2], [x - w / 2, top + w / 4]];
        const down = (q: Pt): Pt => [q[0], q[1] + thick];
        p.paper([n, e, down(e), down(s), down(o), o]);
        if (fill(l.fill)) p.fill([n, e, s, o], l.fill!, 7);
        p.path([n, e, s, o, n], pen("ink"));
        p.path([o, down(o), down(s), down(e), e], pen("ink"));
        p.line(s, down(s), pen("ink"));
        if (it.inside) p.say(l.text, [x, mid(top + w / 4, 18)], 18, pen("ink"));
        else {
          p.line([x + w / 2 + 6, top + w / 4], [x + w / 2 + 34, top + w / 4], "soft", 1.3);
          p.say(l.text, [x + w / 2 + 42, mid(top + w / 4, 18)], 18, pen("ink"), "start");
          if (l.small) p.say(l.small, [x + w / 2 + 42, mid(top + w / 4, 18) + 20], 15, "soft", "start");
        }
      });
    } else if ("glass" in it) {
      const [cx, cy, r] = it.glass;
      if (it.on) {
        // from the two near corners of what's under it to where the rim just touches
        const [x, y, w, h] = it.on;
        const near = Math.abs(cx - (x + w / 2)) > Math.abs(cy - (y + h / 2)) ? (cx < x ? [[x, y], [x, y + h]] : [[x + w, y], [x + w, y + h]]) : cy > y ? [[x, y + h], [x + w, y + h]] : [[x, y], [x + w, y]];
        near.forEach(([a, b], i) => {
          const d = Math.hypot(a - cx, b - cy);
          if (d <= r) return;
          const base = Math.atan2(b - cy, a - cx);
          const turn = Math.acos(r / d);
          const rim = [base + turn, base - turn].map((k): Pt => [cx + Math.cos(k) * r, cy + Math.sin(k) * r]);
          // the outer one: furthest from the other corner's line
          const [u, v] = near[1 - i];
          const far = Math.hypot(rim[0][0] - u, rim[0][1] - v) > Math.hypot(rim[1][0] - u, rim[1][1] - v) ? rim[0] : rim[1];
          p.line([a, b], far, "soft", 1.4);
        });
      }
      p.oval(cx, cy, r, undefined, pen("ink"));
    } else if ("thing" in it) {
      const size = it.size ?? THINGS[it.thing].size;
      const [x, y] = it.at;
      const f = fill(it.fill);
      const as = pen(it.pen);
      switch (it.thing) {
        case "person": t.person(x, y, size, as); break;
        case "robot": t.robot(x, y, size, f); break;
        case "car": t.car(x, y, size, f, as); break;
        case "house": t.house(x, y, size, f); break;
        case "tree": t.tree(x, y, size, f); break;
        case "cup": t.cup(x, y, size, f); break;
        case "laptop": t.laptop(x, y, size); break;
        case "server": t.server(x, y, size, size * 0.42); break;
        case "phone": t.phone(x, y, size, size * 1.75); break;
        case "page": t.page(x, y, size, size * 1.25); break;
        case "photo": t.photo(x, y, size, size * 0.7); break;
        case "clock": t.clock(x, y, size); break;
        case "cloud": t.cloud(x, y, size, f); break;
        case "sun": t.sun(x, y, size); break;
        case "lock": t.lock(x, y, size, false, f); break;
        case "coin": t.coin(x, y, size, f ?? "orange"); break;
        case "tick": t.tick(x, y, size, pen(it.pen, "green")); break;
        case "cross": t.cross(x, y, size, pen(it.pen, "red")); break;
        case "bubble": {
          t.bubble(x, y, size, 40, "left", f);
          if (it.text) p.say(it.text, [x + size / 2, y + 27], 19, as);
        }
      }
    }
  }
}

type PlotItem = Extract<Item, { plot: unknown }>;
/** a graph: two axes, their numbers, lines through points and marks on them */
function plot(p: Pad, it: PlotItem, pen: (v: Pen | undefined, d?: Pen) => Pen, quiet: boolean) {
  const [x, y, w, h] = it.plot;
  const run = (v: number) => (it.logX ? Math.log10(v) : v);
  const X = (v: number) => x + ((run(v) - run(it.x[0])) / (run(it.x[1]) - run(it.x[0]))) * w;
  const Y = (v: number) => y + h - ((v - it.y[0]) / (it.y[1] - it.y[0])) * h;
  const say = (v: number) => v.toLocaleString("en");
  if (it.yTicks || it.yName) p.line([x, y], [x, y + h], pen("ink"), 1.6);
  p.line([x, y + h], [x + w, y + h], pen("ink"), 1.6);
  it.xTicks?.forEach((v) => {
    p.line([X(v), y + h - 4], [X(v), y + h + 5], pen("ink"), 1.4);
    p.say(say(v), [X(v), y + h + 24], 15, "soft");
  });
  it.yTicks?.forEach((v) => {
    p.line([x - 4, Y(v)], [x + 4, Y(v)], pen("ink"), 1.4);
    p.say(say(v), [x - 11, Y(v) + 5], 15, "soft", "end");
  });
  if (it.xName) p.say(it.xName, [x + w, y + h + (it.xTicks ? 46 : 26)], 17, pen("ink"), "end");
  if (it.yName) p.say(it.yName, [x - 6, y - 12], 17, pen("ink"), "start");
  for (const l of it.lines ?? []) {
    const pts = l.points.map(([a, b]): Pt => [X(a), Y(b)]);
    (l.smooth ? p.curve : p.path)(pts, pen(l.pen, "blue"), 2.6);
    if (l.dots) for (const [a, b] of pts) p.oval(a, b, 5, quiet ? "soft" : (l.pen ?? "blue"), pen(l.pen, "blue"), 5, 2);
    const end = pts.at(-1)!;
    if (l.name) p.say(l.name, [end[0] + 14, end[1] + 6], 17, pen(l.pen, "blue"), "start");
  }
  for (const m of it.marks ?? []) {
    const at: Pt = [X(m.at[0]), Y(m.at[1])];
    p.oval(at[0], at[1], 5.5, pen(m.pen), pen(m.pen), 5.5, 2);
    if (m.text) p.say(m.text, [at[0], at[1] - 14], 17, pen(m.pen));
  }
}

