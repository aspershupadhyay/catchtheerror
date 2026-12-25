import { describe, expect, it } from "vitest";
import { GET as feed } from "@/app/feed.xml/route";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { COURSE_FILES } from "@/content/generated";
import type { CourseData } from "@/lib/content-schema";
import { COURSES, courseBySlug, lessonBySlug, LESSONS, PAGES } from "@/lib/courses";
import { ALL_PLANS, FIELDS, GOALS, planOf, PLANS } from "@/lib/plan";
import { buildSearchIndex } from "@/lib/search";

// An archived course is off every list, and its pages stay for whoever has the address.
const archived = (Object.values(COURSE_FILES) as CourseData[]).filter((c) => c.archived);

describe("a course in the archive", () => {
  it.each(archived.map((c) => [c.slug, c] as const))("%s is on no list", async (slug, c) => {
    const own = `/learn/${slug}`;
    expect(COURSES.some((x) => x.slug === slug)).toBe(false);
    expect(PLANS.some((x) => x.slug === slug)).toBe(false);
    expect(FIELDS.flatMap((f) => f.courses).some((x) => x.slug === slug)).toBe(false);
    expect(GOALS.flatMap((g) => g.courses).some((x) => x.slug === slug)).toBe(false);
    expect(PLANS.flatMap((p) => [...p.needs, ...p.path]).some((x) => x.href === own)).toBe(false);
    expect(LESSONS.some((l) => l.course.slug === slug)).toBe(false);
    for (const list of [JSON.stringify(sitemap()), JSON.stringify(buildSearchIndex().filter((e) => e.kind !== "term")), await feed().text(), (await llms().text()).split("\n## Words")[0]]) expect(list).not.toContain(own);
    // and nobody's told to take it
    for (const p of PLANS) expect(p.start, p.slug).not.toContain(c.title);
  });
  it.each(archived.map((c) => c.slug))("%s keeps its pages, with only what's written", (slug) => {
    const plan = planOf(slug);
    expect(plan.archived).toBe(true);
    expect(plan.parts.flatMap((p) => p.lessons).every((l) => l.href)).toBe(true);
    for (const l of courseBySlug(slug)!.lessons) {
      expect(PAGES).toContain(l);
      expect(lessonBySlug(l.slug)).toBe(l);
    }
  });
  it("is the only thing missing from the lists", () => {
    expect(ALL_PLANS.length - PLANS.length).toBe(archived.length);
  });
});
