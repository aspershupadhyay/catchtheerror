import type { MetadataRoute } from "next";
import { COURSES, LESSONS, type Lesson } from "@/lib/courses";
import { explained, explainedHref } from "@/lib/explained";
import { FETCHED } from "@/lib/papers";
import { absolute } from "@/lib/site";

export const dynamic = "force-static";

// Every page worth finding. A course that's still only a plan isn't one yet: its page says noindex and it joins this
// list with its first lesson. Google ignores priority and changefreq, so there's only the date something last changed,
// and only where we know it.
const newest = (lessons: readonly Lesson[]) => lessons.map((l) => l.updated ?? l.published).sort().at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), lastModified: newest(LESSONS) },
    { url: absolute("/learn"), lastModified: newest(LESSONS) },
    ...COURSES.map((c) => ({ url: absolute(c.href), lastModified: newest(c.lessons) })),
    ...LESSONS.map((l) => ({ url: absolute(l.href), lastModified: l.updated ?? l.published })),
    { url: absolute("/papers"), lastModified: FETCHED },
    { url: absolute("/papers/daily"), lastModified: explained()[0]?.date },
    ...explained().map((p) => ({ url: absolute(explainedHref(p)), lastModified: p.date })),
    ...["/glossary", "/about", "/brand", "/privacy", "/terms", "/data-deletion"].map((path) => ({ url: absolute(path) })),
  ];
}
