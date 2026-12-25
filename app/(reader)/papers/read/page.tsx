import type { Metadata } from "next";
import Reader from "@/components/papers/Reader";
import copy from "@/content/words.json";
import { known } from "@/lib/papers";

// One page for every paper: which one is in the address (?id=). It asks arXiv for the paper from the reader's browser, so it's the one
// page whose security policy lets it (scripts/csp.mjs), and it isn't offered to search engines: the paper is arXiv's.

export const metadata: Metadata = { title: copy.papers.reader.meta, robots: { index: false, follow: true } };

export default function Read() {
  return <Reader known={known()} />;
}
