import { expect, test, type Page } from "@playwright/test";

// The chapter reader (components/reader): every lesson page, under the site's menu bar, beside the course rail. Its
// three layouts, the bar that takes over while you read, the Aa panel, the ruler, the margin definitions, the enlarged
// figures, the saved choices, and no footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: the site's menu bar, no footer; the bar says where you are", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator("header.fixed")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(0);
  const where = page.getByRole("navigation", { name: "Where you are" });
  await expect(where).toContainText("Core intuitions");
  await expect(where.getByRole("link", { name: "AI from the ground up" })).toHaveAttribute("href", "/learn/ai");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Softmax");
  await expect(page.locator(".rd-article .meta")).toContainText(/\d+ words/);
});

test("reader: the three layouts", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes the window itself");
  const toc = page.locator(".rd-toc");
  // 1024px and up: the course rail | lesson | ruler, side by side
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await expect(toc).toBeVisible();
  await expect(page.locator(".rd-bar .rd-menu")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1023px: the course becomes a drawer
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(toc).toBeHidden();
  await page.locator(".rd-bar .rd-menu").click();
  await expect(toc).toBeVisible();
  await page.mouse.click(860, 500); // the veil
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
  // under 640px: no card, the ruler hides behind the dock's section list
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".rd-ruler")).toBeHidden();
  await expect(page.locator(".rd-bar .rd-prev")).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("reader: a section tick jumps to its heading", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) {
    await page.evaluate(() => scrollTo(0, 1400));
    await page.locator(".rd-dock").getByRole("button", { name: "Sections" }).click();
  }
  const tick = page.locator(".rd-ruler button.h2").nth(1);
  const name = (await tick.textContent())!;
  await tick.click();
  const heading = page.getByRole("heading", { level: 2, name });
  await expect.poll(async () => Math.round((await heading.boundingBox())!.y)).toBeLessThan(120);
  await expect(reader(page)).not.toHaveClass(/\bsecs\b/);
  // the marker follows the reading position
  await expect.poll(() => page.locator(".rd-now b").textContent()).not.toBe("0.00");
});

test("reader: a word in the margin, numbered and explained", async ({ page }) => {
  await page.goto(LESSON);
  const word = page.locator("dfn", { hasText: "logit" }).first();
  await word.scrollIntoViewIfNeeded();
  await word.click();
  const note = page.locator("#rd-note");
  await expect(note).toHaveClass(/\bon\b/);
  await expect(note).toContainText("Logit - ");
  await expect(note).toContainText("raw score for one option");
  await expect(word).toHaveAttribute("aria-describedby", "rd-note");
  await page.keyboard.press("Escape");
  await expect(note).not.toHaveClass(/\bon\b/);
});

test("reader: a figure opens full size with its caption, and closes", async ({ page }) => {
  await page.goto(LESSON);
  const box = page.getByRole("dialog", { name: "Enlarged figure" });
  await page
    .getByRole("button", { name: /^Enlarge figure/ })
    .first()
    .click();
  await expect(box).toBeVisible();
  await expect(box.locator(".rd-cap")).toHaveText("fig. 1 - scores into chances");
  await expect(box.locator(".rd-sheet img").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
  await page
    .getByRole("button", { name: /^Enlarge figure/ })
    .first()
    .click();
  await box.getByRole("button", { name: "Exit" }).click();
  await expect(box).toBeHidden();
});

test("reader: the course rail marks the lesson you're on, and leads to the others", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) await page.locator(".rd-bar .rd-menu").click();
  const rail = page.getByRole("navigation", { name: "Course" });
  await expect(rail).toBeVisible();
  await expect(rail.getByRole("link", { name: /AI from the ground up/ })).toHaveAttribute("href", "/learn/ai");
  await expect(rail.locator('[aria-current="page"]')).toContainText("Softmax");
  await rail.getByRole("link", { name: /^Tokens/ }).click();
  await expect(page).toHaveURL(/\/learn\/ai\/tokens$/);
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
});

test("reader: the site's bar steps back while you read, and the lesson's bar takes its place", async ({ page }) => {
  await page.goto(LESSON);
  const top = page.locator(".rd-top");
  await expect(top).toBeHidden();
  await expect(page.locator(".site-bar-in")).toBeVisible();
  // no reading line in the menu bar any more
  await expect(page.locator("header.fixed [class*='scale-x']")).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(page.locator("html")).toHaveClass(/\brd-in\b/);
  await expect(top).toBeVisible();
  await expect(top).toContainText("Softmax");
  await expect(top.locator(".rd-top-c .s")).not.toHaveText("");
  await expect(page.locator(".site-bar-in")).toBeHidden();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator("html")).not.toHaveClass(/\brd-in\b/);
  await expect(top).toBeHidden();
});

test("reader: the name beside the mark is in the bar's mono capitals, the logo over the course rail", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  const home = page.locator('header a[aria-label$="home"]').first();
  await expect(home).toContainText(/catch the error/i);
  expect(await home.locator("span").evaluate((el) => getComputedStyle(el).textTransform)).toBe("uppercase");
  test.skip(isMobile, "the grid rule is for wide screens");
  const left = (sel: string) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.abs((await left('header a[aria-label$="home"]')) - (await left(".rd-toc")))).toBeLessThanOrEqual(1);
});

test("reader: the Aa panel steps the text size and typeface, and they're remembered", async ({ page }) => {
  await page.goto(LESSON);
  const rd = reader(page);
  const body = () =>
    page
      .locator(".rd-article > p")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const start = await body();
  await page.locator(".rd-bar .rd-aa").click();
  const panel = page.getByRole("dialog", { name: "Reading settings" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Larger text" }).click();
  await expect(rd).toHaveAttribute("data-size", "2");
  expect(await body()).toBeGreaterThan(start);
  await panel.getByRole("button", { name: "Sans" }).click();
  await expect(rd).toHaveAttribute("data-face", "sans");
  await panel.getByRole("switch", { name: "Sounds" }).click();
  await expect(panel.getByRole("switch", { name: "Sounds" })).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.reload();
  await expect(rd).toHaveAttribute("data-size", "2");
  await expect(rd).toHaveAttribute("data-face", "sans");
  await expect(rd).toHaveClass(/\bmute\b/);
  // reading mode hides the course and the ruler; Escape closes the panel, then leaves reading mode
  await page.locator(".rd-bar .rd-aa").click();
  await panel.getByRole("switch", { name: "Reading mode" }).click();
  await expect(rd).toHaveClass(/\bread\b/);
  await panel.getByRole("button", { name: "Back to default" }).click();
  await expect(rd).toHaveAttribute("data-size", "1");
  await expect(rd).toHaveAttribute("data-face", "serif");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(rd).not.toHaveClass(/\bread\b/);
});

test("reader: on a phone, the dock steps through the sections", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the dock is for phones");
  await page.goto(LESSON);
  const dock = page.locator(".rd-dock");
  await expect(dock).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(dock).toBeVisible();
  const label = dock.getByRole("button", { name: "Sections" });
  const before = await label.textContent();
  await dock.getByRole("button", { name: "Next section" }).click();
  await expect.poll(() => label.textContent()).not.toBe(before);
  await expect(label).toHaveText(/Section \d+ of \d+/);
});

test("reader: reaching the end marks the lesson read, and leads on", async ({ page }) => {
  await page.goto("/learn/web/url-to-page");
  const next = page.locator(".rd-end a");
  await expect(next).toContainText("HTTP");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => localStorage.getItem("cte:done") ?? "")).toContain("url-to-page");
  await next.click();
  await expect(page).toHaveURL(/\/learn\/web\/http-basics$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("HTTP");
});
