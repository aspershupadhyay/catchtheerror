import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SPECULATION } from "@/lib/ahead";

// Cloudflare serves files for nothing and bills for requests that run the Worker. So no reader may ever run it.
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/([,{]\s*)\/\/.*$/gm, "$1")) as { assets: { run_worker_first: string[]; not_found_handling: string } };
const patterns = config.assets.run_worker_first.map((p) => new RegExp(`^${p.split("*").map((x) => x.replace(/[.$?+^()|[\]{}\\]/g, "\\$&")).join(".*")}$`));
const runs = (path: string) => patterns.some((p) => p.test(path));

describe("what a reader asks for is free", () => {
  it("no public page, picture, text version or data file runs the Worker", () => {
    const pages = sitemap().map((p) => new URL(p.url).pathname);
    expect(pages.length).toBeGreaterThan(100);
    const files = ["/", "/search.json", "/next-word.json", "/llms.txt", "/llms-full.txt", "/sitemap.xml", "/robots.txt", "/feed.xml", "/manifest.webmanifest", "/fonts/newsreader-v1.woff2", "/_next/static/chunks/a.js", "/pictures/tokens.svg", "/draw/head.svg", "/brand/x.png"];
    for (const p of [...pages, ...pages.map((x) => `${x}.md`), ...files]) expect(runs(p), p).toBe(false);
  });
  it("nor does a page that isn't there: scanners ask for thousands", () => {
    expect(config.assets.not_found_handling).toBe("404-page");
    for (const p of ["/wp-login.php", "/.env", "/xmlrpc.php", "/learn/ai/no-such-lesson", "/__next.$d$x.txt"]) expect(runs(p), p).toBe(false);
  });
  it("the studio does", () => {
    for (const p of ["/admin/api/state", "/admin/mcp", "/admin/oauth/token", "/.well-known/oauth-authorization-server", "/admin/lessons/__next.!KGE.txt"]) expect(runs(p), p).toBe(true);
  });
  it("the browser gets pages ready, and never the studio", () => {
    const [rule] = JSON.parse(SPECULATION).prerender;
    expect(rule.eagerness).toBe("moderate");
    expect(JSON.stringify(rule.where)).toContain("/admin/*");
  });
});
