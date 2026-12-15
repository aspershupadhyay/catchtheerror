import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { MARK, WORDMARK } from "@/lib/brand-paths";

// Social cards, drawn at build time. Satori (inside next/og) needs .woff/.ttf, so these are static cuts of the brand
// fonts in assets/og/, used only here.
export const OG_SIZE = { width: 1200, height: 630 };
export const C = { ink: "#1c1b19", ink2: "#252421", paper: "#f4f3ef", red: "#e5372a", redBright: "#ff5a47", blue: "#2a4bdb", yellow: "#ffd94f", muted: "#a3a09a" };

async function fonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  const [sans800, sans500, serif, mono] = await Promise.all([f("sans-800.woff"), f("sans-500.woff"), f("serif-italic.woff"), f("mono-500.woff")]);
  return [
    { name: "Sans", data: sans800, weight: 800 as const, style: "normal" as const },
    { name: "Sans", data: sans500, weight: 500 as const, style: "normal" as const },
    { name: "Serif", data: serif, weight: 400 as const, style: "italic" as const },
    { name: "Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

export function OgMark({ height, parens = C.paper }: { height: number; parens?: string }) {
  return (
    <svg width={(height * MARK.w) / MARK.h} height={height} viewBox={`0 0 ${MARK.w} ${MARK.h}`}>
      <path d={MARK.parens} fill={parens} />
      <path d={MARK.e} fill={C.red} />
    </svg>
  );
}

export function OgWordmark({ height, color = C.paper }: { height: number; color?: string }) {
  return (
    <svg width={(height * WORDMARK.w) / WORDMARK.h} height={height} viewBox={`0 ${WORDMARK.top} ${WORDMARK.w} ${WORDMARK.h}`}>
      <path d={WORDMARK.text} fill={color} />
      <path d={WORDMARK.squiggle} fill="none" stroke={C.red} strokeWidth={WORDMARK.sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export async function og(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}
