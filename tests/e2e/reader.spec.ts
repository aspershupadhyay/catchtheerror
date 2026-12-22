import { expect, test, type Page } from "@playwright/test";
import { lesson as copy } from "../../content/dig.json" with { type: "json" };
import { lessons } from "../../content/snapshot.json" with { type: "json" };

// The chapter reader (components/reader): every lesson you read. The band in its layer's colour, the three layouts, the
// bar that stays while you read, the settings, the section arrows, the course beside it, the ruler, the definitions, the
// saved choices, and no footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: the band says which layer you're in, and which bone this is", async ({ page }) => {
  await page.goto(LESSON);
  const band = page.locator(".rd-band");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How softmax turns scores into probabilities");
  const layer = band.getByRole("link");
  await expect(layer).toHaveAttribute("href", /^\/learn\/ai#layer-\d+$/);
  await expect(band).toHaveCSS("background-color", /^rgb/);
  await expect(page.locator("footer")).toHaveCount(0);
  // the menu is drawn on the band, in the band's ink
  const ink = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).color);
  expect(await ink(".site-bar")).toBe(await ink(".rd-band"));
  // every lesson says when it was written or put right
  await expect(page.locator(".rd-end")).toContainText(/(Written|Updated) \d+ \w+ 20\d\d\./);
  await layer.click();
  await expect(page).toHaveURL(/\/learn\/ai#layer-\d+$/);
});

test("reader: the three layouts", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes the window itself");
  const toc = page.locator(".rd-toc");
  // 1024px and up: the course | lesson | ruler, side by side
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await expect(toc).toBeVisible();
  await expect(page.locator(".rd-bar .rd-menu")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(page.locator(".rd-ruler")).toBeVisible();
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  await page.evaluate(() => scrollTo(0, 0));
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1023px: the course becomes a drawer
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(toc).toBeHidden();
  await page.locator(".rd-bar .rd-menu").click();
  await expect(toc).toBeVisible();
  await page.mouse.click(860, 500); // the veil
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
  // under 640px: the ruler hides behind the dock's section list
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".rd-ruler")).toBeHidden();
  await expect(page.locator(".rd-bar .rd-next")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("reader: a section tick jumps to its heading", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  await page.evaluate(() => scrollTo(0, 1400));
  if (isMobile) {
    await page.locator(".rd-dock").getByRole("button", { name: "Sections" }).click();
  }
  const tick = page.locator(".rd-ruler button.h2").nth(1);
  const name = (await tick.textContent())!;
  await tick.click();
  const heading = page.getByRole("heading", { level: 2, name });
  await expect.poll(async () => Math.round((await heading.boundingBox())!.y)).toBeLessThan(120);
  await expect(reader(page)).not.toHaveClass(/\bsecs\b/);
  // the marker follows the reading position
  await expect.poll(() => page.locator(".rd-now").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f)).toBeGreaterThan(0);
});

test("reader: a word with a definition, explained on a slip", async ({ page }) => {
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

test("reader: the outline at the top has the sections' own names, in order, and leads to them", async ({ page }) => {
  await page.goto(LESSON);
  const outline = page.getByRole("navigation", { name: copy.outline });
  const names = await outline.getByRole("link").allTextContents();
  expect(names.length).toBeGreaterThan(1);
  await expect(page.locator(".rd-article > h2")).toHaveText(names);
  await outline.getByRole("link").nth(1).click();
  await expect(page.locator(".rd-article > h2").nth(1)).toBeInViewport();
});

test("reader: what you'll be able to do comes first, and the answer is there for anybody who only wants that", async ({ page }) => {
  await page.goto(LESSON);
  const l = lessons.softmax;
  await expect(page.locator(".learn li")).toHaveText(l.learn);
  const answer = page.locator("#answer");
  await expect(answer.getByText(l.answer)).toBeHidden();
  await answer.locator("summary").click();
  await expect(answer.getByText(l.answer)).toBeVisible();
  // the same lesson as plain text, for a machine or a notebook
  const md = await page.request.get((await page.locator(".rd-end").getByRole("link", { name: copy.text }).getAttribute("href"))!);
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain(l.answer);
});

test("reader: the course rail marks the lesson you're on, and leads to the others", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) await page.locator(".rd-bar .rd-menu").click();
  const rail = page.getByRole("navigation", { name: "Course" });
  await expect(rail).toBeVisible();
  await expect(rail.locator(".title")).toHaveAttribute("href", "/learn/ai");
  await expect(rail.locator('[aria-current="page"]')).toContainText("Softmax");
  // the part you're in is open, and every other part is one line that leads to its place in the course
  await expect(rail.locator(".here")).toHaveCount(1);
  await expect(rail.locator(".parts > li:not(.here) .part").first()).toHaveAttribute("href", /^\/learn\/ai#layer-\d+$/);
  // and it reads as a list: every name has room to be a line or two of words
  for (const box of await rail.locator("a").evaluateAll((all) => all.map((e) => ({ name: e.textContent, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })))) {
    expect(box.w, `room for "${box.name}"`).toBeGreaterThan(110);
    expect(box.h, `"${box.name}" on a line or two`).toBeLessThan(80);
  }
  await rail.getByRole("link", { name: "Loss", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/ai\/loss$/);
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
});

test("reader: once the band has gone, the lesson's own bar stays at the top", async ({ page }) => {
  await page.goto(LESSON);
  const top = page.locator(".rd-top");
  await expect(top).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(top).toBeVisible();
  await expect(top.locator(".rd-top-c")).toHaveText("Softmax");
  await expect(top.getByRole("link", { name: /home$/, includeHidden: true })).toHaveAttribute("href", "/");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(top).toBeHidden();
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
  const next = page.locator(".rd-end .go");
  await expect(next).toContainText("HTTP");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => localStorage.getItem("cte:done") ?? "")).toContain("url-to-page");
  await next.click();
  await expect(page).toHaveURL(/\/learn\/web\/http-basics$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("HTTP");
});
