import { LESSONS } from "@/lib/lessons";
import { absolute, SITE } from "@/lib/site";
import { thumb, VIDEOS } from "@/lib/videos";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One feed for everything we publish: videos (with their catch) and lessons. RSS 2.0, readable by every reader.
export function GET() {
  const items = [
    ...VIDEOS.map((v) => ({
      title: v.claim,
      link: absolute(`/watch/${v.slug}`),
      date: v.published,
      category: "Video",
      body: [v.hook, v.catch && `The catch: ${v.catch}`].filter(Boolean).join("\n\n"),
      image: absolute(thumb(v)),
    })),
    ...LESSONS.map((l) => ({ title: l.title, link: absolute(`/learn/${l.slug}`), date: l.published, category: "Lesson", body: l.description, image: "" })),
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
<category>${it.category}</category>
<description>${esc(it.body)}</description>${it.image ? `\n<enclosure url="${it.image}" type="image/webp" length="0"/>` : ""}
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
