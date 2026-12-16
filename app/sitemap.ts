import type { MetadataRoute } from "next";
import { COURSES, LESSONS } from "@/lib/courses";
import { LABS } from "@/lib/labs";
import { absolute } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = LESSONS.map((l) => l.updated ?? l.published).sort().at(-1);
  return [
    { url: absolute("/"), lastModified: newest, changeFrequency: "weekly", priority: 1 },
    { url: absolute("/learn"), lastModified: newest, changeFrequency: "weekly", priority: 0.9 },
    ...COURSES.map((c) => ({ url: absolute(c.href), changeFrequency: "weekly" as const, priority: c.status === "live" ? 0.9 : 0.4 })),
    ...LESSONS.map((l) => ({ url: absolute(l.href), lastModified: l.updated ?? l.published, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: absolute("/labs"), changeFrequency: "monthly", priority: 0.7 },
    ...LABS.map((l) => ({ url: absolute(`/labs/${l.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: absolute("/glossary"), changeFrequency: "monthly", priority: 0.7 },
    { url: absolute("/about"), changeFrequency: "yearly", priority: 0.5 },
    { url: absolute("/brand"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absolute("/terms"), changeFrequency: "yearly", priority: 0.2 },
    { url: absolute("/data-deletion"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
