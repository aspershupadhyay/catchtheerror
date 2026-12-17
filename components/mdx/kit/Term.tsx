import type { ReactNode } from "react";
import { TermPop } from "@/components/mdx/kit/Interactive";
import { TERMS } from "@/lib/glossary";

// <Term id="logit">logits</Term>: a word from the glossary, explained in place. An id that isn't in the glossary stops
// the build, so a lesson can never point at a definition that doesn't exist.
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const t = TERMS.find((x) => x.id === id);
  if (!t) throw new Error(`<Term id="${id}">: no such glossary term (lib/glossary.ts)`);
  return (
    <TermPop term={t.term} def={t.def} href={`/glossary#${t.id}`}>
      {children ?? t.term}
    </TermPop>
  );
}
