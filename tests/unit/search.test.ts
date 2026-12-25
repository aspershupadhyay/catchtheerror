import { gzipSync } from "node:zlib";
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
    // so many bytes for each thing in it, not in all: the library has to be able to grow
    const all = JSON.stringify(index);
    expect(all.length / index.length).toBeLessThan(205);
    expect(gzipSync(all).length).toBeLessThan(100_000);
    for (const e of index) expect(JSON.stringify(e).length, e.title).toBeLessThan(700);
  });
});

describe("search", () => {
  it("finds a lesson by a word in its title", () => {
    expect(search(index, "dot products")[0]?.href).toBe("/learn/maths/dot-products");
  });
  it("needs every word to match", () => {
    expect(search(index, "tokens zzzz")).toEqual([]);
  });
  it("ranks title matches above description matches", () => {
    const r = search(index, "entropy");
    expect(r[0]?.title.toLowerCase()).toContain("entropy");
  });
  it("ignores case and extra spaces, and returns nothing for an empty query", () => {
    expect(search(index, "  PROMPT   injection ").length).toBeGreaterThan(0);
    expect(search(index, "   ")).toEqual([]);
  });
});
