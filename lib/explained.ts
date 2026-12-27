import littlebit from "@/content/papers/daily/2026-12-27-littlebit/paper.json";
import looped from "@/content/papers/daily/2026-12-25-looped-transformers/paper.json";
import type { Drawing } from "@/lib/drawings";

// The daily paper: one folder each in content/papers/daily/, named <date>-<slug>, holding the explanation (paper.json), the same words as
// a page to read on GitHub (README.md) and as a PDF to keep (explained.pdf). scripts/explained.mjs writes the last two from the first.
// A new one is added to the list below; tests/unit/papers.test.ts fails for a folder that isn't in it.

export type Block = { p: string } | { h: string } | { sum: string } | { draw: string };
export type Explained = {
  date: string;
  slug: string;
  title: string;
  line: string;
  /** its name in search results, where nothing round it says what it is: the paper’s name, “explained”, and what people would type */
  seo: string;
  /** what somebody gets, for search results */
  description: string;
  /** the day it was last put right */
  updated?: string;
  paper: { id: string; version: number; title: string; by: string; authors: string[]; venue?: string; dated: string; code?: string };
  body: Block[];
  words: [string, string][];
  /** our lessons on the ideas in it, by slug, in the order they help */
  lessons: string[];
  refs: [title: string, about: string, href: string][];
  drawings: Record<string, Drawing>;
};

const ALL = [looped, littlebit] as unknown as Explained[];

/** newest first */
export const explained = () => [...ALL].sort((a, b) => b.date.localeCompare(a.date));
export const explainedBySlug = (slug: string) => ALL.find((p) => p.slug === slug);

export const explainedHref = (p: Explained) => `/papers/daily/${p.slug}`;
export const pdfHref = (p: Explained) => `/papers/${p.slug}.pdf`;
/** its sharing picture, drawn when the site is built */
export const pictureHref = (p: Explained) => `${explainedHref(p)}/picture.png`;
/** the same words as plain text, for AI assistants (scripts/text.mjs) */
export const textHref = (p: Explained) => `${explainedHref(p)}.md`;
export const folder = (p: Explained) => `${p.date}-${p.slug}`;
const REPO = "https://github.com/aspershupadhyay/catchtheerror";
export const folderHref = (p: Explained) => `${REPO}/tree/main/content/papers/daily/${folder(p)}`;
export const originalHref = (p: Explained) => `https://arxiv.org/abs/${p.paper.id}v${p.paper.version}`;
