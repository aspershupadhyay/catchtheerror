// Byte-pair encoding on a handful of words: the counting and the gluing, for the figure that shows it.

/** the two neighbours that sit together most often, if any do it twice. The first of a tie wins */
export function bestPair(rows: readonly (readonly string[])[]): { pair: [string, string]; n: number } | null {
  const seen = new Map<string, { pair: [string, string]; n: number }>();
  for (const r of rows)
    for (let i = 1; i < r.length; i++) {
      const key = `${r[i - 1]} ${r[i]}`;
      const s = seen.get(key) ?? { pair: [r[i - 1], r[i]] as [string, string], n: 0 };
      s.n++;
      seen.set(key, s);
    }
  let best: { pair: [string, string]; n: number } | null = null;
  for (const s of seen.values()) if (s.n > (best?.n ?? 1)) best = s;
  return best;
}

export const glue = (row: readonly string[], [a, b]: readonly [string, string]) => {
  const out: string[] = [];
  for (let i = 0; i < row.length; i++) {
    if (row[i] === a && row[i + 1] === b) out.push(a + row[++i]);
    else out.push(row[i]);
  }
  return out;
};
