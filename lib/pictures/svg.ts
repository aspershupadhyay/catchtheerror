import { slim } from "@/lib/draw";
import type { Mark } from "@/lib/pad";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** marks as SVG, coloured by the page they're put on (styles/draw.css) */
export const inner = (marks: readonly Mark[]) =>
  marks
    .map((m, i) =>
      "d" in m
        ? `<path d="${slim(m.d)}" data-pen="${m.pen}" stroke-width="${m.w}" pathLength="1" style="--i:${i}"/>`
        : `<text x="${m.at[0]}" y="${m.at[1]}" data-pen="${m.pen}" font-size="${m.size}" text-anchor="${m.anchor}" style="--i:${i}">${esc(m.text)}</text>`,
    )
    .join("");
