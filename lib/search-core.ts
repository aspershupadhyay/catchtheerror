// Search that runs in the browser: types and ranking only, no data, so the client bundle stays small. The index
// itself is built by lib/search.ts at build time and served as /search.json.

export type SearchKind = "lesson" | "planned" | "course" | "paper" | "term" | "page";
export type SearchEntry = {
  kind: SearchKind;
  title: string;
  /** one line under the title */
  hint: string;
  href: string;
  /** extra words that should match but aren't shown */
  keys?: string;
};

/** Rank entries for a query: every word must match somewhere; title matches and word starts rank higher. */
export function search(index: readonly SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const words = query.toLowerCase().normalize("NFKD").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of index) {
    const title = e.title.toLowerCase();
    const rest = `${e.hint} ${e.keys ?? ""}`.toLowerCase();
    let score = 0;
    let all = true;
    for (const w of words) {
      const t = title.indexOf(w);
      const r = rest.indexOf(w);
      if (t < 0 && r < 0) {
        all = false;
        break;
      }
      if (t >= 0) score += t === 0 || title[t - 1] === " " ? 6 : 4;
      else score += 1;
    }
    if (!all) continue;
    if (e.kind === "lesson") score += 1.5;
    if (e.kind === "planned") score -= 1;
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.e);
}
