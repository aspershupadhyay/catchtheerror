import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { courses } from "../../content/snapshot.json" with { type: "json" };

// What a visit costs, in requests and in weight. Cloudflare serves files for nothing and bills for requests that run the Worker, which are the
// studio's and Next.js's own page data (wrangler.jsonc, tests/unit/free.test.ts), so a reader's browser must never ask for either.

test("reading the site asks for nothing that runs code: not on a page, not on the way to the next one", async ({ page, isMobile }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname + new URL(r.url()).search));
  for (const path of ["/", "/learn", "/learn/ai", "/learn/ai/tokens", "/glossary"]) {
    await page.goto(path);
    // point at things, scroll, and follow a link
    for (const link of (await page.locator("main a:visible, nav a:visible").all()).slice(0, 4)) await link.hover({ timeout: 1500 }).catch(() => null);
    for (let y = 0; y < 4; y++) await page.mouse.wheel(0, 700).catch(() => null);
    await page.waitForTimeout(250);
  }
  await page.goto("/");
  await page.locator("main .go").first().click();
  await expect(page).toHaveURL(/\/learn\/ai\/tokens$/);
  if (!isMobile) await page.locator(".rd-top").getByRole("link", { name: /^Next lesson/ }).click();
  expect(asked.length).toBeGreaterThan(20);
  expect(asked.filter((u) => /__next\.|_rsc=|^\/admin|^\/api|\.txt/.test(u))).toEqual([]);
});

test("how heavy a page may be, as it's sent", async ({ page }) => {
  const size = (f: string) => gzipSync(readFileSync(`out${f}`)).length / 1024;
  // the glossary is one long list that grows with every course, so what's limited is a word: its name, its meaning and a link
  const words = (JSON.parse(readFileSync("content/glossary.json", "utf8")) as unknown[]).length;
  for (const [path, html] of [["/index", 50], ["/learn/ai", 65], ["/learn/deep-learning/loss", 75], ["/learn/maths/derivatives", 55], ["/learn/ai/tokens", 115], ["/glossary", words * 0.12]] as const) {
    const page_ = readFileSync(`out${path}.html`, "utf8");
    expect(size(`${path}.html`), `${path}: the page`).toBeLessThan(html);
    const scripts = [...new Set([...page_.matchAll(/<script src="(\/_next\/static\/[^"]+\.js)"(?![^>]*noModule)/g)].map((m) => m[1]))];
    expect(scripts.reduce((n, f) => n + size(f), 0), `${path}: its scripts`).toBeLessThan(165);
    // a drawing is in the page once: not a second time in React's data
    const data = [...page_.matchAll(/self\.__next_f\.push.*?<\/script>/gs)].map((m) => m[0]).join("");
    expect(data.length / page_.length, `${path}: how much is sent twice`).toBeLessThan(0.5);
    expect(data).not.toMatch(/data-pen=\\+"/);
  }
  // and no lesson at all may be heavier than the one with the most drawings
  const lessons = Object.values(courses).flatMap((c) => c.modules.flatMap((m) => (m.lessons as unknown[]).filter((l) => typeof l === "string").map((l) => `/learn/${c.slug}/${l}`)));
  expect(lessons.length).toBeGreaterThan(100);
  expect(lessons.filter((l) => size(`${l}.html`) > 100)).toEqual([]);
  // most of a lesson with tools is there, and in its place, before any code runs
  await page.goto("/learn/maths/derivatives");
  await expect(page.locator(".rd-article .fig input").first()).toBeVisible();
});

test("a lesson is all there for a reader without scripts: words, drawings and the tools, in order", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/learn/maths/derivatives");
  const written = courses.maths.modules.flatMap((m) => m.lessons as unknown[]).filter((l) => typeof l === "string").length;
  const order = await page.locator(".rd-article > *").evaluateAll((all) => all.map((e) => e.className || e.tagName));
  expect(order.findIndex((c) => /\bslope\b/.test(c))).toBeGreaterThan(2);
  expect(order.length).toBeGreaterThan(20);
  await expect(page.locator(".rd-article .slope svg").first()).toBeVisible();
  await expect(page.locator(".rail li a")).toHaveCount(written);
  await page.close();
});

test("built files are kept for a year, by name, and one that isn't there never is", () => {
  const rules = readFileSync("out/_headers", "utf8").split(/\n(?=\/)/).filter((r) => /immutable/.test(r));
  expect(rules.filter((r) => r.startsWith("/fonts/")).length).toBeGreaterThan(2);
  expect(rules.length).toBeGreaterThan(8);
  for (const r of rules) {
    expect(r).toContain("immutable");
    expect(r.split("\n")[0]).not.toContain("*");
  }
});
