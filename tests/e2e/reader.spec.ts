import { expect, test, type Page } from "@playwright/test";

// The chapter reader (components/reader): every lesson page, under the site's menu bar, beside the course rail. Its
// three layouts, the ruler, the margin definitions, the enlarged figures, the saved choices, and no footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: the site's menu bar, no footer; the bar says where you are", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator("header.fixed")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(0);
  await expect(page.locator(".rd-crumb")).toContainText("Softmax");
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
  await expect(page.locator(".rd-menu")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1023px: the course becomes a drawer
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(toc).toBeHidden();
  await page.locator(".rd-menu").click();
  await expect(toc).toBeVisible();
  await page.mouse.click(860, 500); // the veil
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
  // under 640px: no card, the ruler hides behind the sections button
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".rd-ruler")).toBeHidden();
  await expect(page.locator(".rd-secs")).toBeVisible();
  await expect(page.locator(".rd-prev")).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("reader: a section tick jumps to its heading", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) await page.locator(".rd-secs").click();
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
  if (isMobile) await page.locator(".rd-menu").click();
  const rail = page.getByRole("navigation", { name: "Course" });
  await expect(rail).toBeVisible();
  await expect(rail.getByRole("link", { name: /AI from the ground up/ })).toHaveAttribute("href", "/learn/ai");
  await expect(rail.locator('[aria-current="page"]')).toContainText("Softmax");
  await rail.getByRole("link", { name: /^Tokens/ }).click();
  await expect(page).toHaveURL(/\/learn\/ai\/tokens$/);
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
});

test("reader: the menu bar says where you are and its line fills as you read", async ({ page, isMobile }) => {
  test.skip(isMobile, "the path is on wide screens");
  await page.goto("/learn/web/url-to-page");
  const where = page.getByRole("navigation", { name: "Where you are" });
  await expect(where).toContainText("How the web works");
  await expect(where).toContainText("01.01");
  const read = () => page.locator("header.fixed").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--read") || 0));
  expect(await read()).toBe(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await expect.poll(read).toBeGreaterThan(0.2);
});

test("reader: the menu bar's path starts where the lesson does, the logo over the course rail", async ({ page, isMobile }) => {
  test.skip(isMobile, "the grid rule is for wide screens");
  await page.goto(LESSON);
  const left = (sel: string) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.abs((await left('header nav[aria-label="Where you are"]')) - (await left(".rd-article")))).toBeLessThanOrEqual(1);
  expect(Math.abs((await left('header a[aria-label$="home"]')) - (await left(".rd-toc")))).toBeLessThanOrEqual(1);
});

test("reader: sound and text size are remembered", async ({ page }) => {
  await page.goto(LESSON);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Mute sounds" }).click();
  await page.getByRole("button", { name: "Larger text" }).click();
  await expect(page.locator("html")).toHaveClass(/\brd-big\b/);
  await page.reload();
  await expect(reader(page)).toHaveClass(/\bmute\b/);
  await expect(page.locator("html")).toHaveClass(/\brd-big\b/);
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("button", { name: "Turn sounds on" })).toBeVisible();
  // reading mode hides the contents and the ruler; Escape brings them back
  await page.getByRole("button", { name: "Enter reading mode" }).click();
  await expect(reader(page)).toHaveClass(/\bread\b/);
  await page.keyboard.press("Escape");
  await expect(reader(page)).not.toHaveClass(/\bread\b/);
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
