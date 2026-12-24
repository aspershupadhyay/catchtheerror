import { slim } from "@/lib/draw";
import type { Mark } from "@/lib/pad";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** strokes that follow each other in the same pen are one stroke that lifts off the paper: fewer elements, and a lighter page */
const joined = (marks: readonly Mark[]) =>
  marks.reduce<Mark[]>((out, m) => {
    const last = out.at(-1);
    if (last && "d" in last && "d" in m && m.pen !== "paper" && m.pen === last.pen && m.w === last.w) out[out.length - 1] = { ...last, d: last.d + m.d };
    else out.push(m);
    return out;
  }, []);
/** marks as SVG, coloured by the page they're put on (styles/draw.css) */
export const inner = (marks: readonly Mark[]) =>
  joined(marks)
    .map((m, i) =>
      "d" in m
        ? `<path d="${slim(m.d)}" data-pen="${m.pen}" stroke-width="${m.w}" pathLength="1" style="--i:${i}"/>`
        : `<text x="${m.at[0]}" y="${m.at[1]}" data-pen="${m.pen}" font-size="${m.size}" text-anchor="${m.anchor}" style="--i:${i}">${esc(m.text)}</text>`,
    )
    .join("");
