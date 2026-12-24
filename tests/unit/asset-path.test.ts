import { describe, expect, it } from "vitest";
import { assetPath, serveSite } from "../../worker/site";
import type { Env } from "../../worker/studio/env";

// Cloudflare's asset server and browsers disagree about "$" and "!" in Next.js data file names; each disagreement
// is a redirect loop (worker/site.ts). These pin the form we ask the asset server for.
describe("assetPath", () => {
  it("asks for %24 in place of a raw $", () => {
    expect(assetPath("/learn/web/__next.learn.$d$course.__PAGE__.txt")).toBe("/learn/web/__next.learn.%24d%24course.__PAGE__.txt");
  });
  it("asks for a raw ! in place of %21", () => {
    expect(assetPath("/__next.%21KHNpdGUp.txt")).toBe("/__next.!KHNpdGUp.txt");
    expect(assetPath("/learn/__next.%21KHNpdGUp.learn.__PAGE__.txt")).toBe("/learn/__next.!KHNpdGUp.learn.__PAGE__.txt");
  });
  it("handles both in one name, and leaves ordinary paths alone", () => {
    expect(assetPath("/learn/ai/__next.%21KHNpdGUp.learn.$d$course.txt")).toBe("/learn/ai/__next.!KHNpdGUp.learn.%24d%24course.txt");
    expect(assetPath("/learn/web/url-to-page")).toBe("/learn/web/url-to-page");
  });
});

describe("serveSite", () => {
  const year = "public, max-age=31536000, immutable";
  const files: Record<string, string> = { "/404": "<h1>That page doesn't exist.</h1>", "/_next/static/chunks/a.css": "a{}" };
  // Cloudflare's asset server: public/_headers goes by the name, whether or not the file is there, and a file that isn't gets the 404 page
  const env = {
    ASSETS: {
      fetch: async (r: Request) => {
        const { pathname } = new URL(r.url);
        const headers = new Headers({ "Cache-Control": pathname.startsWith("/_next/static/") ? year : "public, max-age=0", "X-Frame-Options": "DENY" });
        return new Response(files[pathname] ?? files["/404"], { status: pathname in files ? 200 : 404, headers });
      },
    },
  } as unknown as Env;
  const get = (path: string) => serveSite(new Request(`https://site.test${path}`), env);

  it("lets browsers keep a built file for a year", async () => {
    const r = await get("/_next/static/chunks/a.css");
    expect([r.status, r.headers.get("Cache-Control")]).toEqual([200, year]);
  });
  it("never lets one keep a file that isn't there, and sends the 404 page", async () => {
    for (const path of ["/_next/static/chunks/not-yet.css", "/no-such-page"]) {
      const r = await get(path);
      expect([r.status, r.headers.get("Cache-Control"), r.headers.get("X-Frame-Options")], path).toEqual([404, "no-store", "DENY"]);
      expect(await r.text()).toContain("doesn't exist");
    }
  });
});
