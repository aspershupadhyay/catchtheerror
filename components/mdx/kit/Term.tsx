import type { ReactNode } from "react";
import { TERMS } from "@/lib/glossary";

// A word explained in the margin. The chapter reader numbers each one and shows its definition beside the lesson (or
// under the word, on narrow screens) on hover, focus or tap.

// <Term id="logit">logits</Term>: a word from the glossary. An id that isn't in the glossary stops the build, so a
// lesson can never point at a definition that doesn't exist.
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const t = TERMS.find((x) => x.id === id);
  if (!t) throw new Error(`<Term id="${id}">: no such glossary term (lib/glossary.ts)`);
  return (
    <dfn tabIndex={0} data-t={t.term} data-d={t.def}>
      {children ?? t.term}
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
