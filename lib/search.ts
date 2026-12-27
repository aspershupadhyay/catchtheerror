import copy from "@/content/words.json";
import { LESSONS } from "@/lib/courses";
import { explained, explainedHref } from "@/lib/explained";
import { fill } from "@/lib/words";
import { TERMS } from "@/lib/glossary";
import { PLANS } from "@/lib/plan";
import type { SearchEntry } from "@/lib/search-core";

// The search index: every page worth finding, flattened to plain text at build time and served as /search.json.
// It's built from the same data as the pages, so it can't go stale, and it holds no lesson bodies, so it stays small
// as the library grows: a test holds it to about 200 bytes an entry, and a browser downloads a quarter of that.

const PAGES: SearchEntry[] = [
  { kind: "page", title: copy.library.title, hint: copy.library.meta, href: "/learn" },
  { kind: "page", title: copy.papers.title, hint: copy.papers.lead, href: "/papers", keys: "research arxiv" },
  { kind: "page", title: copy.papers.tabs[1], hint: copy.papers.daily.lead, href: "/papers/daily", keys: "papers explained calendar" },
  { kind: "page", title: "Glossary", hint: copy.words.lead, href: "/glossary", keys: "words definitions" },
  { kind: "page", title: "About", hint: "How we teach, and how to report a mistake", href: "/about", keys: "rules corrections method" },
  { kind: "page", title: "Privacy", hint: "No cookies, no ads, and how visits are counted", href: "/privacy" },
];

/** a definition's first sentence: enough to know it's the right word, and the index stays small */
const gist = (def: string) => {
  const first = /^.{30,}?[.!?](?=\s|$)/.exec(def)?.[0] ?? def;
  return first.length > 110 ? `${first.slice(0, 108).replace(/[\s,;:]+\S*$/, "")} …` : first;
};

export function buildSearchIndex(): SearchEntry[] {
  return [
    ...LESSONS.map((l) => ({
      kind: "lesson" as const,
      title: l.title,
      hint: l.line,
      href: l.href,
      keys: `${l.seo} ${l.question} ${l.course.title}`,
    })),
    ...PLANS.map((p) => ({ kind: "course" as const, title: p.title, hint: p.tagline, href: p.href, keys: `${p.field.title} ${p.parts.map((l) => l.title).join(" ")}` })),
    ...explained().map((p) => ({ kind: "paper" as const, title: p.title, hint: p.line, href: explainedHref(p), keys: `${p.paper.title} ${p.paper.by} ${p.paper.id}` })),
    ...TERMS.map((t) => ({ kind: "term" as const, title: t.term, hint: gist(t.def), href: `/glossary#${t.id}`, keys: t.also })),
    ...PLANS.flatMap((p) =>
      p.parts.flatMap((l) =>
        l.lessons.flatMap((x) =>
          x.href ? [] : [{ kind: "planned" as const, title: x.title, hint: fill(copy.course.search, { course: p.title }), href: `${p.href}#${l.id}`, keys: `${l.title} ${x.question}` }],
        ),
      ),
    ),
    ...PAGES,
  ];
}
