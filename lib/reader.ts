import type { CurriculumCourse, CurriculumModule } from "@/components/learn/Curriculum";
import type { ReaderData } from "@/components/reader/types";
import type { Lesson } from "@/lib/courses";
import { written } from "@/lib/courses";

// What the chapter reader shows around one lesson, all from the library (content/): the path at the top and the
// lessons either side, and the course rail beside it (the course's parts and written lessons).
export const figureFor = (slug: string, cover: unknown) =>
  cover ? { light: `/covers/fig-${slug}-light.svg`, dark: `/covers/fig-${slug}-dark.svg` } : null;

export function readerData(l: Lesson): ReaderData {
  const c = l.course;
  const prev = c.lessons[l.index - 1];
  const next = c.lessons[l.index + 1];
  return {
    current: l.slug,
    course: { title: c.title, href: c.href },
    group: l.module.title,
    title: l.title,
    prev: prev ? { href: prev.href, title: prev.title } : null,
    next: next ? { href: next.href, title: next.title } : null,
  };
}

/** The course rail: only parts with a written lesson, and only written lessons, as everywhere else on the site. */
export function railFor(l: Lesson): { course: CurriculumCourse; modules: CurriculumModule[] } {
  const c = l.course;
  return {
    course: { title: c.title, href: c.href, written: c.lessons.length, total: c.total, minutes: c.minutes },
    modules: c.modules
      .map((m) => ({
        n: m.n,
        title: m.title,
        entries: written(m).map((x) => ({
          kind: "lesson" as const,
          slug: x.slug,
          short: x.short,
          code: x.code,
          minutes: x.minutes,
          href: x.href,
          figure: figureFor(x.slug, x.cover),
        })),
      }))
      .filter((m) => m.entries.length),
  };
}
