import { expect, test, type Page } from "@playwright/test";

// Every page starts on the same line: the logo, the words under it and the footer share one gutter.
const left = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().left);

for (const [path, first] of [
  ["/", ".stage h1"],
  ["/learn", ".sky h1"],
  ["/learn/ai", ".sky h1"],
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

test("the first screen has the question, the box and the button on it, at any height a laptop or phone has", async ({ page, isMobile }) => {
  for (const [width, height] of isMobile ? [[360, 640], [390, 844], [430, 932]] : [[1024, 640], [1280, 720], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const button = (await page.locator(".stage form button").boundingBox())!;
    const title = (await page.locator(".stage h1").boundingBox())!;
    expect(title.y, `${width}x${height}`).toBeGreaterThan(0);
    expect(button.y + button.height, `${width}x${height}`).toBeLessThanOrEqual(height);
  }
});
