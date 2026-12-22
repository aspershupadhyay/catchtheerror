import { COURSES, LESSONS } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import type { SearchEntry } from "@/lib/search-core";

// The search index: every page worth finding, flattened to plain text at build time and served as /search.json.
// It's built from the same data as the pages, so it can't go stale, and it holds no lesson bodies, so it stays small
// as the library grows (about 150 bytes an entry).

const PAGES: SearchEntry[] = [
  { kind: "page", title: "Every course", hint: "Pick a hole and climb in", href: "/learn" },
  { kind: "page", title: "Words", hint: "What they mean, in plain language", href: "/glossary", keys: "glossary" },
  { kind: "page", title: "About", hint: "What you can hold us to", href: "/about", keys: "rules corrections method" },
  { kind: "page", title: "Privacy", hint: "No cookies, no trackers", href: "/privacy" },
];

export function buildSearchIndex(): SearchEntry[] {
  return [
    ...LESSONS.map((l) => ({
      kind: "lesson" as const,
      title: l.title,
      hint: l.question,
      href: l.href,
      keys: `${l.short} ${l.course.title} ${l.description}`,
    })),
    ...COURSES.map((c) => ({ kind: "course" as const, title: c.title, hint: c.tagline, href: c.href, keys: c.modules.map((m) => m.title).join(" ") })),
    ...TERMS.map((t) => ({ kind: "term" as const, title: t.term, hint: t.def, href: `/glossary#${t.id}`, keys: t.also })),
    ...COURSES.flatMap((c) =>
      c.modules.flatMap((m) =>
        m.entries.flatMap((e) =>
          e.kind === "soon" ? [{ kind: "planned" as const, title: e.planned.title, hint: `Being written · ${c.title}`, href: c.href, keys: e.planned.question }] : [],
        ),
      ),
    ),
    ...PAGES,
  ];
}
