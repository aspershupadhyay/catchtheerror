import { ART_KEYS, artSvg } from "@/lib/covers";

export const dynamic = "force-static";
export const dynamicParams = false;

// The studio's notebook covers: every drawing in every colour, as SVG files generated at build time from lib/covers.ts.
export function generateStaticParams() {
  return ART_KEYS.map((k) => ({ file: `${k}.svg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const svg = artSvg(file.replace(/\.svg$/, ""));
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
