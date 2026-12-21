import { toneVars } from "@/lib/color";
import { COURSES, LESSONS, lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { START_LESSON } from "@/lib/site";
import type { LibraryNav, NavLesson } from "@/lib/nav-types";

export type { LibraryNav } from "@/lib/nav-types";

// What the menu bar and footer need to know about the library, worked out at build time from the same data as the
// pages, so no count or title is ever typed twice. Plain values only: it's handed to client components as props.

export function libraryNav(): LibraryNav {
  const lesson = (l: (typeof LESSONS)[number]): NavLesson => ({
    slug: l.slug,
    href: l.href,
    code: l.code,
    title: l.title,
    short: l.short,
    minutes: l.minutes,
    course: l.course.slug,
    courseShort: l.course.short,
  });
  const start = lessonBySlug(START_LESSON) ?? LESSONS[0];
  return {
    courses: COURSES.map((c) => ({
      slug: c.slug,
      title: c.title,
      href: c.href,
      style: toneVars(c.tone),
      written: c.lessons.length,
      total: c.total,
    })),
    lessons: LESSONS.map(lesson),
    counts: {
      courses: COURSES.length,
      lessons: COURSES.reduce((n, c) => n + c.total, 0),
      written: LESSONS.length,
      terms: TERMS.length,
    },
    start: start ? lesson(start) : null,
  };
}

