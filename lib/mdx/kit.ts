// The maths behind the lesson kit: chart scales, softmax, error-bar overlaps and code-fence options. Pure functions,
// so the components stay thin and every number they draw can be tested (tests/unit/kit.test.ts).

/** Round, readable tick values covering [lo, hi]: steps of 1, 2 or 5 times a power of ten. */
export function ticks(lo: number, hi: number, target = 5): number[] {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [];
  if (hi === lo) return [lo];
  if (hi < lo) [lo, hi] = [hi, lo];
  const raw = (hi - lo) / Math.max(1, target);
  const pow = 10 ** Math.floor(Math.log10(raw));
  // the smallest round step near the target count: a little denser rather than too sparse
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw * 0.75) ?? 10 * pow;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

/** The domain a chart should show: the data, widened to the ticks around it. */
export function domain(values: number[], from?: number, to?: number): [number, number] {
  const lo = from ?? Math.min(...values);
  const hi = to ?? Math.max(...values);
  if (lo === hi) return [lo - 1, hi + 1];
  const t = ticks(lo, hi);
  const step = t.length > 1 ? t[1] - t[0] : 1;
  return [from ?? Math.min(lo, Math.floor(lo / step) * step), to ?? Math.max(hi, Math.ceil(hi / step) * step)];
}

/** Where v sits in [lo, hi], as a percentage clamped to 0–100. */
export const pct = (v: number, [lo, hi]: [number, number]) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo || 1)) * 100));

/** softmax(z / T): scores to chances that add up to 1. Subtracts the largest score first, so it never overflows. */
export function softmax(scores: number[], temperature = 1): number[] {
  if (!scores.length) return [];
  const t = Math.max(temperature, 1e-6);
  const scaled = scores.map((z) => z / t);
  const top = Math.max(...scaled);
  const exps = scaled.map((z) => Math.exp(z - top));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export type Score = { label: string; value: number; ci?: number };

/** What a reader should conclude from scores with error bars: is the leader clear of the next one, and who is behind. */
export function overlapNote(rows: Score[]): string | null {
  const ranked = rows.filter((r) => r.ci !== undefined).sort((a, b) => b.value - a.value);
  if (ranked.length < 2) return null;
  const [a, b] = ranked;
  const lo = (r: Score) => r.value - (r.ci ?? 0);
  const hi = (r: Score) => r.value + (r.ci ?? 0);
  const tied = hi(b) >= lo(a);
  const behind = ranked.slice(2).filter((r) => hi(r) < lo(a));
  const head = tied ? `${a.label} and ${b.label} overlap: no real lead.` : `${a.label} is clearly ahead of ${b.label}.`;
  return behind.length ? `${head} ${behind.map((r) => r.label).join(", ")} ${behind.length > 1 ? "are" : "is"} clearly behind.` : head;
}

/** Line numbers from "4", "2-3" or "1,4-5" (1-based). */
export function lineSet(spec = ""): Set<number> {
  const out = new Set<number>();
  for (const part of spec.split(",")) {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = Number(m[2] ?? m[1]);
    for (let i = Math.min(a, b); i <= Math.max(a, b) && i - a < 500; i++) out.add(i);
  }
  return out;
}

/** A code fence's options: ```python file=softmax.py mark=4 → { file: "softmax.py", mark: "4" }. Quotes allowed. */
export function fenceMeta(meta = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of meta.matchAll(/(\w+)=(?:"([^"]*)"|'([^']*)'|(\S+))/g)) out[m[1]] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

/** Several lines as one table: every x that any of them has, in order, and each line's value there if it has one. */
export function byX(lines: { data: [number, number][] }[]): (number | undefined)[][] {
  const at = lines.map((l) => new Map(l.data));
  return [...new Set(lines.flatMap((l) => l.data.map((p) => p[0])))].sort((a, b) => a - b).map((x) => [x, ...at.map((m) => m.get(x))]);
}

/** Numbers as a lesson shows them: fixed decimals, a true minus sign. */
export const num = (v: number, digits = 1) => {
  const s = v.toFixed(digits);
  return Number(s) === 0 ? s.replace("-", "") : s.replace(/^-/, "−"); // −0.001 at two decimals is 0.00, not −0.00
};

/** One go at a job, many times over: for each try, the step where it went wrong, or Infinity if it never did. */
export type Run = number[];
export const runOnce = (tries: number, steps: number, works: number, roll: () => number): Run =>
  Array.from({ length: tries }, () => {
    for (let s = 1; s <= steps; s++) if (roll() >= works) return s;
    return Infinity;
  });
