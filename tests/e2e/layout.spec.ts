import { expect, test, type Page } from "@playwright/test";

// Every page starts on the same line: the logo, the words under it and the footer share one gutter.
const left = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().left);

for (const [path, first] of [
  ["/", ".sky h1"],
  ["/learn", ".sky h1"],
  ["/learn/ai", ".sky h1"],
  ["/learn/sql", ".sky h1"],
  ["/learn/ai/tokens", ".rd-band h1"],
  ["/learn/ai/counting-letters", ".stage h1"],
  ["/glossary", ".words h1"],
  ["/about", ".sky h1"],
  ["/privacy", ".plain h1"],
])
  test(`${path}: the logo lines up with the page`, async ({ page }) => {
    await page.goto(path);
    expect(Math.abs((await left(page, ".site-bar .logo")) - (await left(page, first)))).toBeLessThanOrEqual(1);
  });

for (const [path, words, first] of [
  ["/", ".hero h1", ".hero .go"],
  ["/learn/ai/counting-letters", ".stage h1", ".stage form button"],
])
  test(`${path}: the first screen has the title and the first button on it, at any height a laptop or phone has`, async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[360, 640], [390, 844], [430, 932]] : [[1024, 640], [1280, 720], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const button = (await page.locator(first).boundingBox())!;
      const title = (await page.locator(words).boundingBox())!;
      expect(title.y, `${width}x${height}`).toBeGreaterThan(0);
      expect(button.y + button.height, `${width}x${height}`).toBeLessThanOrEqual(height);
    }
  });

// Titles are in Departure and what you read is in Newsreader; on a wide window the page is a column in the middle of it.
for (const [path, title, words] of [
  ["/", ".hero h1", ".hero p"],
  ["/learn/ai", ".sky h1", ".sky p:not(.turn)"],
  ["/learn/ai/tokens", ".rd-band h1", ".rd-article > p"],
  ["/glossary", ".words h1", ".words li h2"],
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
