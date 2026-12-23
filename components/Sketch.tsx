"use client";

import type { Sketch as Name } from "@/lib/content-schema";
import { slim } from "@/lib/draw";
import { SHEET, sketch } from "@/lib/sketches";

/** the marks of a drawing as SVG. It goes in as text, so a page of fifteen drawings is fifteen things for React, not a thousand */
const marks = (name: Name) =>
  sketch(name)
    .map((m, i) =>
      "d" in m
        ? `<path d="${slim(m.d)}" data-pen="${m.pen}"${m.w ? ` stroke-width="${m.w}"` : ""} pathLength="1" style="--i:${i}"/>`
        : `<text x="${m.at[0]}" y="${m.at[1]}" data-pen="${m.pen}" font-size="${m.size}"${m.anchor ? ` text-anchor="${m.anchor}"` : ""} style="--i:${i}">${m.text}</text>`,
    )
    .join("");

/** One of the drawings in lib/sketches.ts. It's in the page's HTML from the start, and inks itself in as it scrolls into view
 *  (styles/draw.css). A client component only so that the drawing isn't sent a second time in the page's data. */
export default function Sketch({ name, className = "" }: { name: Name; className?: string }) {
  return <svg className={`sketch ${className}`} viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks(name) }} />;
}
