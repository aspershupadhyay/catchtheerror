import type { ReactNode } from "react";
import { TERMS } from "@/lib/glossary";

// A word explained in the margin. The chapter reader numbers each one and shows its definition beside the lesson (or
// under the word, on narrow screens) on hover, focus or tap.

// <Term id="logit">logits</Term>: a word from the glossary. An id that isn't in the glossary stops the build, so a
// lesson can never point at a definition that doesn't exist.
// `n` is its number in the lesson's own list at the end; a word that isn't in the list has none.
export function Term({ id, n, children }: { id: string; n?: number; children?: ReactNode }) {
  const t = TERMS.find((x) => x.id === id);
  if (!t) throw new Error(`<Term id="${id}">: no such glossary term (lib/glossary.ts)`);
  // the number hangs on the last word, so a line never ends between the two
  const says = children ?? t.term;
  const [start, last] = n && typeof says === "string" ? /^(.*[\s-])?(\S+?)$/s.exec(says.trim())!.slice(1) : [says];
  return (
    <dfn tabIndex={0} data-n={n} data-t={t.term} data-d={t.def}>
      {start}
      {n ? <span data-no={n}>{last}</span> : null}
    </dfn>
  );
}

// <Def d="One slot in the underlying array.">buckets</Def>: a definition that belongs to this lesson only.
export function Def({ d, children }: { d: string; children: ReactNode }) {
  if (!d?.trim()) throw new Error("<Def>: needs a definition in d");
  return (
    <dfn tabIndex={0} data-d={d}>
      {children}
    </dfn>
  );
}
