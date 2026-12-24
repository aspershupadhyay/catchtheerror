import Once from "@/components/Once";
import type { Drawing as Spec } from "@/lib/drawings";
import { paint, said } from "@/lib/drawings/paint";
import { sayOf } from "@/lib/drawings/spec";
import { keep } from "@/lib/once";
import { Open } from "./Open";

/** One of a lesson's drawings (content/drawings/). It says everything in the drawing itself: no name over it, no caption under it.
 *  A phone gets its own layout, so its words are never small. It's in the page's HTML and nowhere else (lib/once.ts). */
export function Drawn({ spec, name, lit }: { spec: Spec; name: string; lit?: string }) {
  const say = sayOf(spec);
  return (
    <div className="drawing" data-cap={say}>
      <Once k={keep(paint(spec, name, lit))} role="img" aria-label={said(spec, lit)} />
      {/* over the drawing, not round it: it opens large (components/reader/Lightbox.tsx) */}
      <Open says={say} />
    </div>
  );
}
