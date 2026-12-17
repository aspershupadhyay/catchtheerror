import { expect, test, type Page } from "@playwright/test";

// The chapter reader (components/reader): every lesson page. Its three layouts, the ruler, the margin definitions,
// the enlarged figures, the previews, the saved choices, and no site menu or footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: no site menu or footer; the bar says where you are", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator("body > header, header.fixed")).toHaveCount(0);
  await expect(page.locator("footer")).toHaveCount(0);
  await expect(page.locator(".rd-crumb")).toContainText("Softmax");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Softmax");
  await expect(page.locator(".rd-article .meta")).toContainText(/\d+ words/);
});

test("reader: the three layouts", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes the window itself");
  const toc = page.locator(".rd-toc");
  // 1280px and up: contents | lesson | ruler, side by side
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await expect(toc).toBeVisible();
  await expect(page.locator(".rd-menu")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1279px: the contents become a drawer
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

test("reader: hovering a lesson in the contents shows its cover", async ({ page, isMobile }) => {
  test.skip(isMobile, "previews need a mouse");
  await page.goto(LESSON);
  await page.locator('.rd-toc a[data-slug="tokens"]').hover();
  const card = page.locator(".rd-card");
  await expect(card).toHaveClass(/\bon\b/);
  await expect(card.locator("b")).toHaveText("Tokens");
  await expect(card.locator("p")).toContainText(/Lesson_\d{3}/);
  await expect(reader(page)).toHaveClass(/\bpeek\b/);
  await page.mouse.move(720, 600);
  await expect(card).not.toHaveClass(/\bon\b/);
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
