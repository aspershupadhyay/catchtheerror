"use client";

import { useState } from "react";
import copy from "@/content/words.json";

/** The glossary's search box: hides every word that doesn't have what you type in it, its long form or its meaning. */
export default function FindWord() {
  const [none, setNone] = useState(false);
  const t = copy.words;
  const find = (q: string) => {
    const want = q.trim().toLowerCase();
    let left = 0;
    for (const li of document.querySelectorAll<HTMLElement>(".terms > li")) {
      li.hidden = !!want && !`${li.querySelector("h2")?.innerHTML.replace(/<[^>]+>/g, " ")} ${li.querySelector("p")?.textContent}`.toLowerCase().includes(want);
      if (!li.hidden) left++;
    }
    setNone(!left);
  };
  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <input className="field" type="search" aria-label={t.find} placeholder={t.find} autoComplete="off" spellCheck={false} onChange={(e) => find(e.target.value)} />
      </form>
      <p role="status">{none ? t.none : ""}</p>
    </>
  );
}
