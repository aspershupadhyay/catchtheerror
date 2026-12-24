import type { Pen } from "@/lib/pad";
import { ROOM, room, sheet } from "./index";
import { PENS, THINGS, type Drawing, type Drawings, type Item } from "./spec";

// What's wrong with a lesson's drawings, in words that say how to put it right. The Studio shows these as you type, the MCP server
// answers with them, and the build stops on them.

type Rule = "text" | "point" | "points" | "pair" | "number" | "pen" | "pens" | "texts" | "yes" | "box" | "ring" | "any";
const has: Record<Rule, (v: unknown) => boolean> = {
  text: (v) => typeof v === "string",
  number: (v) => typeof v === "number" && Number.isFinite(v),
  yes: (v) => typeof v === "boolean",
  pen: (v) => PENS.includes(v as Pen),
  pens: (v) => Array.isArray(v) && v.every((x) => PENS.includes(x as Pen)),
  point: (v) => Array.isArray(v) && v.length === 2 && v.every((x) => Number.isFinite(x)),
  points: (v) => Array.isArray(v) && v.length > 1 && v.length <= 200 && v.every((x) => has.point(x)),
  pair: (v) => Array.isArray(v) && v.length === 2 && v.every((x) => has.point(x)),
  texts: (v) => Array.isArray(v) && v.every((x) => typeof x === "string"),
  box: (v) => Array.isArray(v) && v.length === 4 && v.every((x) => Number.isFinite(x)) && v[2] > 0 && v[3] > 0,
  ring: (v) => Array.isArray(v) && v.length >= 3 && v.length <= 4 && v.every((x) => Number.isFinite(x)) && v[2] > 0,
  any: (v) => v !== undefined,
};
const WANT: Record<Rule, string> = {
  text: "words in quotes", number: "a number", yes: "true or false", pen: `one of ${PENS.join(", ")}`, pens: `a list of ${PENS.join(", ")}`, point: "[across, down]", points: "a list of [across, down]",
  pair: "[[from across, down], [to across, down]]", texts: "a list of words", box: "[left, top, width, height]", ring: "[across, down, radius]", any: "a value",
};
/** each kind of instruction: what it must have (first, its own name) and what it can have */
export const KINDS: Record<string, { must: Record<string, Rule>; can: Record<string, Rule>; use: string; example: Item }> = {
  text: { must: { text: "text", at: "point" }, can: { size: "number", pen: "pen", align: "text" }, use: "Words on their own. `at` is the foot of the line; align start, middle (the usual) or end.", example: { text: "the AI", at: [240, 60], size: 24 } },
  note: { must: { note: "text", at: "point", to: "point" }, can: { small: "text", size: "number", pen: "pen", align: "text" }, use: "A name for something, with a thin line to it. The words go on the side away from the thing, unless align says start or end. `small` is a second, quieter line.", example: { note: "what you type", small: "18 characters", at: [480, 40], to: [440, 34] } },
  tiles: { must: { tiles: "any", at: "point", unit: "number" }, can: { h: "number", gap: "number", by: "text", fills: "pens", size: "number", pen: "pen", edge: "pen", under: "texts", underPen: "pen" }, use: "A row of boxes with words in them. Each is one `unit` wide, or as many as its `w`; by: \"letters\" makes each as wide as its letters. `fills` are used in turn, `under` goes below each. A tile can be {t, w, fill, pen, edge}.", example: { tiles: ["Where", " is", " my"], by: "letters", unit: 23, gap: 6, at: [24, 90], h: 36, fills: ["blue", "orange"], under: ["11977", "382", "922"] } },
  grid: { must: { grid: "any", at: "point", cell: "point" }, can: { lit: "any", fill: "pen", rows: "texts", cols: "texts", size: "number", pen: "pen" }, use: "A table of boxes, given row by row. `lit` lists the [row, column] to colour, from 0.", example: { grid: [[2, 0, 1], [1, 2, 0]], at: [90, 40], cell: [48, 34], rows: ["table 1", "table 2"], cols: ["coffee", "tea", "cake"], lit: [[1, 0], [1, 1], [1, 2]] } },
  box: { must: { box: "box" }, can: { text: "text", size: "number", fill: "pen", pen: "pen", edge: "pen" }, use: "One box: [left, top, width, height].", example: { box: [24, 200, 300, 60], text: "the AI", fill: "soft" } },
  oval: { must: { oval: "ring" }, can: { text: "text", size: "number", fill: "pen", pen: "pen", edge: "pen" }, use: "A circle, or an oval with a fourth number.", example: { oval: [120, 80, 26], text: "+3", fill: "blue" } },
  shape: { must: { shape: "points" }, can: { fill: "pen", pen: "pen" }, use: "Any closed shape, by its corners.", example: { shape: [[40, 120], [120, 40], [200, 120]], fill: "orange" } },
  arrow: { must: { arrow: "pair" }, can: { bend: "number", pen: "pen", w: "number" }, use: "An arrow. `bend` curves it: more than 0 to the left of the way it goes, less to the right.", example: { arrow: [[120, 60], [120, 100]], w: 2 } },
  line: { must: { line: "points" }, can: { pen: "pen", w: "number", smooth: "yes" }, use: "A line through points; smooth: true rounds it into a curve.", example: { line: [[20, 100], [120, 40], [220, 90]], smooth: true, pen: "blue", w: 2.6 } },
  bars: { must: { bars: "any", at: "point", step: "number" }, can: { thick: "number", scale: "number", pen: "pen", labels: "texts", values: "texts" }, use: "Upright bars on a line. `at` is where the first one stands, `step` the distance to the next, `scale` the height of 1.", example: { bars: [18, -9, 26, 6], at: [60, 100], step: 18, thick: 5 } },
  plot: { must: { plot: "box", x: "point", y: "point" }, can: { logX: "yes", xTicks: "any", yTicks: "any", xName: "text", yName: "text", lines: "any", marks: "any" }, use: "A graph. x and y are [from, to]; lines are {points, pen, smooth, dots, name}, marks are {at, text, pen}, all in the graph's own numbers.", example: { plot: [60, 30, 400, 200], x: [0, 5], y: [0, 25], xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 10, 20], xName: "seconds", yName: "metres", lines: [{ points: [[0, 0], [1, 1], [2, 4], [3, 9], [4, 16], [5, 25]], smooth: true }], marks: [{ at: [3, 9], text: "now", pen: "red" }] } },
  layers: { must: { layers: "any", at: "point" }, can: { w: "number", gap: "number", inside: "yes" }, use: "A stack of flat sheets pulled apart, seen from the side, the first on top. `at` is the back corner of the top one. The best way to show something made of layers.", example: { layers: [{ text: "your app", fill: "blue" }, { text: "Python" }, { text: "a small Linux" }], at: [160, 20], w: 200, gap: 60 } },
  glass: { must: { glass: "ring" }, can: { on: "box" }, use: "A round magnifying glass; `on` is the box it's held over. Put what you see in it after it.", example: { glass: [90, 90, 70], on: [220, 60, 27, 32] } },
  thing: { must: { thing: "text", at: "point" }, can: { size: "number", fill: "pen", pen: "pen", text: "text" }, use: `Something real: ${Object.keys(THINGS).join(", ")}.`, example: { thing: "car", at: [120, 90], size: 90, fill: "orange" } },
};
const kindOf = (i: object) => ["thing", "box", "oval", "note", "tiles", "grid", "shape", "arrow", "line", "bars", "plot", "layers", "glass", "text"].find((k) => k in i);

function checkItem(i: unknown, at: string): string[] {
  if (!i || typeof i !== "object" || Array.isArray(i)) return [`${at}: each instruction is an object like ${JSON.stringify(KINDS.box.example)}`];
  const kind = kindOf(i);
  if (!kind) return [`${at}: doesn't say what to draw. Use one of ${Object.keys(KINDS).join(", ")}`];
  const { must, can } = KINDS[kind];
  const v = i as Record<string, unknown>;
  const out: string[] = [];
  for (const [k, r] of Object.entries(must)) if (!has[r](v[k])) out.push(`${at} (${kind}): ${k} should be ${WANT[r]}`);
  for (const [k, x] of Object.entries(v)) {
    if (k in must || k === "part" || k === "whole") continue;
    if (!(k in can)) out.push(`${at} (${kind}): there's no "${k}". It can have ${Object.keys(can).join(", ")}`);
    else if (!has[can[k]](x)) out.push(`${at} (${kind}): ${k} should be ${WANT[can[k]]}`);
  }
  const list = (k: string, ok: (x: unknown) => boolean, want: string) => {
    if (v[k] !== undefined && !(Array.isArray(v[k]) && v[k].length && v[k].length <= 60 && v[k].every(ok))) out.push(`${at} (${kind}): ${k} should be ${want}`);
  };
  const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
  if (kind === "thing" && !(String(v.thing) in THINGS)) out.push(`${at}: there's no drawing of "${String(v.thing)}". There's ${Object.keys(THINGS).join(", ")}`);
  if (kind === "tiles") list("tiles", (x) => typeof x === "string" || (obj(x) && typeof x.t === "string" && (x.w === undefined || has.number(x.w)) && ["fill", "pen", "edge"].every((k) => x[k] === undefined || has.pen(x[k]))), "words, or {t, w, fill, pen, edge}");
  if (kind === "grid") {
    list("grid", (r) => Array.isArray(r) && r.every((x) => typeof x === "string" || typeof x === "number"), "rows of words or numbers");
    list("lit", has.point, "a list of [row, column]");
  }
  if (kind === "bars") list("bars", has.number, "a list of numbers");
  if (kind === "layers") list("layers", (x) => obj(x) && typeof x.text === "string" && (x.fill === undefined || has.pen(x.fill)), "a list of {text, small, fill}");
  if (kind === "plot") {
    for (const k of ["xTicks", "yTicks"]) list(k, has.number, "a list of numbers");
    list("lines", (x) => obj(x) && has.points(x.points) && (x.pen === undefined || has.pen(x.pen)), "a list of {points, pen, smooth, dots, name}");
    list("marks", (x) => obj(x) && has.point(x.at) && (x.pen === undefined || has.pen(x.pen)), "a list of {at, text, pen}");
    for (const k of ["x", "y"]) if (has.point(v[k]) && (v[k] as number[])[0] === (v[k] as number[])[1]) out.push(`${at} (plot): ${k} goes from ${(v[k] as number[])[0]} to ${(v[k] as number[])[1]}, so there's nothing between its ends`);
    if (v.logX && has.point(v.x) && (v.x as number[])[0] <= 0) out.push(`${at} (plot): a logX graph has to start above 0`);
  }
  return out;
}

/** the biggest a drawing may be, and the smallest words in it */
export const LIMITS = { items: 90, alt: [30, 420], say: [12, 110], tall: { wide: 520, narrow: 640, card: 260 }, small: 14 } as const;

/** what you'd see wrong if you looked: words off the sheet, words over words, too tall */
/** the things with a straight frame round them, that words can run into */
const FRAMES = new Set(["phone", "page", "photo", "server", "laptop"]);

export function checkSheet(items: readonly Item[], kind: keyof typeof ROOM, name: string, where: string): string[] {
  const out: string[] = [];
  const width = ROOM[kind];
  let drawn: ReturnType<typeof sheet>;
  try {
    drawn = sheet(items, name);
  } catch {
    // the checks before this one should have said why; a drawing that can't be drawn must never stop somebody's editor
    return [`${where}: can't be drawn. Check that every number in it is a real one`];
  }
  const { marks, height } = drawn;
  if (height > LIMITS.tall[kind]) out.push(`${where}: ${height} tall, and ${LIMITS.tall[kind]} is the most that fits a screen`);
  const words = marks.flatMap((m) => ("text" in m ? [{ m, r: room(m) }] : []));
  for (const { m, r } of words) {
    if (r[0] < 0 || r[1] > width) out.push(`${where}: “${m.text}” runs off the sheet (${Math.round(r[0])} to ${Math.round(r[1])}, and the sheet is 0 to ${width})`);
    if (m.size < LIMITS.small) out.push(`${where}: “${m.text}” is too small to read (${m.size}; ${LIMITS.small} is the smallest)`);
  }
  const off = marks.find((m) => "d" in m && (room(m)[0] < -6 || room(m)[1] > width + 6));
  if (off) out.push(`${where}: a line goes from ${Math.round(room(off)[0])} to ${Math.round(room(off)[1])}, and the sheet is 0 to ${width}`);
  words.forEach(({ m, r }, i) => {
    for (const o of words.slice(i + 1)) if (Math.min(r[1], o.r[1]) - Math.max(r[0], o.r[0]) > 2 && Math.min(r[3], o.r[3]) - Math.max(r[2], o.r[2]) > 3) out.push(`${where}: “${m.text}” and “${o.m.text}” are on top of each other`);
  });
  // words are inside a box or outside it, with a little air: not across its edge, and not leaning on it
  for (const item of items) {
    if (!("box" in item || "tiles" in item || ("thing" in item && FRAMES.has(item.thing)))) continue;
    const own = sheet([item], name).marks;
    const said = new Set(own.flatMap((m) => ("text" in m ? [m.text] : [])));
    const edges = own.flatMap((m) => ("d" in m ? [room(m)] : []));
    const b = [Math.min(...edges.map((e) => e[0])), Math.max(...edges.map((e) => e[1])), Math.min(...edges.map((e) => e[2])), Math.max(...edges.map((e) => e[3]))];
    const hit = words.find(({ m, r }) => {
      if (said.has(m.text) || Math.min(r[3], b[3]) - Math.max(r[2], b[2]) < 6) return false;
      const inside = r[0] >= b[0] - 1 && r[1] <= b[1] + 1;
      return !inside && r[1] > b[0] - 2 && r[0] < b[1] + 2;
    });
    if (hit) out.push(`${where}: “${hit.m.text}” touches the edge of ${"thing" in item ? `the ${item.thing}` : "a box"}. Leave 6 or more between them`);
  }
  const pens = new Set(marks.map((m) => m.pen).filter((p) => p !== "ink" && p !== "soft" && p !== "paper"));
  if (pens.size > 4) out.push(`${where}: ${pens.size} colours. Four is the most, and each should mean one thing`);
  return out;
}

/** `looks: false` leaves out how it looks (words on top of each other, off the sheet, too small): the drawing can be drawn and kept, and
 *  only has to be put right before it's published. */
export function checkDrawing(name: string, d: Drawing, { looks = true } = {}): string[] {
  if (!d || typeof d !== "object") return [`${name}: a drawing is {alt, say, wide, narrow}`];
  const out: string[] = [];
  if (typeof d.alt !== "string" || d.alt.length < LIMITS.alt[0] || d.alt.length > LIMITS.alt[1]) out.push(`${name}: alt says what's in the drawing for somebody who can't see it, ${LIMITS.alt[0]} to ${LIMITS.alt[1]} characters`);
  if (d.say !== undefined && (typeof d.say !== "string" || d.say.length < LIMITS.say[0] || d.say.length > LIMITS.say[1])) out.push(`${name}: say is the sentence under it when it's opened, ${LIMITS.say[0]} to ${LIMITS.say[1]} characters`);
  const card = name === "card";
  if (!Array.isArray(d.wide) || !d.wide.length) return [...out, `${name}: wide is the list of what to draw`];
  if (d.narrow !== undefined && (!Array.isArray(d.narrow) || !d.narrow.length)) return [...out, `${name}: narrow is the list for a phone`];
  for (const k of ["wide", "narrow"] as const) {
    const items = d[k];
    if (!items) continue;
    if (items.length > LIMITS.items) out.push(`${name}, ${k}: ${items.length} instructions. ${LIMITS.items} is the most: draw less, or two drawings`);
    out.push(...items.flatMap((i, n) => checkItem(i, `${name}, ${k}, line ${n + 1}`)));
  }
  // only look at it once every instruction makes sense
  if (out.length || !looks) return out;
  if (card) return checkSheet(d.wide, "card", name, name);
  out.push(...checkSheet(d.wide, "wide", name, `${name}, wide`));
  if (d.narrow) out.push(...checkSheet(d.narrow, "narrow", name, `${name}, narrow`));
  else if (sheet(d.wide, name).marks.some((m) => room(m)[1] > ROOM.narrow)) out.push(`${name}: it's wider than a phone, so it needs a narrow version too (${ROOM.narrow} across)`);
  return out;
}

/** which drawings a lesson's text uses, and which part of each it picks out */
export const used = (body: string) => [...body.matchAll(/<Drawing\s+name="([^"]*)"(?:\s+lit="([^"]*)")?\s*\/>/g)].map((m) => ({ name: m[1], lit: m[2] as string | undefined }));

/** all of a lesson's drawings, and how its text uses them */
export function checkDrawings(all: Drawings, body?: string, how?: { looks?: boolean }): string[] {
  const out = Object.entries(all).flatMap(([name, d]) => [...(/^[a-z][a-z0-9-]{1,30}$/.test(name) ? [] : [`"${name}": name a drawing in lower case, like where-it-breaks`]), ...checkDrawing(name, d, how)]);
  if (body === undefined) return out;
  const uses = used(body);
  for (const { name, lit } of uses) {
    if (!all[name]) out.push(`The text uses a drawing called "${name}", and there isn't one`);
    else if (lit && ![...all[name].wide, ...(all[name].narrow ?? [])].some((i) => i.part === lit)) out.push(`The text picks out "${lit}" in "${name}", and nothing in it is part "${lit}"`);
  }
  // the page shows it under the title: the same picture again within a screen or so is one too many
  const again = body.search(/<Drawing\s+name="hero"\s*\/>/);
  const before = again < 0 ? Infinity : body.slice(0, again).replace(/```[\s\S]*?```|<[^>]*>/g, "").split(/\s+/).length;
  if (before < 250) out.push(`The page shows "hero" under the title already, and here it is again after ${before} words. Take it out, bring it back further down, or light up one part: <Drawing name="hero" lit="..." />`);
  if (Object.keys(all).length) {
    if (!all.hero) out.push('One drawing has to be called "hero": the big one at the top, with the whole idea in it');
    if (!all.card) out.push(`One drawing has to be called "card": a small one, ${ROOM.card} across, for the contents lists and for sharing`);
    for (const name of Object.keys(all)) if (name !== "hero" && name !== "card" && !uses.some((u) => u.name === name)) out.push(`"${name}" isn't used in the text. Add <Drawing name="${name}" />, or take it out`);
  }
  return out;
}
