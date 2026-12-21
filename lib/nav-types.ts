import type { CSSProperties } from "react";

// The shapes the menu bar and footer use, and the one helper they share. Kept apart from lib/nav.ts, which reads the
// whole library, so client components can import these without pulling the lessons in.

export type NavCourse = { slug: string; title: string; href: string; style: CSSProperties; written: number; total: number };
export type NavLesson = { slug: string; href: string; code: string; title: string; short: string; minutes: number; course: string; courseShort: string };
export type LibraryNav = {
  courses: NavCourse[];
  /** written lessons, for the lesson path in the menu bar */
  lessons: NavLesson[];
  counts: { courses: number; lessons: number; written: number; terms: number };
  start: NavLesson | null;
};

/** The number a NAV or FOOTER entry shows beside its label, if it names one. */
export function countFor(nav: LibraryNav, key?: string, unit = false) {
  const n = key === "courses" ? nav.counts.courses : key === "terms" ? nav.counts.terms : key === "lessons" ? nav.counts.lessons : undefined;
  if (n === undefined) return undefined;
  return unit ? `${n} ${key}` : String(n);
}
