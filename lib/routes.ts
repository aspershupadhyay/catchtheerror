import { LESSONS } from "@/lib/lessons";
import { VIDEOS } from "@/lib/videos";

// Every page on the site: for the sitemap and the 404's "did you mean".
export const STATIC_ROUTES = ["/", "/watch", "/learn", "/about", "/brand", "/privacy"] as const;

export const ROUTES: string[] = [
  ...STATIC_ROUTES,
  ...VIDEOS.map((v) => `/watch/${v.slug}`),
  ...LESSONS.map((l) => `/learn/${l.slug}`),
];
