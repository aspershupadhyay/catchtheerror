import { COURSES, courseBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { OPEN, PLANNED } from "@/lib/plan";
import { absolute, SITE } from "@/lib/site";

export const dynamic = "force-static";

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and agents. Each lesson links to its Markdown
// copy; scripts/text.mjs writes those, and /llms-full.txt, after the build.
export function GET() {
  const minutes = COURSES.flatMap((c) => c.lessons.map((l) => l.minutes));
  const body = `# ${SITE.name}

> ${SITE.description}

Each lesson answers one question in ${Math.min(...minutes)} to ${Math.max(...minutes)} minutes and lists its sources. Everything is free and needs no account. Every lesson and course is also there as Markdown: add .md to its address. All of them in one file: ${absolute("/llms-full.txt")}

${OPEN.map((p) => `## Course: ${p.title}\n\n${p.description}\n\n${courseBySlug(p.slug)!.lessons.map((l) => `- [${l.title}](${absolute(`${l.href}.md`)}): ${l.question} ${l.answer}`).join("\n")}`).join("\n\n")}

## Words

${TERMS.map((t) => `- [${t.term}](${absolute(`/glossary#${t.id}`)}): ${t.def}`).join("\n")}

## About

- [Every course](${absolute("/learn")}): what's ready and what's planned
- [How we teach](${absolute("/about")})
- [Corrections](${absolute("/about#corrections")})
- [RSS feed](${absolute("/feed.xml")})
${
  PLANNED.length
    ? `
## Optional

These courses are planned. Nothing in them is written yet.

${PLANNED.map((p) => `- [${p.title}](${absolute(p.href)}): ${p.tagline}`).join("\n")}
`
    : ""
}`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
