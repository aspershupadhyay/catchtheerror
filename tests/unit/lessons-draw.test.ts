import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { describe, expect, it, vi } from "vitest";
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
    const { default: Content } = await evaluate(readFileSync(`${dir}/${slug}.mdx`, "utf8"), { ...jsx, remarkPlugins: [remarkGfm] });
    const html = renderToStaticMarkup(createElement(Content, { components: useMDXComponents() }));
    expect(html).toContain('id="sources"');
    expect(html).not.toMatch(/>(NaN|undefined|null|\[object Object\])</);
    expect(html).not.toMatch(/"(NaN|undefined)(%|px)?"/);
    // section addresses are used by the ruler and by links, so each can only be there once
    const ids = [...html.matchAll(/<h[23] id="([^"]*)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
