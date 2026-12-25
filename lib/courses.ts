import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";
import library from "@/content/library.json";
import { COURSE_FILES, LESSON_FILES } from "@/content/generated";
import { checkLessonMeta, checkLibrary, type CourseData, type LessonMeta, type Tone } from "@/lib/content-schema";

// The library's shape: fields hold courses, courses hold modules, modules hold lessons. It's all data:
// content/library.json lists the fields, the goals and the courses in order, content/courses/<slug>.json holds each
// course's plan, and content/lessons/<slug>.mdx each written lesson. Adding a lesson or a course is adding a file (the studio and the MCP server do exactly that); the rules
// every file must pass are in lib/content-schema.ts, and the build stops on any that fails.
//
// A course's plan can run far ahead of what's written. This file holds only what's written: a course is in COURSES once
// it has a lesson, and lessons are numbered by what's there (01.01, 01.02, 02.01…). Everything a course will hold,
// planned lessons and all, is in lib/plan.ts.

export type { LessonMeta, Tone };

type Text = ComponentType<{ components?: MDXComponents }>;
const WRITTEN: Record<string, LessonMeta & { Content: Text; outline: string[] }> = {};
for (const [slug, f] of Object.entries(LESSON_FILES) as [string, { Content: Text; meta: LessonMeta; outline: string[] }][]) {
  const problems = checkLessonMeta(f.meta);
  if (f.meta.slug !== slug) problems.push(`its meta says slug "${f.meta.slug}"`);
  if (problems.length) throw new Error(`content/lessons/${slug}.mdx: ${problems.join("; ")}`);
  WRITTEN[slug] = { ...f.meta, Content: f.Content, outline: f.outline };
}

const libraryProblems = checkLibrary(library, COURSE_FILES, new Set(Object.keys(WRITTEN)));
if (libraryProblems.length) throw new Error(`content/: ${libraryProblems.join("; ")}`);
const DEFS = library.courses.map((slug) => COURSE_FILES[slug] as CourseData);

type CourseDef = CourseData;

export type Lesson = LessonMeta & {
  Content: Text;
  /** its sections' headings, in order */
  outline: string[];
  /** a short title for menus and the lesson bar */
  short: string;
  /** "02.01": module, then position in the module */
  code: string;
  course: Course;
  module: Module;
  /** 0-based position among the course's written lessons */
  index: number;
  href: string;
};
export type Planned = { title: string; code: string; question: string };
export type Entry = { kind: "lesson"; lesson: Lesson } | { kind: "soon"; planned: Planned };
export type Module = { n: number; title: string; blurb: string; entries: Entry[] };
export type Course = Omit<CourseDef, "modules"> & {
  href: string;
  status: "live" | "soon";
  modules: Module[];
  /** the written lessons, in order */
  lessons: Lesson[];
  /** written + planned */
  total: number;
  minutes: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

const ALL: readonly Course[] = DEFS.map((def) => {
  const course = { ...def, href: `/learn/${def.slug}`, modules: [], lessons: [], total: 0, minutes: 0, status: "live" } as Course;
  def.modules.forEach((md) => {
    const slugs = md.lessons.filter((slot): slot is string => typeof slot === "string");
    if (!slugs.length) return;
    const mod: Module = { n: course.modules.length + 1, title: md.title, blurb: md.blurb, entries: [] };
    slugs.forEach((slug, li) => {
      const w = WRITTEN[slug];
      if (!w) throw new Error(`${def.slug}: part "${md.title}" lists a lesson that doesn't exist: ${slug}`);
      const lesson: Lesson = { ...w, short: w.short ?? w.title, code: `${pad(mod.n)}.${pad(li + 1)}`, course, module: mod, index: course.lessons.length, href: `/learn/${def.slug}/${w.slug}` };
      course.lessons.push(lesson);
      mod.entries.push({ kind: "lesson", lesson });
    });
    course.modules.push(mod);
  });
  course.total = course.lessons.length;
  course.minutes = course.lessons.reduce((s, l) => s + l.minutes, 0);
  return course;
}).filter((c) => c.lessons.length > 0);

/** The courses there are to take. An archived one isn't: nothing lists it, and its pages stay for whoever has the address. */
export const COURSES: readonly Course[] = ALL.filter((c) => !c.archived);
export const LESSONS: readonly Lesson[] = COURSES.flatMap((c) => c.lessons);
/** Every lesson that has a page, archived ones too. */
export const PAGES: readonly Lesson[] = ALL.flatMap((c) => c.lessons);
export const LIVE = COURSES.filter((c) => c.status === "live");

export const courseBySlug = (slug: string) => ALL.find((c) => c.slug === slug);
export const lessonBySlug = (slug: string) => PAGES.find((l) => l.slug === slug);
export const written = (m: Module) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e.lesson] : []));
