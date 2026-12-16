import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COURSES, LESSONS } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";

// The studio's numbers, worked out at build time from the same files that build the site. Read-only: nothing here
// writes. When editing arrives (docs/admin.md), it will commit to the same files, and this view stays the source of
// truth for what's live, what's planned and what needs attention.

const LAB_TAGS = /<(CompoundingCalc|TokenCost|LeadCheck|UrlAnatomy|BlastRadius)\b/g;
const cover = readFileSync(join(process.cwd(), "components/Cover.tsx"), "utf8");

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

function words(mdx: string) {
  const text = mdx
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>[\]()]/g, " ");
  return text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
}

export function lessonHealth(): LessonHealth[] {
  return LESSONS.map((l) => {
    const b = body(l.slug);
    const src = b.match(/<Sources>([\s\S]*?)<\/Sources>/)?.[1] ?? "";
    const sources = src.split("\n").filter((x) => /^\s*-\s/.test(x)).length;
    const quizzes = (b.match(/<Quiz\b/g) ?? []).length;
    const labs = (b.match(LAB_TAGS) ?? []).length;
    const w = words(b);
    const reading = w / 200; // minutes at an unhurried reading pace, before labs and the quiz
    return {
      slug: l.slug,
      title: l.title,
      course: l.course.short,
      tone: l.course.tone,
      code: l.code,
      href: l.href,
      minutes: l.minutes,
      words: w,
      sources,
      quizzes,
      labs,
      updated: l.updated ?? l.published,
      checks: [
        { label: "description fits search results", ok: l.description.length <= 160 },
        { label: "at least two sources", ok: sources >= 2 },
        { label: "ends with a check question", ok: quizzes >= 1 },
        { label: "something to touch (a lab, a diagram or a command to run)", ok: labs >= 1 || /<Figure\b|```(text|bash)/.test(b) },
        { label: "stated time matches the text", ok: reading <= l.minutes * 1.25 },
        { label: "has its own cover", ok: cover.includes(`case "${l.slug}"`) },
      ],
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
      labs: LABS.length,
      terms: TERMS.length,
      passing: lessons.filter((l) => l.checks.every((c) => c.ok)).length,
    },
  };
}
