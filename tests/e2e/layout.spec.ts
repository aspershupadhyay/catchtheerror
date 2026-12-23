import { expect, test, type Page } from "@playwright/test";

// Every page starts on the same line: the logo, the words under it and the footer share one gutter.
const left = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().left);

for (const [path, first] of [
  ["/", ".hero h1"],
  ["/learn", ".top h1"],
  ["/learn/ai", ".top h1"],
  ["/learn/sql", ".top h1"],
  ["/glossary", ".top h1"],
  ["/about", ".top h1"],
  ["/privacy", ".top h1"],
])
  test(`${path}: the logo lines up with the page`, async ({ page }) => {
    await page.goto(path);
    expect(Math.abs((await left(page, ".site-bar .logo")) - (await left(page, first)))).toBeLessThanOrEqual(1);
  });

test("a lesson: the logo lines up with the course beside it, or with the title where there's no room for one", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/tokens");
  expect(Math.abs((await left(page, ".site-bar .logo")) - (await left(page, isMobile ? ".rd-head h1" : ".rail .part")))).toBeLessThanOrEqual(1);
});

for (const path of ["/", "/learn/ai"])
  test(`${path}: the first screen has the title and the first button on it, at any height a laptop or phone has`, async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[360, 640], [390, 844], [430, 932]] : [[1024, 640], [1280, 720], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const button = (await page.locator("main .go").first().boundingBox())!;
      const title = (await page.locator("h1").boundingBox())!;
      expect(title.y, `${width}x${height}`).toBeGreaterThan(0);
      expect(button.y + button.height, `${width}x${height}`).toBeLessThanOrEqual(height);
    }
  });

test("a lesson's own first sentence is on the first screen", async ({ page, isMobile }) => {
  for (const [width, height] of isMobile ? [[390, 844], [430, 932]] : [[1280, 720], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/learn/ai/derivatives");
    const p = (await page.locator(".rd-article > p").first().boundingBox())!;
    expect(p.y + 60, `${width}x${height}`).toBeLessThanOrEqual(height);
  }
});

// Titles are in Departure and what you read is in Newsreader; on a wide window the page is a column in the middle of it.
for (const [path, title, words] of [
  ["/", ".hero h1", ".hero .lead"],
  ["/learn/ai", ".top h1", ".top .lead"],
  ["/learn/ai/tokens", ".rd-head h1", ".rd-article > p"],
  ["/glossary", ".top h1", ".terms h2"],
])
  test(`${path}: a title that fits its page, in the middle of a wide window`, async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 1920, height: 970 });
    await page.goto(path);
    const face = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await face(title)).toMatch(/^"?departure/i);
    expect(await face(words)).toMatch(/^"?Newsreader/);
    const [size, share] = await page
      .locator(title)
      .first()
      .evaluate((el) => [parseFloat(getComputedStyle(el).fontSize), el.getBoundingClientRect().height / innerHeight]);
    expect(size % 5.5).toBe(0);
    expect(share).toBeLessThan(1 / 3);
    if (!isMobile) expect(await left(page, ".site-bar .logo")).toBeGreaterThanOrEqual((1920 - 1200) / 2 - 10);
  });
