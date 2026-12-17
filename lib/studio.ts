import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COURSES, LESSONS } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { houseRules, lessonStats } from "@/lib/lesson-rules";

// Lesson health, worked out at build time from the same files that build the site, using the house rules in
// lib/lesson-rules.ts (the Studio and its MCP server check lessons with the same rules; docs/admin.md).

export type Check = { label: string; ok: boolean };
export type LessonHealth = {
  slug: string;
  title: string;
  course: string;
  tone: string;
  code: string;
  href: string;
  minutes: number;
  words: number;
  sources: number;
  quizzes: number;
  labs: number;
  updated: string;
  checks: Check[];
};

function body(slug: string) {
  const raw = readFileSync(join(process.cwd(), "content/lessons", `${slug}.mdx`), "utf8");
  const end = raw.indexOf("\n};");
  return end >= 0 ? raw.slice(end + 3) : raw;
}

export function lessonHealth(): LessonHealth[] {
  return LESSONS.map((l) => {
    const b = body(l.slug);
    const st = lessonStats(b);
    return {
      slug: l.slug,
      title: l.title,
      course: l.course.short,
      tone: l.course.tone,
      code: l.code,
      href: l.href,
      minutes: l.minutes,
      words: st.words,
      sources: st.sources,
      quizzes: st.quizzes,
      labs: st.labs,
      updated: l.updated ?? l.published,
      checks: houseRules(l, b).map((r) => ({ label: r.label, ok: r.ok })),
    };
  });
}

export function studio() {
  const lessons = lessonHealth();
  const planned = COURSES.flatMap((c) =>
    c.modules.flatMap((m) => m.entries.flatMap((e) => (e.kind === "soon" ? [{ course: c, module: m.title, ...e.planned }] : []))),
  );
  // what to write next: the first planned lesson in each course, open courses first (CURRICULUM.md, "Writing order")
  const next = [...COURSES]
    .sort((a, b) => Number(b.status === "live") - Number(a.status === "live"))
    .flatMap((c) => {
      const p = planned.find((x) => x.course.slug === c.slug);
      return p ? [p] : [];
    });
  return {
    lessons,
    planned,
    next,
    totals: {
      courses: COURSES.length,
      open: COURSES.filter((c) => c.status === "live").length,
      lessons: lessons.length,
      planned: planned.length,
      words: lessons.reduce((s, l) => s + l.words, 0),
      sources: lessons.reduce((s, l) => s + l.sources, 0),
      terms: TERMS.length,
      passing: lessons.filter((l) => l.checks.every((c) => c.ok)).length,
    },
  };
}
