import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { describe, expect, it, vi } from "vitest";
import { Pre } from "@/components/mdx/Code";
import { lessonBlocks } from "@/components/mdx/LessonBlocks";
import { tex } from "@/components/mdx/kit/Formula";
import { outlineOf } from "@/lib/lesson-rules";
import { plainLesson } from "@/lib/markdown";
import rehypeRaised from "@/lib/mdx/raised.mjs";
import { slugOf } from "@/lib/mdx/slug";
import { useMDXComponents } from "@/mdx-components";

// Every lesson, drawn from its first word to its last: a block with a prop missing, a grid that doesn't fit its shape or
// a bracket left open fails here, by name, instead of stopping the whole build. LESSON=softmax draws one of them, and
// LESSON_DIR looks for it somewhere else, for a draft that isn't in the site yet.
vi.mock("@/components/SmartLink", () => ({ default: (p: object) => createElement("a", p) })); // the real one needs the router

const dir = process.env.LESSON_DIR ?? "content/lessons";
const only = process.env.LESSON?.split(",");
const slugs = readdirSync(dir).filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4)).filter((s) => !only || only.includes(s));

describe("every lesson draws", () => {
  it.each(slugs)("%s", async (slug) => {
    const source = readFileSync(`${dir}/${slug}.mdx`, "utf8");
    const { default: Content } = await evaluate(source, { ...jsx, remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaised] });
    const html = renderToStaticMarkup(createElement(Content, { components: { ...useMDXComponents(), ...lessonBlocks(slug) } }));
    // it opens with its own words: a paragraph, not a box, a heading or a picture
    expect(html).toMatch(/^<p>/);
    expect(html).not.toMatch(/>(NaN|undefined|null|\[object Object\])</);
    expect(html).not.toMatch(/"(NaN|undefined)(%|px)?"/);
    // section addresses are used by the ruler and by links, so each can only be there once
    const ids = [...html.matchAll(/<h[23] id="([^"]*)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    // and every heading in the text made it onto the page
    expect(outlineOf(source).map(slugOf).filter((x) => !ids.includes(x))).toEqual([]);
  });
});

describe("what the page says about a box", () => {
  it("a root is drawn for the eye, and stays a root for having it read out", () => {
    const html = tex("\\sqrt{x}", true);
    expect(html).toMatch(/^<span aria-hidden="true">.*class="root".*<\/span><span class="sr-only">.*<msqrt>/s);
    expect(tex("x", true)).not.toContain("sr-only");
  });

  it("code that carries on from an earlier box says which one", () => {
    const box = renderToStaticMarkup(createElement(Pre, null, createElement("code", { className: "language-python", "data-meta": "file=b.py after=a.py" }, "print(x)\n")));
    expect(box).toContain("b.py");
    expect(box).toContain("below a.py");
    expect(plainLesson("```python file=b.py after=a.py\nprint(x)\n```\n", (x) => x).trim()).toBe("`b.py`, goes below `a.py`:\n\n```python\nprint(x)\n```");
  });
});
