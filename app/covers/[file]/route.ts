import { COVER_KEYS, coverSvg } from "@/lib/covers";

export const dynamic = "force-static";
export const dynamicParams = false;

// The book covers, as SVG files generated at build time from lib/covers.ts.
export function generateStaticParams() {
  return COVER_KEYS.map((k) => ({ file: `${k}.svg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const svg = coverSvg(file.replace(/\.svg$/, ""));
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
