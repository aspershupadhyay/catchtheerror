// Refreshes content/papers/feed.json: the new papers on /papers. The deploy runs this once a day, so a reader's browser never asks
// anybody for the list. If anything goes wrong it says so and leaves the file as it was: an old list is better than none.
//
// Where it comes from: Hugging Face's Daily Papers says which papers people are talking about (and who wrote them where), and
// arXiv's API says what each one is. arXiv asks for no more than one request every three seconds; this makes one.
//
// Usage: node scripts/papers.mjs [days=8] [keep=30]
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const out = join(import.meta.dirname, "..", "content", "papers", "feed.json");
const days = Number(process.argv[2] ?? 8);
const keep = Number(process.argv[3] ?? 30);
const headers = { "user-agent": "paper-list/1.0" };

const get = async (url) => {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r;
};
const flat = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const day = (back) => new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10);

const TOPICS = { "cs.CL": "Language", "cs.CV": "Vision", "cs.RO": "Robots", "cs.LG": "Learning", "stat.ML": "Learning", "cs.AI": "AI" };

const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", tau: "τ", phi: "φ", psi: "ψ", omega: "ω", Delta: "Δ", Sigma: "Σ", Omega: "Ω", times: "×", infty: "∞", approx: "≈", sim: "~", to: "→", rightarrow: "→" };

/** arXiv's titles and summaries are typed in TeX; a card shows plain words, so the markup is taken out */
export const plain = (s) =>
  s
    .replace(/\\(?:text\w*|emph|math\w+|mbox|operatorname)\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (all, name) => GREEK[name] ?? name)
    .replace(/\\([%&_#$])/g, (all, c) => (c === "$" ? "\u0000" : c))
    .replace(/[${}]/g, "")
    .replace(/\u0000/g, "$")
    .replace(/``|''/g, '"')
    .replace(/\s+/g, " ")
    .trim();

/** what arXiv's Atom answer says about each paper */
export function entries(xml) {
  const text = (e, tag) => {
    const m = e.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
    return m ? flat(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&")) : "";
  };
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: text(e, "id").replace(/^.*\/abs\//, "").replace(/v\d+$/, ""),
    title: text(e, "title"),
    authors: [...e.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>/g)].map((a) => flat(a[1])),
    date: text(e, "published").slice(0, 10),
    category: e.match(/<arxiv:primary_category[^>]*term="([^"]+)"/)?.[1] ?? "",
    abstract: text(e, "summary"),
  }));
}

/** the start of an abstract, cut at the end of a word */
export const start = (s, most = 700) => (s.length <= most ? s : `${s.slice(0, s.lastIndexOf(" ", most))} …`);

export function entry(a, hf) {
  const org = flat(hf?.organization?.fullname ?? hf?.organization?.name);
  return {
    id: a.id,
    title: plain(a.title),
    by: a.authors.length > 1 ? `${a.authors[0]} et al.` : (a.authors[0] ?? ""),
    // every name, as arXiv has it: the reader shows these and not what it can make out of the title page
    authors: a.authors.slice(0, 100),
    date: a.date,
    topic: TOPICS[a.category] ?? "Other",
    ...(org ? { org: org.slice(0, 40) } : {}),
    votes: Math.max(0, Number(hf?.upvotes) || 0),
    abstract: start(plain(a.abstract)),
  };
}

async function main() {
  const found = new Map();
  for (let back = 0; back < days; back++) {
    const list = await (await get(`https://huggingface.co/api/daily_papers?date=${day(back)}&limit=100`)).json().catch(() => []);
    for (const x of Array.isArray(list) ? list : []) {
      const p = x?.paper;
      if (p && /^\d{4}\.\d{4,5}$/.test(p.id) && !found.has(p.id)) found.set(p.id, { ...p, organization: x.organization ?? p.organization });
    }
  }
  // the ones people talked about most
  const top = [...found.values()].sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0)).slice(0, keep);
  if (top.length < 12) throw new Error(`only ${top.length} papers found`);
  const xml = await (await get(`https://export.arxiv.org/api/query?id_list=${top.map((p) => p.id).join(",")}&max_results=${top.length}`)).text();
  const papers = entries(xml)
    .filter((a) => a.title && a.abstract && a.authors.length && /^\d{4}-\d\d-\d\d$/.test(a.date))
    .map((a) => entry(a, found.get(a.id)))
    .sort((a, b) => b.date.localeCompare(a.date) || b.votes - a.votes);
  // fewer than this is a bad day at one end or the other: yesterday's list is better
  if (papers.length < 12) throw new Error(`arXiv knew only ${papers.length} of them`);
  writeFileSync(out, `{\n  "fetched": "${day(0)}",\n  "papers": [\n${papers.map((p) => `    ${JSON.stringify(p)}`).join(",\n")}\n  ]\n}\n`);
  console.log(`papers: ${papers.length} in the list, from ${found.size} seen over ${days} days`);
}

if (import.meta.filename === process.argv[1]) await main().catch((e) => console.warn(`papers: kept the list as it was (${e.message})`));
