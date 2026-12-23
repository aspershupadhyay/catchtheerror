import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import library from "@/content/library.json";
import site from "@/content/site.json";
import { COURSE_FILES } from "@/content/generated";
import { checkCourse, checkLessonMeta, checkLibrary, checkShelves, metaBlock, type CourseData } from "@/lib/content-schema";
import { LESSONS } from "@/lib/courses";

// Everything the studio and the MCP server write must pass these, so they're tested on the real files and on bad ones.

const lessonSlugs = new Set(readdirSync("content/lessons").map((f) => f.replace(/\.mdx$/, "")));

describe("content files", () => {
  it("the library, every course and every lesson pass the schema", () => {
    expect(checkLibrary(library, COURSE_FILES, lessonSlugs)).toEqual([]);
    for (const l of LESSONS) expect(checkLessonMeta(l), l.slug).toEqual([]);
  });

  it("the start lesson exists", () => {
    expect(LESSONS.some((l) => l.slug === site.startLesson)).toBe(true);
  });

  it("the generated registry lists every file", () => {
    const gen = readFileSync("content/generated.ts", "utf8");
    for (const s of lessonSlugs) expect(gen).toContain(`./lessons/${s}.mdx`);
    for (const c of library.courses) expect(gen).toContain(`./courses/${c}.json`);
  });
});

describe("schema", () => {
  const good: CourseData = {
    slug: "networks",
    field: "systems",
    title: "Networks, plainly",
    short: "Networks",
    tagline: "How packets find their way, and why the internet mostly works.",
    description: "A free course on computer networks: addresses, routing, TCP and what happens when packets get lost.",
    outcomes: ["say what a packet is", "follow one across the internet", "work out where one got lost"],
    start: "Nothing. Being online is enough.",
    tone: "sage",
    cover: { art: "network" },
    sketch: "network",
    modules: [{ title: "Packets", blurb: "Small pieces, sent separately.", lessons: [{ planned: "What a packet is", question: "Why is data sent in pieces?" }] }],
  };

  it("accepts a well-formed course", () => expect(checkCourse(good)).toEqual([]));

  it("rejects bad slugs, tones, cover art and empty parts", () => {
    const bad = { ...good, slug: "Bad Slug", outcomes: ["only one of them"], sketch: "unicorn", tone: "neon", cover: { art: "unicorn" }, modules: [] };
    const p = checkCourse(bad).join(" | ");
    expect(p).toMatch(/slug/);
    expect(p).toMatch(/tone/);
    expect(p).toMatch(/give 3 to 6/);
    expect(p).toMatch(/drawing/);
    expect(p).toMatch(/cover.art/);
    expect(p).toMatch(/1 to 16 parts/);
  });

  it("flags a course that names an unwritten lesson, and a file missing from the library", () => {
    const withMissing = { ...good, modules: [{ ...good.modules[0], lessons: ["no-such-lesson"] }] };
    const p = checkLibrary({ ...library, goals: [], courses: ["networks"] }, { networks: withMissing, orphan: good }, lessonSlugs).join(" | ");
    expect(p).toMatch(/no-such-lesson/);
    expect(p).toMatch(/orphan.json is not listed/);
  });

  it("holds courses to a real field, goals to real courses and a lesson to one course", () => {
    const lib = { fields: [{ slug: "data", title: "Data", blurb: "Keeping it and finding it again." }], goals: [{ slug: "g", title: "Get good at it", text: "Because you want to.", courses: ["nope"] }], courses: ["networks", "copy"] };
    const has = { ...good, modules: [{ ...good.modules[0], lessons: ["tokens"] }] };
    const p = checkLibrary(lib, { networks: has, copy: { ...has, slug: "copy" } }, lessonSlugs).join(" | ");
    expect(p).toMatch(/no field called "systems"/);
    expect(p).toMatch(/names "nope", which isn't a course/);
    expect(p).toMatch(/"tokens" is already in networks/);
    expect(checkShelves({ ...lib, goals: [], fields: [...lib.fields, ...lib.fields] }).join()).toMatch(/there twice/);
  });

  it("writes a meta block that reads back the same", () => {
    const m = LESSONS[0];
    const block = metaBlock({ ...m });
    const meta = new Function(block.replace("export const meta = ", "return "))();
    expect(checkLessonMeta(meta)).toEqual([]);
    for (const k of ["title", "seo", "answer", "learn", "template"] as const) expect(meta[k], k).toEqual(m[k]);
  });
});
