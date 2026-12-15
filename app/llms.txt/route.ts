import { LESSONS } from "@/lib/lessons";
import { absolute, SITE } from "@/lib/site";
import { VIDEOS } from "@/lib/videos";

export const dynamic = "force-static";

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and agents.
export function GET() {
  const body = `# ${SITE.name}

> ${SITE.description}

Every video follows one shape: the claim at its best, the catch, and the sources. Each video page on this site lists
the full receipts. Lessons teach the ideas behind the catches, each built around one common mistake.

## Lessons

${LESSONS.map((l) => `- [${l.title}](${absolute(`/learn/${l.slug}`)}): ${l.description}`).join("\n")}

## Videos

${VIDEOS.map((v) => `- [${v.claim}](${absolute(`/watch/${v.slug}`)}): ${v.catch ? `The catch: ${v.catch.replace(/\s+/g, " ")}` : v.hook}`).join("\n")}

## About

- [About and house rules](${absolute("/about")})
- [Corrections policy](${absolute("/about#corrections")})
- [RSS feed](${absolute("/feed.xml")})
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
