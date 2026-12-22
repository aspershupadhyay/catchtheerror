// The AI. It really is this small: it reads the names, and for each run of letters keeps a list of what came next.
import { NAMES } from "./names";

export type Rand = () => number;
export const seeded = (s: number): Rand => () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
export const hash = (t: string) => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export const REAL: ReadonlySet<string> = new Set(NAMES);
export const ABC = "abcdefghijklmnopqrstuvwxyz";
const lists: Record<number, Map<string, string[]>> = {};
/** what followed each run of k letters, in every real name. "." is the start and the end. */
export function learn(k: number) {
  if (lists[k]) return lists[k];
  const m = (lists[k] = new Map<string, string[]>());
  for (const w of NAMES) {
    const s = ".".repeat(k) + w + ".";
    for (let i = k; i < s.length; i++) {
      const key = s.slice(i - k, i);
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(s[i]);
    }
  }
  return m;
}
export const pick = <T,>(a: ArrayLike<T>, r: Rand = Math.random): T => a[Math.floor(r() * a.length)];
/** memory: -1 = letters from a hat, 0 = knows which letters are common, k = looks back k letters */
export function invent(memory: number) {
  for (;;) {
    let out = "";
    if (memory < 1) {
      const pool = memory < 0 ? [...ABC] : learn(0).get("")!.filter((c) => c !== ".");
      for (let n = 5 + Math.floor(Math.random() * 5); n--; ) out += pick(pool);
      return out;
    }
    const m = learn(memory);
    let c = ".".repeat(memory);
    while (out.length < 18) {
      const x = pick(m.get(c)!);
      if (x === ".") break;
      out += x;
      c = (c + x).slice(-memory);
    }
    if (out.length > 4 && out.length < 15) return out;
  }
}
export const plain = (t: string) => t.toLowerCase().replace(/ß/g, "ss").replace(/[øœ]/g, "o").replace(/[æ]/g, "ae").replace(/ł/g, "l").replace(/đ/g, "d").normalize("NFD").replace(/[^a-z]/g, "");
/** what came after the last `memory` letters of `t`; if real names never had them, it looks back one less */
export function next(t: string, memory: number): string[] {
  for (let k = memory; k > 0; k--) {
    const seen = learn(k).get(("." .repeat(k) + t).slice(-k));
    if (seen) return seen;
  }
  return learn(0).get("")!;
}
/** carries on from somebody's name; gives back only the letters it added */
export function carryOn(name: string, memory: number) {
  const start = plain(name);
  for (let tries = 0; ; tries++) {
    let add = "";
    if (memory < 1) {
      const pool = memory < 0 ? [...ABC] : learn(0).get("")!.filter((c) => c !== ".");
      for (let n = 5 + Math.floor(Math.random() * 2); n--; ) add += pick(pool);
      return add;
    }
    while (add.length < 12) {
      const x = pick(next(start + add, memory));
      if (x === ".") break;
      add += x;
    }
    if ((add.length > 3 && add.length < 11) || tries > 400) return add;
  }
}
/** which letters give a name away: `bad[i]` when real names hardly ever put letter i after the one before it */
export function check(w: string, from = 0, unfinished = false) {
  const pairs = learn(1), triples = learn(2);
  const s = "." + w + ".";
  const bad: boolean[] = Array(w.length).fill(false);
  let odd = 0;
  for (let i = from + 1; i < s.length - (unfinished ? 1 : 0); i++) {
    const after = pairs.get(s[i - 1]) ?? [];
    const share = after.filter((c) => c === s[i]).length / (after.length || 1);
    if (share < 0.004) {
      odd += 1;
      bad[Math.min(w.length - 1, i - 1)] = true;
    } else if (share < 0.02) odd += 0.35;
    else if (i > 1 && !(triples.get(s.slice(i - 2, i)) ?? []).includes(s[i])) odd += 0.3;
  }
  return { bad, odd: odd / Math.max(1, w.length - from) };
}
