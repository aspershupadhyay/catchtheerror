import { describe, expect, it } from "vitest";
import { assetPath } from "../../worker/site";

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
