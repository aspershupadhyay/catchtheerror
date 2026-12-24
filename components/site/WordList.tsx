import Once from "@/components/Once";
import FindWord from "@/components/site/FindWord";
import copy from "@/content/words.json";
import type { Term } from "@/lib/glossary";
import { esc, keep } from "@/lib/once";
import { fill } from "@/lib/words";

// Every word we use that isn't everyday English, each with its meaning and the lesson that explains it. The list is plain HTML, in the page
// once: it's the longest page we have. Typing in the box hides what doesn't match (components/site/FindWord.tsx).

export type WordRow = Term & { to?: { href: string; title: string } };

const row = (w: WordRow) =>
  `<li id="${esc(w.id)}"><h2>${esc(w.term)}${w.also ? `<small>${esc(w.also)}</small>` : ""}</h2><div><p>${esc(w.def)}</p>${
    w.to ? `<p><a href="${esc(w.to.href)}">${esc(fill(copy.words.lesson, { title: w.to.title }))}</a></p>` : ""
  }</div></li>`;

export default function WordList({ words }: { words: WordRow[] }) {
  return (
    <>
      <FindWord />
      <Once as="ul" k={keep(words.map(row).join(""))} className="terms" />
    </>
  );
}
