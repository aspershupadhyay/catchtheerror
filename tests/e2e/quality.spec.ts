import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Production checks that go beyond "the page loads": every screen width, accessibility in both colour schemes,
// and what the home page downloads. Desktop project only: each test sets its own viewport.
test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "sets its own viewport"));

const KEY = ["/", "/learn", "/learn/ai", "/learn/web", "/learn/sql", "/learn/maths/derivatives", "/learn/reinforcement-learning/q-learning", "/learn/ai/tokens", "/learn/deep-learning/softmax", "/learn/ai/prompt-injection", "/learn/ai/compounding-errors", "/learn/web/url-to-page", "/glossary", "/about", "/brand", "/privacy", "/papers", "/papers/daily", "/papers/daily/looped-transformers", "/no-such-page"];
const WIDTHS = [320, 360, 375, 390, 402, 414, 768, 820, 1024, 1280, 1440, 1920, 2560];

for (const path of KEY) {
  test(`fits every screen: ${path}`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: "networkidle" });
      const m = await page.evaluate(() => {
        const h1 = document.querySelector("h1")!.getBoundingClientRect();
        const header = document.querySelector("header")!;
        // a button is what you see of it: the space round an icon, for a finger, may reach into the margin
        const links = [...header.querySelectorAll("a, button > svg")].map((a) => a.getBoundingClientRect().right);
        const edge = innerWidth - parseFloat(getComputedStyle(header).paddingRight);
        return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, h1Left: h1.left, h1Right: h1.right, header: header.getBoundingClientRect().width, past: Math.max(...links) - edge };
      });
      expect(m.overflow, `${width}px scrolls sideways`).toBeLessThanOrEqual(0);
      expect(m.h1Left, `${width}px: title starts off screen`).toBeGreaterThanOrEqual(0);
      expect(m.h1Right, `${width}px: title runs off screen`).toBeLessThanOrEqual(width);
      expect(m.header, `${width}px: header`).toBeGreaterThan(0);
      // machines draw letters a hair wider or narrower, so touching the edge of the screen isn't good enough
      expect(m.past, `${width}px: the menu runs into the margin`).toBeLessThanOrEqual(1);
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
  await page.goto("/learn/deep-learning/softmax");
  await expect(page.locator(".rd-article p", { hasText: "A 32-bit number" }).locator("sup")).toHaveText(["88", "709"]);
  expect(await page.locator(".rd-article").innerText()).not.toMatch(/[⁰⁴-⁹]/);
});
