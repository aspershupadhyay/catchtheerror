"use client";

import { forPhone, ROOM, svg, type Drawing as Spec } from "@/lib/drawings";

/** One of a lesson's drawings (content/drawings/). It says everything in the drawing itself: no name over it, no caption under it.
 *  A phone gets its own layout, so its words are never small. A client component, so the page carries the short list of what to
 *  draw and not every stroke a second time. */
export function Sheet({ spec, name, lit }: { spec: Spec; name: string; lit?: string }) {
  const wide = svg(spec.wide, name, ROOM.wide, lit);
  const narrow = svg(forPhone(spec), name, ROOM.narrow, lit);
  return (
    <div className="drawing" role="img" aria-label={lit ? `${spec.alt} Here one part is picked out: ${lit}.` : spec.alt}>
      <svg className="sketch wide" viewBox={wide.box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: wide.inner }} />
      <svg className="sketch narrow" viewBox={narrow.box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: narrow.inner }} />
    </div>
  );
}
