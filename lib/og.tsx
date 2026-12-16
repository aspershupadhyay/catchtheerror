import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { MARK, WORDMARK } from "@/lib/brand-paths";

// Social cards, drawn at build time. Satori (inside next/og) needs .woff/.ttf, so these are static cuts of the brand
// fonts in assets/og/, used only here.
export const OG_SIZE = { width: 1200, height: 630 };
// the course colours, for social cards
export const TONE = { sky: "#c3d3e6", butter: "#f1de9e", rose: "#ecc8bf", sage: "#c9d1bc", lilac: "#d8cde7", clay: "#e7b896" } as const;
export const C = { ink: "#1c1b19", ink2: "#252421", paper: "#f4f3ef", red: "#e5372a", redBright: "#ff5a47", blue: "#2a4bdb", yellow: "#ffd94f", muted: "#a3a09a" };

async function fonts() {
  const f = (n: string) => readFile(join(process.cwd(), "assets/og", n));
  const [sans700, sans500, italic, mono] = await Promise.all([f("sans-700.woff"), f("sans-500.woff"), f("sans-italic.woff"), f("mono-500.woff")]);
  return [
    { name: "Sans", data: sans700, weight: 800 as const, style: "normal" as const },
    { name: "Sans", data: sans500, weight: 500 as const, style: "normal" as const },
    // the old serif slot now holds Geist's italic, so cards that set an italic line keep working
    { name: "Serif", data: italic, weight: 400 as const, style: "italic" as const },
    { name: "Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

export function OgMark({ height, ink = C.paper }: { height: number; ink?: string }) {
  const { red } = MARK;
  return (
    <svg width={height} height={height} viewBox={`0 0 ${MARK.size} ${MARK.size}`}>
      {MARK.tiles.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={MARK.t} height={MARK.t} rx={MARK.r} fill={ink} />
      ))}
      <rect x={red.x} y={red.y} width={red.t} height={red.t} rx={red.r} fill={C.red} transform={`rotate(${red.rot} ${red.cx} ${red.cy})`} />
    </svg>
  );
}

export function OgWordmark({ height, color = C.paper }: { height: number; color?: string }) {
  const { tile } = WORDMARK;
  return (
    <svg width={(height * WORDMARK.w) / WORDMARK.h} height={height} viewBox={`0 ${WORDMARK.top} ${WORDMARK.w} ${WORDMARK.h}`}>
      <path d={WORDMARK.text} fill={color} />
      <rect x={tile.x} y={tile.y} width={tile.t} height={tile.t} rx={tile.r} fill={C.red} transform={`rotate(${tile.rot} ${tile.cx} ${tile.cy})`} />
    </svg>
  );
}

export async function og(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}
