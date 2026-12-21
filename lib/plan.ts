import { COURSE_FILES } from "@/content/generated";
import type { CourseData, Tone } from "@/lib/content-schema";
import { courseBySlug, LESSONS } from "@/lib/courses";

// A course's whole plan, written lessons and planned ones, in order. The rest of the site shows only what's written
// (lib/courses.ts); the home page shows the full course, so it must also say which lessons can be read today: those
// have an href, the others don't.

export type PlanLesson = { title: string; question: string; href?: string; minutes?: number };
export type PlanPart = { title: string; blurb: string; lessons: PlanLesson[]; written: number; tone: Tone };
export type Plan = { title: string; href: string; tone: Tone; parts: PlanPart[]; written: number; total: number };

export function planOf(slug: string): Plan {
  const def = COURSE_FILES[slug] as CourseData | undefined;
  const course = courseBySlug(slug);
  if (!def || !course) throw new Error(`no course "${slug}", or nothing written in it yet`);
  const parts = def.modules.map((m): PlanPart => {
    let tone: Tone | undefined;
    const lessons = m.lessons.map((slot): PlanLesson => {
      if (typeof slot !== "string") return { title: slot.planned, question: slot.question };
      const l = LESSONS.find((x) => x.slug === slot);
      if (!l) throw new Error(`${slug}: no lesson "${slot}"`);
      tone ??= l.cover?.tone;
      return { title: l.title, question: l.question, href: l.href, minutes: l.minutes };
    });
    return { title: m.title, blurb: m.blurb, lessons, written: lessons.filter((l) => l.href).length, tone: tone ?? def.tone };
  });
  return {
    title: def.title,
    href: course.href,
    tone: def.tone,
    parts,
    written: parts.reduce((n, p) => n + p.written, 0),
    total: parts.reduce((n, p) => n + p.lessons.length, 0),
  };
}
