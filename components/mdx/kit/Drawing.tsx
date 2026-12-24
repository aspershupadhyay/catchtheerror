"use client";

import { useId, useState } from "react";
import { forPhone, ROOM, svg, type Drawing as Spec } from "@/lib/drawings";
import { sayOf } from "@/lib/drawings/spec";

type Props = { spec: Spec; name: string; lit?: string };
/** both layouts, one for a page and one for a phone: the page's styles show the one that fits */
function paint({ spec, name, lit }: Props) {
  const one = (kind: "wide" | "narrow") => {
    const { box, inner } = svg(kind === "wide" ? spec.wide : forPhone(spec), name, ROOM[kind], lit);
    return `<svg class="sketch ${kind}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  };
  return one("wide") + one("narrow");
}
const said = ({ spec, lit }: Props) => (lit ? `${spec.alt} Here one part is picked out: ${lit}.` : spec.alt);

/** One of a lesson's drawings (content/drawings/). It says everything in the drawing itself: no name over it, no caption under it.
 *  A phone gets its own layout, so its words are never small.
 *
 *  A client component, so the page carries the short list of what to draw and not every stroke a second time. The server has
 *  already drawn it when the page arrives, so the browser leaves it alone; it only draws when you come from another lesson. */
export function Drawn(props: Props) {
  const id = useId();
  const [html] = useState(() => (typeof document !== "undefined" && document.getElementById(id) ? "" : paint(props)));
  const say = sayOf(props.spec);
  return (
    <div className="drawing" data-cap={say}>
      <div id={id} role="img" aria-label={said(props)} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      {/* over the drawing, not round it: it opens large (components/reader/Lightbox.tsx) */}
      <button type="button" className="open" aria-label={`Open the picture: ${say}`} />
    </div>
  );
}

/** The same, drawn again whenever it changes: for the Studio, as you type. */
export const Sheet = (props: Props) => <div className="drawing" role="img" aria-label={said(props)} dangerouslySetInnerHTML={{ __html: paint(props) }} />;
