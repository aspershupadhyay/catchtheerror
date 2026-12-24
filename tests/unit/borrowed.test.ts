import { describe, expect, it } from "vitest";
import library from "@/content/library.json";
import { COURSE_FILES } from "@/content/generated";
import { checkCourse, checkLibrary, type CourseData, type LibraryData } from "@/lib/content-schema";
import { LESSONS } from "@/lib/courses";
import { PLANS } from "@/lib/plan";

// A lesson lives in one course. Another can list it too, in a part's `also`, and points to where it lives.

const files = COURSE_FILES as Record<string, CourseData>;
const slugs = new Set(LESSONS.map((l) => l.slug));
const withAlso = (also: string[]) => {
  const c = structuredClone(files["ai-engineering"]);
  c.modules[0].also = also;
  return { ...files, "ai-engineering": c };
};
const check = (also: string[]) => checkLibrary(library as LibraryData, withAlso(also), slugs);

describe("lessons listed from other courses", () => {
  it("are written, and live somewhere else", () => {
    expect(check(["softmax"])).toEqual([]);
    expect(check(["no-such-lesson"]).join()).toContain("isn't a written lesson");
    expect(check(["first-call"]).join()).toContain("own lesson");
    expect(checkCourse(withAlso(["Not A Slug"])["ai-engineering"]).join()).toContain("lessons from other courses");
  });

  it("can be all there is in a part, which otherwise needs a lesson", () => {
    const c = structuredClone(files["ai-engineering"]);
    c.modules[0] = { title: "Borrowed", blurb: "Only from elsewhere.", lessons: [], also: ["softmax"] };
    expect(checkCourse(c)).toEqual([]);
    delete c.modules[0].also;
    expect(checkCourse(c).join()).toContain("part 1 has 1 to");
  });

  it("lead to their own address and aren't counted twice", () => {
    for (const p of PLANS) {
      for (const part of p.parts) for (const l of part.also) expect(l.href).toBe(LESSONS.find((x) => x.slug === l.slug)!.href);
      expect(p.total).toBe(files[p.slug].modules.reduce((n, m) => n + m.lessons.length, 0));
    }
  });
});
