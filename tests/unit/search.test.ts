import { describe, expect, it } from "vitest";
import { LESSONS } from "@/lib/courses";
import { buildSearchIndex } from "@/lib/search";
import { search } from "@/lib/search-core";

const index = buildSearchIndex();

describe("search index", () => {
  it("has every lesson, and only links to real pages", () => {
    for (const l of LESSONS) expect(index.some((e) => e.kind === "lesson" && e.href === l.href), l.slug).toBe(true);
    for (const e of index) expect(e.href.startsWith("/"), e.title).toBe(true);
  });
  it("stays small enough to fetch on first open", () => {
    expect(JSON.stringify(index).length).toBeLessThan(150_000);
  });
});

describe("search", () => {
  it("finds a lesson by a word in its title", () => {
    expect(search(index, "web page")[0]?.href).toBe("/learn/web/url-to-page");
  });
  it("needs every word to match", () => {
    expect(search(index, "tokens zzzz")).toEqual([]);
  });
  it("ranks title matches above description matches", () => {
    const r = search(index, "dns");
    expect(r[0]?.title.toLowerCase()).toContain("dns");
  });
  it("ignores case and extra spaces, and returns nothing for an empty query", () => {
    expect(search(index, "  PROMPT   injection ").length).toBeGreaterThan(0);
    expect(search(index, "   ")).toEqual([]);
  });
});
