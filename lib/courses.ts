import type { ComponentType } from "react";
import library from "@/content/library.json";
import { COURSE_FILES, LESSON_FILES } from "@/content/generated";
import { checkLessonMeta, checkLibrary, type CourseData, type LessonMeta, type Tone } from "@/lib/content-schema";

// The library's shape: courses hold modules, modules hold lessons. It's all data: content/library.json lists the
// courses in order, content/courses/<slug>.json holds each course's plan, and content/lessons/<slug>.mdx each written
// lesson. Adding a lesson or a course is adding a file (the studio and the MCP server do exactly that); the rules
// every file must pass are in lib/content-schema.ts, and the build stops on any that fails.

export type { LessonMeta, Tone };

const WRITTEN: Record<string, LessonMeta & { Content: ComponentType }> = {};
for (const [slug, f] of Object.entries(LESSON_FILES) as [string, { Content: ComponentType; meta: LessonMeta }][]) {
  const problems = checkLessonMeta(f.meta);
  if (f.meta.slug !== slug) problems.push(`its meta says slug "${f.meta.slug}"`);
  if (problems.length) throw new Error(`content/lessons/${slug}.mdx: ${problems.join("; ")}`);
  WRITTEN[slug] = { ...f.meta, Content: f.Content };
}

const libraryProblems = checkLibrary(library, COURSE_FILES, new Set(Object.keys(WRITTEN)));
if (libraryProblems.length) throw new Error(`content/: ${libraryProblems.join("; ")}`);
const DEFS = library.courses.map((slug) => COURSE_FILES[slug] as CourseData);

type CourseDef = CourseData;

export type Lesson = LessonMeta & {
  Content: ComponentType;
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

export const COURSES: readonly Course[] = DEFS.map((def) => {
  const course = { ...def, href: `/learn/${def.slug}`, modules: [], lessons: [], total: 0, minutes: 0, status: "soon" } as Course;
  def.modules.forEach((md, mi) => {
    const mod: Module = { n: mi + 1, title: md.title, blurb: md.blurb, entries: [] };
    md.lessons.forEach((slot, li) => {
      const code = `${pad(mi + 1)}.${pad(li + 1)}`;
      if (typeof slot !== "string") return void mod.entries.push({ kind: "soon", planned: { title: slot.planned, code, question: slot.question } });
      const w = WRITTEN[slot];
      if (!w) throw new Error(`${def.slug}: module ${mi + 1} lists a lesson that doesn't exist: ${slot}`);
      const lesson: Lesson = { ...w, code, course, module: mod, index: course.lessons.length, href: `/learn/${def.slug}/${w.slug}` };
      course.lessons.push(lesson);
      mod.entries.push({ kind: "lesson", lesson });
    });
    course.modules.push(mod);
  });
  course.total = course.modules.reduce((s, m) => s + m.entries.length, 0);
  course.minutes = course.lessons.reduce((s, l) => s + l.minutes, 0);
  course.status = course.lessons.length ? "live" : "soon";
  return course;
});

export const LESSONS: readonly Lesson[] = COURSES.flatMap((c) => c.lessons);
export const LIVE = COURSES.filter((c) => c.status === "live");

export const courseBySlug = (slug: string) => COURSES.find((c) => c.slug === slug);
export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
export const written = (m: Module) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e.lesson] : []));
