"use client";

import { useState } from "react";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import type { Term } from "@/lib/glossary";
import { fill } from "@/lib/words";

// Every word we use that isn't everyday English. Typing hides what doesn't match, in the word, its long form or its meaning.

export type WordRow = Term & { to?: { href: string; title: string } };

export default function WordList({ words }: { words: WordRow[] }) {
  const [q, setQ] = useState("");
  const t = copy.words;
  const want = q.trim().toLowerCase();
  const shown = new Set(words.filter((w) => !want || `${w.term} ${w.also ?? ""} ${w.def}`.toLowerCase().includes(want)).map((w) => w.id));
  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <input className="field" type="search" aria-label={t.find} placeholder={t.find} autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <ul className="terms">
        {words.map((w) => (
          <li key={w.id} id={w.id} hidden={!shown.has(w.id)}>
            <h2>
              {w.term}
              {w.also ? <small>{w.also}</small> : null}
            </h2>
            <div>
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
      <p role="status">{shown.size ? "" : t.none}</p>
    </>
  );
}
