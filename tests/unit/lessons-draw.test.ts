import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";
import { Pre } from "@/components/mdx/Code";
import { lessonBlocks } from "@/components/mdx/LessonBlocks";
import { tex } from "@/components/mdx/kit/Formula";
import { voice } from "@/lib/voice";
import { outlineOf } from "@/lib/lesson-rules";
import { plainLesson } from "@/lib/markdown";
import rehypeRaised from "@/lib/mdx/raised.mjs";
import { slugOf } from "@/lib/mdx/slug";
import { useMDXComponents } from "@/mdx-components";

// Every lesson, drawn from its first word to its last: a block with a prop missing, a grid that doesn't fit its shape or
// a bracket left open fails here, by name, instead of stopping the whole build. LESSON=softmax draws one of them, and
// LESSON_DIR looks for it somewhere else, for a draft that isn't in the site yet.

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
    // a sum that went wrong. The glossary has the word "NaN" itself, and a lesson may mark it.
    const drawn = html.replace(/<dfn [^>]*data-t="NaN"[^>]*>[^<]*<\/dfn>/g, "");
    expect(drawn).not.toMatch(/>(NaN|undefined|null|\[object Object\])</);
    expect(drawn).not.toMatch(/"(NaN|undefined)(%|px)?"/);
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

  it("a name in a formula stands upright, and a single letter leans", () => {
    const html = tex("\\lim_{h \\to 0} f(h) + \\ln x", true);
    expect(html).toContain('<mi class="fn">lim</mi>');
    expect(html).toContain('<mi class="fn">ln</mi>');
    expect(html).toContain("<mi>h</mi>");
  });

  it("the notes on words are numbered the way the text meets them", () => {
    const words = ["limit", "derivative", "slope"];
    const body = 'A <Term id="limit">limit</Term>, a <Term id="derivative">derivative</Term> and a <Term id="slope">slope</Term>.';
    expect(voice({ words }, body).join()).not.toContain("out of order");
    expect(voice({ words: [...words].reverse() }, body).join()).toContain("limit, derivative, slope");
    // a word that isn't marked in the text comes last, or a reader looks for a note that isn't there
    expect(voice({ words: ["limit", "area", "derivative", "slope"] }, body).join()).toContain("limit, derivative, slope, area");
    expect(voice({ words: [...words, "area"] }, body).join()).not.toContain("out of order");
  });

  it("code that carries on from an earlier box says which one", () => {
    const box = renderToStaticMarkup(createElement(Pre, null, createElement("code", { className: "language-python", "data-meta": "file=b.py after=a.py" }, "print(x)\n")));
    expect(box).toContain("b.py");
    expect(box).toContain("below a.py");
    expect(plainLesson("```python file=b.py after=a.py\nprint(x)\n```\n", (x) => x).trim()).toBe("`b.py`, goes below `a.py`:\n\n```python\nprint(x)\n```");
  });
});
