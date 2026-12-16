import { COURSES } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";
import { absolute, SITE } from "@/lib/site";

export const dynamic = "force-static";

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and agents.
export function GET() {
  const body = `# ${SITE.name}

> ${SITE.description}

Lessons are short (under ten minutes), each answers one question, and each lists its sources. Everything is free and
needs no account.

${COURSES.filter((c) => c.status === "live")
  .map((c) => `## Course: ${c.title}\n\n${c.tagline}\n\n${c.lessons.map((l) => `- [${l.title}](${absolute(l.href)}): ${l.description}`).join("\n")}`)
  .join("\n\n")}

## Labs

${LABS.map((l) => `- [${l.title}](${absolute(`/labs/${l.slug}`)}): ${l.description}`).join("\n")}

## Glossary

${TERMS.map((t) => `- [${t.term}](${absolute(`/glossary#${t.id}`)}): ${t.def}`).join("\n")}

## About

- [About and how we teach](${absolute("/about")})
- [Corrections](${absolute("/about#corrections")})
- [RSS feed](${absolute("/feed.xml")})
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
