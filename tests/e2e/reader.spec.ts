import { expect, test, type Page } from "@playwright/test";

// The chapter reader (components/reader): every lesson page, under the site's menu bar, beside the course rail. Its
// three layouts, the bar that takes over while you read, the settings tools, the section arrows, the course rail's previews, the ruler, the margin definitions, the enlarged
// figures, the saved choices, and no footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: the site's menu bar, no footer; the bar says where you are", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator("header.fixed")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(0);
  // two levels only: the course and the part, no "Courses"
  const where = page.getByRole("navigation", { name: "Where you are" });
  await expect(where).toContainText("Core intuitions");
  await expect(where).not.toContainText("Courses");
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
  await expect(page.locator(".rd-bar .rd-next")).toBeVisible();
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
  // the lesson's title alone, no section name
  await expect(top.locator(".rd-top-c")).toHaveText("Softmax");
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

test("reader: the settings gear opens reading mode, sound and text size, and they're remembered", async ({ page }) => {
  await page.goto(LESSON);
  const rd = reader(page);
  const bar = page.locator(".rd-bar");
  const body = () =>
    page
      .locator(".rd-article > p")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const start = await body();
  await expect(bar.getByRole("button", { name: "Larger text" })).toBeHidden();
  await bar.getByRole("button", { name: "Settings" }).click();
  await expect(bar.getByRole("button", { name: "Close settings" })).toHaveAttribute("aria-expanded", "true");
  await bar.getByRole("button", { name: "Larger text" }).click();
  await expect(rd).toHaveAttribute("data-size", "2");
  expect(await body()).toBeGreaterThan(start);
  await bar.getByRole("button", { name: "Mute sounds" }).click();
  await expect(rd).toHaveClass(/\bmute\b/);
  await page.reload();
  await expect(rd).toHaveAttribute("data-size", "2");
  await expect(rd).toHaveClass(/\bmute\b/);
  // reading mode hides the course and the ruler; Escape leaves it and closes the tools
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Enter reading mode" }).click();
  await expect(rd).toHaveClass(/\bread\b/);
  await page.keyboard.press("Escape");
  await expect(rd).not.toHaveClass(/\bread\b/);
  await expect(bar.getByRole("button", { name: "Settings" })).toHaveAttribute("aria-expanded", "false");
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Reset text size" }).click();
  await expect(rd).toHaveAttribute("data-size", "1");
});

test("reader: the arrows step through the sections, back to the top", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  const bar = page.locator(".rd-bar");
  const prev = bar.getByRole("button", { name: "Previous section" });
  await expect(prev).toBeDisabled();
  await bar.getByRole("button", { name: "Next section" }).click();
  const first = page.locator(".rd-article h2").first();
  await expect.poll(() => first.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(200);
  // the lesson's own bar (on a phone, the dock) now has the arrows; back from the first section goes to the top
  const top = page.locator(isMobile ? ".rd-dock" : ".rd-top");
  await top.getByRole("button", { name: "Previous section" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  await expect(prev).toBeDisabled();
});

test("reader: once the path scrolls away, the rail's title becomes it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the rail is a drawer on phones");
  await page.goto(LESSON);
  const rd = reader(page);
  const path = page.locator(".rd-course .path");
  await expect(path).toBeHidden();
  await page.evaluate(() => scrollTo(0, 600));
  await expect(rd).toHaveClass(/\bfar\b/);
  await expect(path).toBeVisible();
  await expect(path).toHaveText(/AI from the ground up\s*\/\s*Core intuitions/);
  await expect(page.locator(".rd-course .lede")).toBeHidden();
});

test("reader: a lesson's preview waits before it shows, then follows you down the rail", async ({ page, isMobile }) => {
  test.skip(isMobile, "previews are for a mouse");
  await page.goto(LESSON);
  const rail = page.getByRole("navigation", { name: "Course" });
  const card = page.locator(".rd-card");
  await rail.getByRole("link", { name: /^Tokens/ }).hover();
  await page.waitForTimeout(500);
  await expect(card).toHaveCount(0);
  await expect(card).toBeVisible({ timeout: 1500 });
  await expect(card).toContainText("Tokens");
  await expect(reader(page)).toHaveClass(/\bpeek\b/);
  // straight on to the next lesson: no wait
  await rail.getByRole("link", { name: /^Reading a benchmark/ }).hover();
  await expect(card).toContainText("Reading a benchmark", { timeout: 200 });
  // away, then back after a pause: it waits again
  await page.mouse.move(800, 600);
  await expect(card).toHaveCount(0);
  await page.waitForTimeout(400);
  await rail.getByRole("link", { name: /^Tokens/ }).hover();
  await page.waitForTimeout(500);
  await expect(card).toHaveCount(0);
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
