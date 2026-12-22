"use client";

import { useState } from "react";
import { WordAnimal } from "@/components/dig/Pictures";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import type { Term } from "@/lib/glossary";

// Every word we use that isn't everyday English, each with the animal its spelling makes. Typing hides what doesn't
// match, in the word, its long form or its meaning.

export type WordRow = Term & { to?: { href: string; title: string } };

export default function WordList({ words }: { words: WordRow[] }) {
  const [q, setQ] = useState("");
  const t = copy.words;
  const want = q.trim().toLowerCase();
  const hits = words.filter((w) => !want || `${w.term} ${w.also ?? ""} ${w.def}`.toLowerCase().includes(want));
  const shown = new Set(hits.map((w) => w.id));
  return (
    <>
      <form className="ask" role="search" onSubmit={(e) => e.preventDefault()}>
        <input type="search" aria-label={t.find} placeholder={t.find} autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <ul>
        {words.map((w) => (
          <li key={w.id} id={w.id} hidden={!shown.has(w.id)}>
            <WordAnimal word={w.term} />
            <div>
              <h2>{w.term}</h2>
              {w.also ? <p>{w.also}</p> : null}
              <p>{w.def}</p>
              {w.to ? (
                <p>
                  <Link href={w.to.href}>{fill(t.lesson, { title: w.to.title })}</Link>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <p role="status">{hits.length ? "" : t.none}</p>
    </>
  );
}
