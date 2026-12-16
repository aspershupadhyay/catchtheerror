import { COURSES, LESSONS } from "@/lib/courses";

// Every page on the site: for the sitemap and the 404's "did you mean".
export const STATIC_ROUTES = ["/", "/learn", "/glossary", "/about", "/brand", "/privacy", "/terms", "/data-deletion"] as const;

export const ROUTES: string[] = [
  ...STATIC_ROUTES,
  ...COURSES.map((c) => c.href),
  ...LESSONS.map((l) => l.href),
];
