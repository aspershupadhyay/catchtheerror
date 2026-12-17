import { ART_KEYS, COVER_KEYS, FIG_KEYS, artSvg, coverSvg, figSvg } from "@/lib/covers";

export const dynamic = "force-static";
export const dynamicParams = false;

// The book covers, as SVG files generated at build time from lib/covers.ts, plus every drawing in every colour for
// the studio's cover picker, and each lesson's drawing alone for the chapter reader (light and dark).
export function generateStaticParams() {
  return [...COVER_KEYS, ...ART_KEYS, ...FIG_KEYS].map((k) => ({ file: `${k}.svg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const key = file.replace(/\.svg$/, "");
  const svg = key.startsWith("art-") ? artSvg(key) : key.startsWith("fig-") ? figSvg(key) : coverSvg(key);
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
