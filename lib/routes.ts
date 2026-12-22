import { LESSONS } from "@/lib/courses";
import { PLANS } from "@/lib/plan";

// Every page on the site, for the 404's "did you mean".
export const STATIC_ROUTES = ["/", "/learn", "/glossary", "/about", "/brand", "/privacy", "/terms", "/data-deletion"] as const;

export const ROUTES: string[] = [
  ...STATIC_ROUTES,
  ...PLANS.map((p) => p.href),
  ...LESSONS.map((l) => l.href),
];
