import { Drawn } from "@/components/mdx/kit/Drawing";
import { Term } from "@/components/mdx/kit/Term";
import { drawingsOf } from "@/lib/drawings/files";
import type { ComponentProps } from "react";

/** The blocks that have to know which lesson they're in: <Drawing name="hero" lit="pieces" /> is this lesson's own hero, and a
 *  <Term> has the number it has in this lesson's list of words. */
export function lessonBlocks(slug: string, words: readonly string[] = []) {
  const all = drawingsOf(slug);
  return {
    Term: (p: ComponentProps<typeof Term>) => <Term {...p} n={words.indexOf(p.id) + 1 || undefined} />,
    Drawing: ({ name, lit }: { name: string; lit?: string }) => {
      if (!all?.[name]) throw new Error(`<Drawing name="${name}">: content/drawings/${slug}.json has no drawing called that`);
      return <Drawn spec={all[name]} name={`${slug}/${name}`} lit={lit} />;
    },
  };
}
