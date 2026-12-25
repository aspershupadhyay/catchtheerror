import feed from "@/content/papers/feed.json";
import shelf from "@/content/papers/shelf.json";
import type { Drawing } from "@/lib/drawings";

// The papers on /papers: a shelf of the ones everybody starts with, each with its own drawing (content/papers/shelf.json), and what's
// new (content/papers/feed.json, which scripts/papers.mjs refreshes once a day). We hold what a paper is called, who wrote it and the
// start of its summary, and never the paper: a reader's browser gets that from arXiv.

export type Topic = "Language" | "Vision" | "Robots" | "Learning" | "AI" | "Other";
export type Classic = { id: string; title: string; by: string; year: number; org: string; topic: string; abstract: string; drawing: Drawing };
export type Fresh = { id: string; title: string; by: string; date: string; topic: string; org?: string; votes: number; abstract: string };

export const SHELF = shelf as unknown as readonly Classic[];
export const FEED = feed.papers as readonly Fresh[];
export const FETCHED: string = feed.fetched;

/** the topics there are papers in, in the order they're offered */
export const TOPICS = (["Language", "AI", "Vision", "Robots", "Learning"] as const).filter((t) => FEED.some((p) => p.topic === t));

/** what /papers/read needs to know about a paper before arXiv answers */
export const known = () => Object.fromEntries([...SHELF, ...FEED].map((p) => [p.id, { title: p.title, by: p.by }]));

/** an arXiv id out of whatever somebody pasted: 2311.12424, arXiv:2311.12424v3, a link to its page or its PDF, or an old one like cs/0112017 */
export function arxivId(text: string) {
  const m = /(?:^|arxiv(?:\.org\/(?:abs|pdf|html)\/|:\s*))((?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})(?:v\d{1,2})?)(?=$|[\s?#]|\.pdf)/i.exec(text.trim());
  return m?.[1] ?? null;
}

export const readHref = (id: string) => `/papers/read?id=${id}`;
