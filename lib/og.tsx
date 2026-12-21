import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { WORDMARK } from "@/lib/brand-paths";

// Social cards, drawn at build time. Satori (inside next/og) needs .woff/.ttf, so these are static cuts of the brand
// fonts in assets/og/, used only here.
export const OG_SIZE = { width: 1200, height: 630 };
// the course colours, for social cards
export const TONE = { sky: "#c3d3e6", butter: "#f1de9e", rose: "#ecc8bf", sage: "#c9d1bc", lilac: "#d8cde7", clay: "#e7b896" } as const;
export const C = { ink: "#1c1b19", ink2: "#252421", paper: "#f4f3ef", red: "#e5372a", redBright: "#ff5a47", blue: "#2a4bdb", yellow: "#ffd94f", muted: "#a3a09a" };

async function fonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  const [serif, mono] = await Promise.all([f("serif-500.woff"), f("mono-500.woff")]);
  return [
    { name: "Serif", data: serif, weight: 500 as const, style: "normal" as const },
    { name: "Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

/** the name with its red r; `height` is the height of the whole drawing, caret and all */
export function OgWordmark({ height, color = C.paper }: { height: number; color?: string }) {
  const { x, y, w, h } = WORDMARK;
  return (
    <svg width={(height * w) / h} height={height} viewBox={`${x} ${y} ${w} ${h}`}>
      <path d={WORDMARK.text} fill={color} />
      <path d={WORDMARK.r} fill={C.red} />
      <path d={WORDMARK.caret} fill="none" stroke={C.red} strokeWidth={WORDMARK.stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export async function og(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}
