import type { Sketch as Name } from "@/lib/content-schema";
import { slim } from "@/lib/draw";
import { sketch } from "@/lib/sketches";

/** the marks of a drawing in lib/sketches.ts as SVG. It goes in as text, so a page of fifteen drawings is fifteen things for React, not a thousand */
export const marks = (name: Name) =>
  sketch(name)
    .map((m, i) =>
      "d" in m
        ? `<path d="${slim(m.d)}" data-pen="${m.pen}"${m.w ? ` stroke-width="${m.w}"` : ""} pathLength="1" style="--i:${i}"/>`
        : `<text x="${m.at[0]}" y="${m.at[1]}" data-pen="${m.pen}" font-size="${m.size}"${m.anchor ? ` text-anchor="${m.anchor}"` : ""} style="--i:${i}">${m.text}</text>`,
    )
    .join("");
