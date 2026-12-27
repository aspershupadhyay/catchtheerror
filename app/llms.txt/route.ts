import { COURSES, courseBySlug } from "@/lib/courses";
import { explained, originalHref, textHref } from "@/lib/explained";
import { TERMS } from "@/lib/glossary";
import { GOALS, OPEN, PLANNED, type Plan } from "@/lib/plan";
import { absolute, SITE } from "@/lib/site";

export const dynamic = "force-static";

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and agents. Each lesson links to its Markdown
// copy; scripts/text.mjs writes those, and /llms-full.txt, after the build.
const link = (c: { title: string; href: string }) => `[${c.title}](${absolute(`${c.href}.md`)})`;
/** what to take before a course, right back to the beginning, so an assistant can send a beginner to the right place */
const first = (p: Plan) => (p.path.length ? `Take first: ${p.path.map((c) => c.title).join(", then ")}. ` : "Start here with no other course. ") + `You need: ${p.start}`;

export function GET() {
  const minutes = COURSES.flatMap((c) => c.lessons.map((l) => l.minutes));
  const body = `# ${SITE.name}

> ${SITE.description}

Each lesson answers one question in ${Math.min(...minutes)} to ${Math.max(...minutes)} minutes. Everything is free and needs no account. Every lesson and course is also there as Markdown: add .md to its address. All of them in one file: ${absolute("/llms-full.txt")}

## Where to start

${GOALS.map((g) => `- ${g.title}: ${g.courses.map((c) => (c.open ? link(c) : `${c.title} (planned)`)).join(", then ")}. ${g.text}`).join("\n")}

${OPEN.map((p) => `## Course: ${p.title}\n\n${p.description}\n\n${first(p)}\n\n${courseBySlug(p.slug)!.lessons.map((l) => `- [${l.title}](${absolute(`${l.href}.md`)}): ${l.question} ${l.answer}`).join("\n")}`).join("\n\n")}

## Research papers, explained

One AI research paper a day in plain words, with every number traced to a page of the paper. The list with its calendar: ${absolute("/papers/daily")}

${explained().map((p) => `- [${p.title}](${absolute(textHref(p))}): ${p.description} The paper: ${p.paper.title}, ${p.paper.by}${p.paper.venue ? `, ${p.paper.venue}` : ""} (${originalHref(p)})`).join("\n")}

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
