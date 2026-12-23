import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { WORDMARK } from "@/lib/brand-paths";
import type { Sketch } from "@/lib/content-schema";
import type { Mark, Pen } from "@/lib/pad";
import { SHEET, sketch } from "@/lib/sketches";

// Social cards, drawn at build time. Satori (inside next/og) needs .woff/.ttf, so these are static cuts of the brand
// fonts in assets/og/, used only here.
export const OG_SIZE = { width: 1200, height: 630 };
export const C = { ink: "#1a1a19", soft: "#69675f", page: "#fefefd", red: "#d9281c" };
const PENS: Record<Pen, string> = { ink: C.ink, soft: "#9d998e", blue: "#2f7fe0", red: C.red, green: "#2b9348", orange: "#dd7413", violet: "#7a55d6" };

async function fonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  return [
    { name: "Serif", data: await f("serif-500.woff"), weight: 500 as const, style: "normal" as const },
    { name: "Title", data: await f("departure.woff"), weight: 400 as const, style: "normal" as const },
    { name: "Hand", data: await f("excalifont.woff"), weight: 400 as const, style: "normal" as const },
  ];
}

/** a title in Departure, at one of its own sizes (styles/globals.css says why): 77, or 66 once it runs to three lines */
export const ogTitle = (title: string, long: number) => {
  const fontSize = title.length > long ? 66 : 77;
  return { display: "flex", fontFamily: "Title", fontSize, lineHeight: 13 / 11 } as const;
};

/** the name with its red r; `height` is the height of the whole drawing, caret and all */
export function OgWordmark({ height, color = C.ink, mistake = C.red }: { height: number; color?: string; mistake?: string }) {
  const { x, y, w, h } = WORDMARK;
  return (
    <svg width={(height * w) / h} height={height} viewBox={`${x} ${y} ${w} ${h}`}>
      <path d={WORDMARK.text} fill={color} />
      <path d={WORDMARK.r} fill={mistake} />
      <path d={WORDMARK.caret} fill="none" stroke={mistake} strokeWidth={WORDMARK.stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** one of the site's drawings (lib/sketches.ts), `width` across */
export const OgSketch = ({ name, width }: { name: Sketch; width: number }) => <OgMarks marks={sketch(name)} box={[0, 0, SHEET.w, SHEET.h]} width={width} />;

/** marks from a pen on the part of the sheet that `box` says; the words are laid over them, because Satori draws no text in an SVG */
export function OgMarks({ marks, box: [x, y, w, h], width }: { marks: readonly Mark[]; box: readonly [number, number, number, number]; width: number }) {
  const k = width / w;
  return (
    <div style={{ display: "flex", position: "relative", width, height: h * k }}>
      <svg width={width} height={h * k} viewBox={`${x} ${y} ${w} ${h}`}>
        {marks.map((m, i) => ("d" in m ? <path key={i} d={m.d} fill={m.pen === "paper" ? C.page : "none"} stroke={m.pen === "paper" ? "none" : PENS[m.pen]} strokeWidth={m.w} strokeLinecap="round" strokeLinejoin="round" /> : null))}
      </svg>
      {marks.map((m, i) => {
        if ("d" in m) return null;
        const wide = 260 * k;
        const left = (m.at[0] - x) * k - (m.anchor === "start" ? 0 : m.anchor === "end" ? wide : wide / 2);
        return (
          <div key={i} style={{ display: "flex", position: "absolute", left, top: (m.at[1] - y - m.size) * k, width: wide, justifyContent: m.anchor === "start" ? "flex-start" : m.anchor === "end" ? "flex-end" : "center", fontFamily: "Hand", fontSize: m.size * k, lineHeight: 1.2, color: PENS[m.pen] }}>
            {m.text}
          </div>
        );
      })}
    </div>
  );
}

export async function og(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}
