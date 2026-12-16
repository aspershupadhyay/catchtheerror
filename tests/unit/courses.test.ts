import { describe, expect, it } from "vitest";
import { COURSES, LESSONS, courseBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { LABS } from "@/lib/labs";

// The library's rules (CURRICULUM.md and the house rules), checked on every build. If a lesson or a plan breaks one,
// this fails before anything ships.

describe("courses", () => {
  it("have unique slugs and the three-part brief", () => {
    expect(new Set(COURSES.map((c) => c.slug)).size).toBe(COURSES.length);
    for (const c of COURSES) {
      expect(c.audience.length, c.slug).toBeGreaterThan(10);
      expect(c.before.length, c.slug).toBeGreaterThan(5);
      expect(c.outcomes, c.slug).toHaveLength(3);
      expect(c.description.length, c.slug).toBeLessThanOrEqual(160);
    }
  });

  it("are shaped as 3–4 modules of 2–4 lessons", () => {
    for (const c of COURSES) {
      expect(c.modules.length, c.slug).toBeGreaterThanOrEqual(3);
      expect(c.modules.length, c.slug).toBeLessThanOrEqual(4);
      for (const m of c.modules) {
        expect(m.entries.length, `${c.slug} / ${m.title}`).toBeGreaterThanOrEqual(2);
        expect(m.entries.length, `${c.slug} / ${m.title}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it("only point to prerequisite courses that exist", () => {
    for (const c of COURSES) if (c.after) expect(courseBySlug(c.after), c.slug).toBeDefined();
  });

  it("give every planned lesson a question", () => {
    for (const c of COURSES)
      for (const m of c.modules)
        for (const e of m.entries) if (e.kind === "soon") expect(e.planned.question, e.planned.title).toMatch(/\?$/);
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
    expect(l.title.length).toBeGreaterThan(5);
    expect(l.description.length, "meta description").toBeLessThanOrEqual(160);
    expect(l.question).toMatch(/\?$/);
    expect(l.myth.length).toBeGreaterThan(5);
    expect(l.minutes, "under ten minutes, give or take").toBeLessThanOrEqual(12);
    expect(l.outcomes.length).toBeGreaterThanOrEqual(2);
    expect(l.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    if (l.updated) expect(l.updated >= l.published).toBe(true);
    expect(l.href).toBe(`/learn/${l.course.slug}/${l.slug}`);
    expect(typeof l.Content).toBe("function");
  });
});

describe("glossary and labs", () => {
  it("terms have unique ids and link only to real lessons", () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length);
    for (const t of TERMS) if (t.lesson) expect(LESSONS.some((l) => l.slug === t.lesson), t.term).toBe(true);
  });

  it("labs have unique slugs and link only to real lessons", () => {
    expect(new Set(LABS.map((l) => l.slug)).size).toBe(LABS.length);
    for (const l of LABS) if (l.lesson) expect(LESSONS.some((x) => x.slug === l.lesson), l.slug).toBe(true);
  });
});
