import { readFileSync } from "node:fs";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluate } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import snapshot from "@/content/snapshot.json";
import { COURSES, LESSONS, PAGES } from "@/lib/courses";
import { BLOCKS, LABS, RETIRED, starter, TEMPLATES, type TemplateName } from "@/lib/lesson-rules";
import type { Drawings } from "@/lib/drawings/spec";
import { plainLesson, SAY } from "@/lib/markdown";
import { before } from "@/lib/content-schema";
import { ALL_PLANS, FIELDS, GOALS, nextCourse, OPEN, PLANNED, planOf, PLANS, TOTALS } from "@/lib/plan";
import { courseData, courseList, lessonData } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { useMDXComponents } from "@/mdx-components";

// The library as a visitor, a search engine and an AI assistant see it. None of these name a course, so they hold for
// the next one too.

describe("the library", () => {
  it("puts every course in a field, and counts what's there", () => {
    expect(FIELDS.flatMap((f) => f.courses).length).toBe(PLANS.length);
    expect(OPEN.length + PLANNED.length).toBe(PLANS.length);
    expect(TOTALS.ready).toBe(LESSONS.length);
    expect(TOTALS.total).toBe(PLANS.flatMap((p) => p.parts.flatMap((l) => l.lessons)).length);
    for (const f of FIELDS) expect(f.courses.map((c) => c.open), f.slug).toEqual([...f.courses.map((c) => c.open)].sort((a, b) => Number(b) - Number(a)));
  });
  it("opens a course with its first written lesson, and says so nowhere else", () => {
    for (const p of PLANS) {
      expect(p.open, p.slug).toBe(COURSES.some((c) => c.slug === p.slug));
      expect(!!p.first?.href, p.slug).toBe(p.open);
      expect(p.parts.every((l) => l.lessons.every((x) => !!x.href === !!x.slug)), p.slug).toBe(true);
    }
  });
  it("leads every goal somewhere", () => {
    for (const g of GOALS) expect(g.courses.length, g.slug).toBeGreaterThan(0);
  });
  it("says what to take first, back to a course that needs nothing", () => {
    for (const p of PLANS) {
      expect(p.path.map((c) => c.href), p.slug).not.toContain(p.href);
      for (const n of p.needs) expect(p.path, p.slug).toContainEqual(n);
      // in order: nothing on the way asks for something that comes after it
      for (const [i, c] of p.path.entries()) for (const n of planOf(c.href.split("/")[2]).needs) expect(p.path.slice(0, i), `${p.slug}: ${c.title}`).toContainEqual(n);
    }
    // and two courses can't each wait for the other
    const loop = { a: { needs: ["b"] }, b: { needs: ["a"] } };
    expect(before("b", loop)).toContain("a");
    expect(before("a", loop)).toContain("a");
  });
  it("leads from the end of a course to another open one in its subject, and only forwards", () => {
    for (const p of OPEN) {
      const next = nextCourse(p);
      if (next) expect([next.open, next.field.slug, OPEN.indexOf(next) > OPEN.indexOf(p)], p.slug).toEqual([true, p.field.slug, true]);
    }
  });
  it("adds up the minutes of what's written in each part, borrowed lessons included", () => {
    for (const p of PLANS) for (const l of p.parts) expect(l.minutes, `${p.slug} / ${l.title}`).toBe([...l.lessons, ...l.also].reduce((n, x) => n + (x.minutes ?? 0), 0));
  });
});

describe("old addresses", () => {
  const rules = readFileSync("public/_redirects", "utf8").split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.split(/\s+/));
  // an archived course has pages too, and no list has them
  const pages = new Set([...sitemap().map((x) => new URL(x.url).pathname), ...ALL_PLANS.map((p) => p.href), ...PAGES.map((l) => l.href)]);
  it("lead straight to a page that's there, in one step", () => {
    expect(rules.length).toBeLessThan(2000); // the most Cloudflare takes
    const from = new Set(rules.map(([a]) => a));
    expect(from.size).toBe(rules.length);
    // it counts every rule after one with a * as another of those, takes 100, and drops the rest without a word
    const star = rules.findIndex(([a]) => a.includes("*"));
    expect(star < 0 ? 0 : rules.length - star).toBeLessThan(20);
    for (const [a, b, code] of rules) {
      expect(code, a).toBe("301");
      expect(pages.has(b.replace(/\.md$/, "")), `${a} → ${b}`).toBe(true);
      expect(from.has(b), `${b} moves on again`).toBe(false);
      expect(pages.has(a), `${a} is a page`).toBe(false);
    }
  });
});

describe("search engines", () => {
  const urls = sitemap().map((x) => x.url);
  it("get every written lesson and open course, and no page that only has a plan", () => {
    for (const l of LESSONS) expect(urls).toContain(absolute(l.href));
    for (const p of OPEN) expect(urls).toContain(absolute(p.href));
    for (const p of PLANNED) expect(urls).not.toContain(absolute(p.href));
    expect(new Set(urls).size).toBe(urls.length);
  });
  it("are told only about what's written", () => {
    expect(courseList().itemListElement.map((x) => x.item.url)).toEqual(OPEN.map((p) => absolute(p.href)));
    for (const p of PLANNED) expect(courseData(p)["@type"], p.slug).not.toBe("Course");
    for (const l of LESSONS) {
      const d = lessonData(l);
      expect(d.abstract).toBe(l.answer);
      expect([d.author.name, d.publisher.name], l.slug).toEqual([SITE.name, SITE.name]);
      // search engines punish a question and answer that people can't see on the page
      expect(JSON.stringify(d)).not.toContain("acceptedAnswer");
      expect(d.headline.length, l.slug).toBeLessThanOrEqual(60);
    }
  });
  it("are never sent through an old address by one of our own links", () => {
    const old = new Set(readFileSync("public/_redirects", "utf8").split("\n").filter((l) => l.startsWith("/")).map((l) => l.split(/\s+/)[0]));
    const wrong = Object.entries(snapshot.bodies).flatMap(([slug, body]) => [...body.matchAll(/\]\((\/[^)#?\s]*)/g)].filter(([, to]) => old.has(to)).map(([, to]) => `${slug} → ${to}`));
    expect(wrong).toEqual([]);
  });
  it("see a different title and description for every lesson", () => {
    for (const k of ["title", "description", "question", "answer"] as const) expect(new Set(LESSONS.map((l) => l[k])).size, k).toBe(LESSONS.length);
    expect(new Set(LESSONS.map((l) => l.seo ?? l.title)).size).toBe(LESSONS.length);
  });
});

describe("AI assistants", () => {
  it("find every lesson in llms.txt, with its answer", async () => {
    const text = await llms().text();
    for (const l of LESSONS) {
      expect(text).toContain(`${absolute(l.href)}.md`);
      expect(text).toContain(l.answer);
    }
  });
  it("can read every block a lesson can use", () => {
    const html = /^[a-z]/;
    const blocks = Object.keys(useMDXComponents()).filter((k) => !html.test(k));
    for (const b of [...blocks, ...LABS]) expect(SAY[b], `<${b}> needs a plain-text version in lib/markdown.ts`).toBeTypeOf("function");
    for (const b of BLOCKS) expect(() => plainLesson(b.snippet, absolute), b.name).not.toThrow();
  });
  it.each(Object.entries(snapshot.bodies))("get %s as clean Markdown", (slug, body) => {
    const text = plainLesson(body, absolute, (snapshot.drawings as unknown as Record<string, Drawings>)[slug]);
    const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    expect(prose).not.toMatch(/<\/?[A-Z]|undefined|\[object [A-Z]|\]\(\//);
    // nothing got lost: the headings are all there
    expect(text.match(/^## /gm)!.length).toBe(body.match(/^## /gm)!.length);
    expect(readFileSync(`content/lessons/${slug}.mdx`, "utf8")).toContain(body.slice(0, 40));
  });
});

describe("boxes that lessons used to have", () => {
  const known = new Set(Object.keys(useMDXComponents()));
  it.each(RETIRED.map((t) => [t]))("<%s> is gone from the page, the plain text and every lesson", (tag) => {
    expect(known.has(tag)).toBe(false);
    expect(SAY[tag]).toBeUndefined();
    for (const [slug, body] of Object.entries(snapshot.bodies)) expect(body.includes(`<${tag}>`) || body.includes(`<${tag} `) || body.includes(`<${tag}\n`), slug).toBe(false);
  });
});

describe("what the studio hands a writer", () => {
  const render = async (mdx: string) => {
    const { default: Content } = await evaluate(mdx, { ...jsx });
    return renderToStaticMarkup(jsx.jsx(Content, { components: useMDXComponents() }));
  };
  it.each(BLOCKS.map((b) => [b.name, b.snippet] as const))("the %s block draws as it comes", async (_, snippet) => {
    expect((await render(snippet)).length).toBeGreaterThan(20);
  });
  it.each(Object.keys(TEMPLATES) as TemplateName[])("an empty %s lesson draws from top to bottom", async (kind) => {
    const html = await render(starter(kind));
    for (const h of starter(kind).matchAll(/^## (.+)$/gm)) expect(html).toContain(h[1].replaceAll("'", "&#x27;"));
  });
});

describe("a lesson as plain text", () => {
  const plain = (s: string) => plainLesson(s, (p) => p);
  it("leaves backticks alone, matched or not", () => {
    for (const s of ["One ` on its own.", "An escaped \\` one.", "It ends in `", "``a ` b`` and `<Steps>`.", "```\nnever closed"]) expect(plain(s)).toBe(s);
  });
  it("still reads the blocks after a stray backtick", () => {
    expect(plain("A stray ` here.\n\n<Steps>\nHold on to `this`.\n</Steps>")).not.toContain("<Steps>");
  });
  it("says so when a tag never ends, instead of looking for the end for ever", () => {
    for (const s of ['<Bars label="never', "<Bars rows={['never }"]) expect(() => plain(s)).toThrow(/never ends/);
  });
});
