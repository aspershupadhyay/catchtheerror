import type { MetadataRoute } from "next";
import { LESSONS } from "@/lib/lessons";
import { absolute } from "@/lib/site";
import { thumb, VIDEOS } from "@/lib/videos";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = VIDEOS[0]?.published ?? new Date().toISOString();
  return [
    { url: absolute("/"), lastModified: newest, changeFrequency: "weekly", priority: 1 },
    { url: absolute("/watch"), lastModified: newest, changeFrequency: "weekly", priority: 0.9 },
    { url: absolute("/learn"), changeFrequency: "monthly", priority: 0.9 },
    ...VIDEOS.map((v) => ({
      url: absolute(`/watch/${v.slug}`),
      lastModified: v.updated || v.published,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [absolute(thumb(v))],
    })),
    ...LESSONS.map((l) => ({ url: absolute(`/learn/${l.slug}`), lastModified: l.updated ?? l.published, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: absolute("/about"), changeFrequency: "yearly", priority: 0.5 },
    { url: absolute("/brand"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
