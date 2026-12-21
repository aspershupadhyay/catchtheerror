import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Production checks that go beyond "the page loads": every screen width, accessibility in both colour schemes,
// the generated covers, and the home page's moving headline. Desktop project only: each test sets its own viewport.
test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "sets its own viewport"));

const KEY = ["/", "/learn", "/learn/web", "/learn/ai/tokens", "/learn/ai/softmax", "/learn/ai/prompt-injection", "/glossary", "/about"];
const WIDTHS = [320, 375, 414, 768, 1024, 1280, 1440, 1920, 2560];

for (const path of KEY) {
  test(`fits every screen: ${path}`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: "networkidle" });
      const m = await page.evaluate(() => {
        const h1 = document.querySelector("h1")!.getBoundingClientRect();
        const header = document.querySelector("header")!.getBoundingClientRect();
        return { overflow: document.documentElement.scrollWidth - innerWidth, h1Left: h1.left, h1Right: h1.right, header: header.width };
      });
      expect(m.overflow, `${width}px scrolls sideways`).toBeLessThanOrEqual(0);
      expect(m.h1Left, `${width}px: title starts off screen`).toBeGreaterThanOrEqual(0);
      expect(m.h1Right, `${width}px: title runs off screen`).toBeLessThanOrEqual(width);
      expect(m.header, `${width}px: header`).toBeGreaterThan(0);
    }
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`accessible (${scheme}): ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(path, { waitUntil: "networkidle" });
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const found = r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`);
      expect(found).toEqual([]);
    });
  }
}

test("every book cover is served and drawn", async ({ page, request }) => {
  await page.goto("/learn", { waitUntil: "networkidle" });
  const srcs = await page.$$eval('img[src^="/covers/"]', (imgs) => [...new Set(imgs.map((i) => i.getAttribute("src")!))]);
  expect(srcs.length).toBeGreaterThanOrEqual(2);
  for (const src of srcs) {
    const res = await request.get(src);
    expect(res.status(), src).toBe(200);
    expect(res.headers()["content-type"], src).toContain("image/svg+xml");
    expect((await res.text()).length, src).toBeGreaterThan(2000);
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  const broken = await page.$$eval('img[src^="/covers/"]', (imgs) =>
    (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
  );
  expect(broken).toEqual([]);
});

test("the headline cycles subjects, and holds still for reduced motion", async ({ page }) => {
  const word = () => page.locator("#hero-h [aria-hidden] > span.opacity-100").first().getAttribute("data-w");
  await page.goto("/");
  // the words are drawn by CSS: the heading's text, for search and screen readers, is the plain sentence
  expect((await page.locator("#hero-h").textContent())?.trim()).toBe("Understand tech until it clicks");
  await expect(page.getByRole("heading", { level: 1, name: "Understand tech until it clicks" })).toBeVisible();
  const first = await word();
  await page.waitForTimeout(2600);
  expect(await word()).not.toBe(first);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(2600);
  expect(await word()).toBe("tech");
});

test("the home page downloads only what it shows", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => seen.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  await page.waitForLoadState("networkidle");
  // the italic is 100KB: nothing on the home page may set italic text
  expect(seen.filter((u) => u.includes("newsreader-italic"))).toEqual([]);
  // scrolling past a link does not fetch its page (components/SmartLink.tsx); only the menu bar keeps its pages ready
  expect(seen.filter((u) => /\/(learn\/ai\/[^/]+|privacy|brand)\/.*__next/.test(u))).toEqual([]);
});

test("raised digits in a lesson are real superscripts", async ({ page }) => {
  await page.goto("/learn/ai/softmax");
  await expect(page.locator(".rd-article p", { hasText: "Why subtract the largest" }).locator("sup")).toHaveText(["709", "1000"]);
  expect(await page.locator(".rd-article").innerText()).not.toMatch(/[⁰⁴-⁹]/);
});
