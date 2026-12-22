// The maths the lesson kit's tools do in the browser: formulas typed as text, grids, slides over a picture, picking the
// next word, how a number is stored, and an animal learning its way round. Pure functions, no imports, so every number a
// reader sees can be tested (tests/unit/maths.test.ts).

/* ------------------------------------------------------------------------------------------- formulas as text */
export type Fn = (x: number) => number;

const NAMED: Record<string, (...a: number[]) => number> = {
  exp: Math.exp,
  ln: Math.log,
  log2: Math.log2,
  sqrt: Math.sqrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tanh: Math.tanh,
  max: Math.max,
  min: Math.min,
  relu: (x) => Math.max(0, x),
  sigmoid: (x) => 1 / (1 + Math.exp(-x)),
  silu: (x) => x / (1 + Math.exp(-x)),
  softplus: (x) => Math.log1p(Math.exp(x)),
};
const CONSTANT: Record<string, number> = { e: Math.E, pi: Math.PI };

/**
 * "x^2 - 3x" as a function of x. A lesson writes its curves as text because a page can only hand a tool plain data, and
 * the site's security rules don't let a browser run text as code: so this reads it. + - * / ^, brackets, 3x, and the
 * names above.
 */
export function formula(text: string): Fn {
  const t = text.replace(/\s+/g, "").replace(/−/g, "-");
  let i = 0;
  const bad = (): never => {
    throw new Error(`can't read the formula "${text}" near "${t.slice(i, i + 8) || "the end"}"`);
  };
  const sum = (): Fn => {
    let left = product();
    while (t[i] === "+" || t[i] === "-") {
      const [op, a] = [t[i++], left];
      const b = product();
      left = op === "+" ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    return left;
  };
  const product = (): Fn => {
    let left = unary();
    for (;;) {
      const a = left;
      if (t[i] === "*" || t[i] === "/") {
        const op = t[i++];
        const b = unary();
        left = op === "*" ? (x) => a(x) * b(x) : (x) => a(x) / b(x);
      } else if (/[a-z(]/.test(t[i] ?? "")) {
        const b = power(); // 3x, 2(x+1)
        left = (x) => a(x) * b(x);
      } else return left;
    }
  };
  const unary = (): Fn => {
    if (t[i] !== "-") return power();
    i++;
    const a = unary();
    return (x) => -a(x);
  };
  const power = (): Fn => {
    const a = atom();
    if (t[i] !== "^") return a;
    i++;
    const b = unary();
    return (x) => a(x) ** b(x);
  };
  const atom = (): Fn => {
    const n = /^\d+(\.\d+)?/.exec(t.slice(i))?.[0];
    if (n) {
      i += n.length;
      const v = Number(n);
      return () => v;
    }
    if (t[i] === "(") {
      i++;
      const a = sum();
      if (t[i++] !== ")") bad();
      return a;
    }
    const name = /^[a-z]+\d*/.exec(t.slice(i))?.[0];
    if (!name) return bad();
    if (NAMED[name] && t[i + name.length] === "(") {
      i += name.length + 1;
      const args = [sum()];
      while (t[i] === ",") {
        i++;
        args.push(sum());
      }
      if (t[i++] !== ")") bad();
      const f = NAMED[name];
      return (x) => f(...args.map((a) => a(x)));
    }
    if (name in CONSTANT) {
      i += name.length;
      return () => CONSTANT[name];
    }
    if (t[i] === "x") {
      i++;
      return (x) => x;
    }
    return bad();
  };
  if (/[\d.]\s+[\d.]/.test(text)) bad(); // two numbers with nothing between them
  const out = sum();
  if (i < t.length) bad();
  return out;
}

/** The slope of f at x, from two points a hair either side of it. */
export const slopeAt = (f: Fn, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);

/** Where rolling downhill goes: each step moves against the slope, `rate` times as far as it's steep. */
export function descend(f: Fn, start: number, rate: number, steps: number, momentum = 0): number[] {
  const path = [start];
  let v = 0;
  for (let k = 0; k < steps; k++) {
    const x = path[path.length - 1];
    v = momentum * v + slopeAt(f, x);
    const next = x - rate * v;
    if (!Number.isFinite(next) || Math.abs(next) > 1e6) break;
    path.push(next);
  }
  return path;
}

/** n points of f from a to b, for drawing. */
export const sample = (f: Fn, a: number, b: number, n = 121): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const x = a + ((b - a) * i) / (n - 1);
    return [x, f(x)];
  });

/* ------------------------------------------------------------------------------------------- grids of numbers */
export type Grid = number[][];
export type Op = "dot" | "times" | "plus";
/** one cell of an answer: which cells of a and b made it, and the sum written out */
export type Made = { value: number; a: [number, number][]; b: [number, number][]; parts: [number, number][] };

/** Every cell of a × b (rows times columns), or a * b and a + b cell by cell, stretching a side of length one to fit. */
export function combine(a: Grid, b: Grid, op: Op): Made[][] {
  const [ar, ac, br, bc] = [a.length, a[0].length, b.length, b[0].length];
  if (op === "dot") {
    if (ac !== br) throw new Error(`a ${ar}×${ac} grid can't multiply a ${br}×${bc} one: ${ac} isn't ${br}`);
    return a.map((row, i) =>
      b[0].map((_, j) => {
        const parts = row.map((v, k): [number, number] => [v, b[k][j]]);
        return { value: parts.reduce((s, [x, y]) => s + x * y, 0), a: row.map((_, k): [number, number] => [i, k]), b: b.map((_, k): [number, number] => [k, j]), parts };
      }),
    );
  }
  const fit = (p: number, q: number) => {
    if (p !== q && p !== 1 && q !== 1) throw new Error(`${ar}×${ac} and ${br}×${bc} don't fit each other`);
    return Math.max(p, q);
  };
  const [rows, cols] = [fit(ar, br), fit(ac, bc)];
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => {
      const [p, q]: [number, number][] = [[ar === 1 ? 0 : i, ac === 1 ? 0 : j], [br === 1 ? 0 : i, bc === 1 ? 0 : j]];
      const [x, y] = [a[p[0]][p[1]], b[q[0]][q[1]]];
      return { value: op === "plus" ? x + y : x * y, a: [p], b: [q], parts: [[x, y] as [number, number]] };
    }),
  );
}

/** A small grid slid over a big one: at each stop, multiply what's under it and add up. No edges are added. */
export function slide(image: Grid, kernel: Grid, stride = 1): Grid {
  const [k, l] = [kernel.length, kernel[0].length];
  const out: Grid = [];
  for (let i = 0; i + k <= image.length; i += stride) {
    const row: number[] = [];
    for (let j = 0; j + l <= image[0].length; j += stride) {
      let s = 0;
      for (let p = 0; p < k; p++) for (let q = 0; q < l; q++) s += image[i + p][j + q] * kernel[p][q];
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

/* ------------------------------------------------------------------------------------------- arrows */
export type Vec = [number, number];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];
export const size = (a: Vec) => Math.hypot(a[0], a[1]);
/** 1 is the same way, 0 is square on, −1 is the opposite way */
export const alike = (a: Vec, b: Vec) => (size(a) && size(b) ? dot(a, b) / (size(a) * size(b)) : 0);

/* ------------------------------------------------------------------------------------------- picking the next word */
/** Chances after keeping only the best k, then only the smallest set that adds up to p. What's left shares 100%. */
export function shortlist(chances: number[], k = Infinity, p = 1): number[] {
  const order = chances.map((c, i) => [c, i] as const).sort((x, y) => y[0] - x[0]);
  const keep = new Set<number>();
  let total = 0;
  for (const [c, i] of order) {
    if (keep.size >= k || (keep.size && total >= p - 1e-12)) break;
    keep.add(i);
    total += c;
  }
  return chances.map((c, i) => (keep.has(i) ? c / total : 0));
}

/** Which one a roll between 0 and 1 lands on. */
export function draw(chances: number[], roll: number): number {
  let at = 0;
  for (let i = 0; i < chances.length; i++) {
    at += chances[i];
    if (roll < at) return i;
  }
  return chances.findLastIndex((c) => c > 0);
}

/**
 * How surprised you'd be on average if things happen as often as p says and you expected q (`cross`), if you'd expected p
 * itself (`least`), and what believing q cost you (`extra`). Something that happens and you called impossible costs forever.
 */
export function surprise(p: number[], q: number[], base = 2) {
  const log = (x: number) => Math.log(x) / Math.log(base);
  const cross = p.reduce((s, v, i) => (v ? s - v * log(q[i]) : s), 0);
  const least = p.reduce((s, v) => (v ? s - v * log(v) : s), 0);
  return { cross, least, extra: Math.max(0, cross - least) };
}

/* ------------------------------------------------------------------------------------------- how a number is kept */
export type Format = "fp32" | "bf16" | "fp16" | "int8" | "int4";
export const FORMATS: Record<Format, { name: string; bits: number; exponent: number }> = {
  fp32: { name: "32-bit float", bits: 32, exponent: 8 },
  bf16: { name: "bfloat16", bits: 16, exponent: 8 },
  fp16: { name: "16-bit float", bits: 16, exponent: 5 },
  int8: { name: "8-bit integer", bits: 8, exponent: 0 },
  int4: { name: "4-bit integer", bits: 4, exponent: 0 },
};
export type Kept = { bits: string; value: number };

/** v as a computer keeps it in this format. The integers share out −range to range in equal steps. */
export function keep(v: number, format: Format, range = 1): Kept {
  const { bits: n, exponent: e } = FORMATS[format];
  if (!e) {
    const most = 2 ** (n - 1) - 1;
    const step = range / most;
    const q = Math.max(-most, Math.min(most, Math.round(v / step)));
    return { bits: (q < 0 ? 2 ** n + q : q).toString(2).padStart(n, "0"), value: q * step };
  }
  const m = n - 1 - e;
  const bias = 2 ** (e - 1) - 1;
  const sign = v < 0 || Object.is(v, -0) ? "1" : "0";
  const a = Math.abs(v);
  const word = (exp: number, frac: number) => sign + exp.toString(2).padStart(e, "0") + frac.toString(2).padStart(m, "0");
  const signed = (x: number) => (sign === "1" ? -x : x);
  if (a === 0) return { bits: word(0, 0), value: signed(0) };
  let p = Math.max(Math.floor(Math.log2(a)), 1 - bias);
  // round half to even, the way the hardware does
  const even = (x: number) => {
    const f = Math.floor(x);
    return x - f === 0.5 ? f + (f % 2) : Math.round(x);
  };
  let frac = even((a / 2 ** p) * 2 ** m);
  if (frac >= 2 ** (m + 1)) {
    frac /= 2;
    p++;
  }
  if (p > bias) return { bits: word(2 ** e - 1, 0), value: signed(Infinity) };
  const small = frac < 2 ** m;
  return { bits: word(small ? 0 : p + bias, small ? frac : frac - 2 ** m), value: signed((frac / 2 ** m) * 2 ** p) };
}

/* ------------------------------------------------------------------------------------------- learning by reward */
export type Place = "." | "#" | "x" | "o"; // ground, rock, tar, the food
export type Land = { map: Place[][]; start: [number, number] };
/** up, right, down, left */
export const MOVES: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export type Values = number[][][];

/** "S..o" and so on: S is where it starts, # rock, x tar, o the food. */
export function land(rows: string[]): Land {
  let start: [number, number] | null = null;
  const map = rows.map((r, i) =>
    [...r].map((c, j): Place => {
      if (c === "S") start = [i, j];
      else if (!".#xo".includes(c)) throw new Error(`"${c}" isn't a place: use S . # x o`);
      return c === "S" ? "." : (c as Place);
    }),
  );
  if (!start) throw new Error("the map needs an S to start from");
  if (!rows.join("").includes("o")) throw new Error("the map needs an o to reach");
  if (new Set(rows.map((r) => r.length)).size > 1) throw new Error("the map's rows aren't all as long");
  return { map, start };
}

export const blank = ({ map }: Land): Values => map.map((r) => r.map(() => [0, 0, 0, 0]));

/** What happens if it goes that way: where it ends up, what it's paid, and whether that's the end. */
export function move({ map }: Land, [i, j]: [number, number], way: number): { to: [number, number]; pay: number; over: boolean } {
  const to: [number, number] = [i + MOVES[way][0], j + MOVES[way][1]];
  const there = map[to[0]]?.[to[1]];
  if (!there || there === "#") return { to: [i, j], pay: -0.04, over: false };
  return { to, pay: there === "o" ? 1 : there === "x" ? -1 : -0.04, over: there === "o" || there === "x" };
}

/**
 * One try from the start, learning on the way: Q-learning, exactly. `explore` is how often it goes a random way instead
 * of the best it knows. Changes q, and says where it went and how it ended.
 */
export function tryOnce(at: Land, q: Values, explore: number, roll: () => number, rate = 0.5, later = 0.95, most = 60) {
  let here = at.start;
  const path = [here];
  let total = 0;
  for (let k = 0; k < most; k++) {
    const known = q[here[0]][here[1]];
    const best = Math.max(...known);
    const ties = known.flatMap((v, w) => (v === best ? [w] : []));
    const way = roll() < explore ? Math.floor(roll() * 4) : ties[Math.floor(roll() * ties.length)];
    const { to, pay, over } = move(at, here, way);
    const ahead = over ? 0 : Math.max(...q[to[0]][to[1]]);
    known[way] += rate * (pay + later * ahead - known[way]);
    total += pay;
    here = to;
    path.push(here);
    if (over) return { path, total, won: at.map[to[0]][to[1]] === "o" };
  }
  return { path, total, won: false };
}
