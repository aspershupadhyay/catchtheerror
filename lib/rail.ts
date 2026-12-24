import { lessonBySlug } from "@/lib/courses";
import type { Plan } from "@/lib/plan";

// The course as the list beside a lesson shows it: every part, and every lesson in it. It's on every lesson's page, so it says
// only what the list needs: `name` is there when the card's name isn't the short one, and there's no `href`: it's the course and
// the slug, and a lesson without a slug isn't written yet.

export type RailLesson = { short: string; slug?: string; name?: string; minutes?: number };
export type Rail = { href: string; parts: { n: number; title: string; lessons: RailLesson[] }[] };

export const railOf = (plan: Plan): Rail => ({
  href: plan.href,
  // a part that only points at other courses' lessons has nothing to list here
  parts: plan.parts.filter((p) => p.lessons.length).map((p) => ({
    n: p.n,
    title: p.title,
    lessons: p.lessons.map(({ slug, title, minutes }) => {
      const short = (slug && lessonBySlug(slug)?.short) || title;
      return slug ? { short, slug, minutes, ...(title === short ? {} : { name: title }) } : { short };
    }),
  })),
});
