import { buildSearchIndex } from "@/lib/search";

export const dynamic = "force-static";

// The search palette fetches this once, the first time it opens.
export function GET() {
  return Response.json(buildSearchIndex(), { headers: { "Cache-Control": "public, max-age=300" } });
}
