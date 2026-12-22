import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { WORDMARK } from "@/lib/brand-paths";

// Social cards, drawn at build time. Satori (inside next/og) needs .woff/.ttf, so these are static cuts of the brand
// fonts in assets/og/, used only here.
export const OG_SIZE = { width: 1200, height: 630 };
export const C = { ink: "#1c1b19", sand: "#fbe6b8", red: "#d9281c", yellow: "#ffd45e" };

async function fonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  return [{ name: "Serif", data: await f("serif-500.woff"), weight: 500 as const, style: "normal" as const }];
}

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

export async function og(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}
