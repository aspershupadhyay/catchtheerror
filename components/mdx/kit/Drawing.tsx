"use client";

import { drawing } from "@/lib/drawings";

/** One of the lesson's pictures (lib/drawings/). It says everything in the drawing itself: no name over it, no caption under it. A
 *  phone gets its own layout, so its words are never small. A client component only so the drawing isn't sent twice. */
export function Drawing({ name }: { name: string }) {
  const d = drawing(name);
  return (
    <div className="drawing" role="img" aria-label={d.alt}>
      {(["wide", "narrow"] as const).map((k) => (
        <svg key={k} className={`sketch ${k}`} viewBox={d[k].box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: d[k].inner }} />
      ))}
    </div>
  );
}
