import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE_FILES } from "@/content/generated";
import { COURSES, LESSONS, PAGES } from "@/lib/courses";
import { PLANNED_MAX, TITLE_MAX, type CourseData } from "@/lib/content-schema";
import { checkTerm, TERMS, termsFile, withTerms, type TermRow } from "@/lib/glossary";

// The library's rules (CURRICULUM.md and the house rules), checked on every build. If a lesson or a plan breaks one,
// this fails before anything ships.

describe("courses", () => {
  it("have unique slugs and a short description", () => {
    expect(new Set(COURSES.map((c) => c.slug)).size).toBe(COURSES.length);
    for (const c of COURSES) {
      expect(c.description.length, c.slug).toBeLessThanOrEqual(160);
    }
  });

  it("show only what's written: no planned lessons, no empty parts, no empty courses", () => {
    for (const c of COURSES) {
      expect(c.lessons.length, c.slug).toBeGreaterThan(0);
      for (const m of c.modules) {
        expect(m.entries.length, `${c.slug} / ${m.title}`).toBeGreaterThan(0);
        for (const e of m.entries) expect(e.kind, `${c.slug} / ${m.title}`).toBe("lesson");
      }
      expect(c.total, c.slug).toBe(c.lessons.length);
    }
  });

  it("plan every lesson with a short title and a question, written or not", () => {
    for (const f of Object.values(COURSE_FILES) as CourseData[])
      for (const m of f.modules)
        for (const l of m.lessons)
          if (typeof l !== "string") {
            expect(l.question, l.planned).toMatch(/\?$/);
            expect(l.planned.length, l.planned).toBeLessThanOrEqual(PLANNED_MAX);
          }
    for (const l of LESSONS) expect(l.title.length, l.slug).toBeLessThanOrEqual(TITLE_MAX);
    expect(new Set(LESSONS.map((l) => l.title)).size, "two lessons with one title").toBe(LESSONS.length);
  });

  it("number lessons by module and position, uniquely", () => {
    for (const c of COURSES) {
      const codes = c.modules.flatMap((m) => m.entries.map((e) => (e.kind === "lesson" ? e.lesson.code : e.planned.code)));
      expect(new Set(codes).size, c.slug).toBe(codes.length);
      for (const code of codes) expect(code).toMatch(/^\d{2}\.\d{2}$/);
    }
  });
});

describe("lessons", () => {
  it("have unique slugs and live in exactly one course", () => {
    expect(new Set(LESSONS.map((l) => l.slug)).size).toBe(LESSONS.length);
  });

  it.each(LESSONS.map((l) => [l.slug, l] as const))("%s follows the house rules", (_, l) => {
    // the title is the topic and nothing else; what it's about is in the line under it
    expect(l.title.replace(/^Project: /, "")).not.toMatch(/[?:]|^(how|why)\b/i);
    expect(l.line).not.toMatch(/[?:]/);
    expect(l.words.filter((id) => !TERMS.some((t) => t.id === id)), "words that aren't in the glossary").toEqual([]);
    expect(l.description.length, "meta description").toBeLessThanOrEqual(160);
    expect(l.question).toMatch(/\?$/);
    expect(l.minutes, "under ten minutes, give or take").toBeLessThanOrEqual(12);
    expect(l.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    if (l.updated) expect(l.updated >= l.published).toBe(true);
    expect(l.href).toBe(`/learn/${l.course.slug}/${l.slug}`);
    expect(typeof l.Content).toBe("function");
  });
});

describe("glossary", () => {
  it("every word in the file is one the checker would let in", () => {
    expect((JSON.parse(readFileSync("content/glossary.json", "utf8")) as TermRow[]).flatMap(checkTerm)).toEqual([]);
    expect(checkTerm({ term: "K-nearest neighbours", area: "AI", def: "To sort something new, find the examples most like it.", also: ["KNN"] as unknown as string })).toHaveLength(1);
  });
  it("a new word changes one line of the file, and leaves every other as it was", () => {
    const file = readFileSync("content/glossary.json", "utf8");
    const rows = JSON.parse(file) as TermRow[];
    expect(termsFile(withTerms(rows, []))).toBe(file);
    const more = termsFile(withTerms(rows, [{ term: "Quite a new word", area: "General", def: "Something that nobody has ever had to look up before." }])).split("\n");
    const was = new Set(file.split("\n"));
    expect(more.filter((l) => !was.has(l))).toHaveLength(1);
  });
  it("terms have unique ids and link only to real lessons", () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length);
    for (const t of TERMS) if (t.lesson) expect(PAGES.some((l) => l.slug === t.lesson), t.term).toBe(true);
  });
});
