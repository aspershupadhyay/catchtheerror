import { LESSONS } from "@/lib/courses";
import { explained, explainedHref } from "@/lib/explained";
import { absolute, SITE } from "@/lib/site";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One feed for everything we publish: the lessons, and the paper explained each day. RSS 2.0, readable by every reader.
export function GET() {
  const items = [
    ...explained().map((p) => ({ title: `${p.title}, explained`, link: absolute(explainedHref(p)), date: p.date, category: "Papers", body: p.description })),
    ...LESSONS.map((l) => ({ title: l.title, link: absolute(l.href), date: l.published, category: l.course.title, body: l.description })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE.url}</link>
<description>${esc(SITE.description)}</description>
<language>en</language>
<atom:link href="${absolute("/feed.xml")}" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date(items[0]?.date ?? Date.now()).toUTCString()}</lastBuildDate>
${items
  .map(
    (it) => `<item>
<title>${esc(it.title)}</title>
<link>${it.link}</link>
<guid isPermaLink="true">${it.link}</guid>
<pubDate>${new Date(it.date).toUTCString()}</pubDate>
<category>${esc(it.category)}</category>
<description>${esc(it.body)}</description>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
