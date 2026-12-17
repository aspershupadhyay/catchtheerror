import { ART_KEYS, COVER_KEYS, artSvg, coverSvg } from "@/lib/covers";

export const dynamic = "force-static";
export const dynamicParams = false;

// The book covers, as SVG files generated at build time from lib/covers.ts, plus every drawing in every colour for
// the studio's cover picker.
export function generateStaticParams() {
  return [...COVER_KEYS, ...ART_KEYS].map((k) => ({ file: `${k}.svg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const key = file.replace(/\.svg$/, "");
  const svg = key.startsWith("art-") ? artSvg(key) : coverSvg(key);
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
