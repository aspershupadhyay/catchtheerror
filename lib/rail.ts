import { lessonBySlug } from "@/lib/courses";
import type { Plan } from "@/lib/plan";

// The course as the list beside a lesson shows it: its parts, and the lessons in each.

export type RailLesson = { slug: string; short: string; title: string; href?: string; minutes?: number };
export type Rail = {
  course: { slug: string; title: string; href: string };
  parts: { n: number; title: string; href: string; lessons?: RailLesson[] }[];
};

/** with every lesson, or only those of the part a lesson is in (`only`) */
export function railOf(plan: Plan, only?: string): Rail {
  return {
    course: { slug: plan.slug, title: plan.title, href: plan.href },
    parts: plan.parts.map((p) => ({
      n: p.n,
      title: p.title,
      href: `${plan.href}#${p.id}`,
      ...(only && p.id !== only
        ? {}
        : { lessons: p.lessons.map((x) => ({ slug: x.slug ?? x.title, short: (x.slug && lessonBySlug(x.slug)?.short) || x.title, title: x.title, href: x.href, minutes: x.minutes })) }),
    })),
  };
}
