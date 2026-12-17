import { expect, test, type Page } from "@playwright/test";

// Alignment rules from docs/design-audit.md: the header shares the page's grid, so its edges line up with the
// content's. A change that breaks the grid fails here.

const left = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().left);
const contentLeft = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft));

test.describe("on desktop", () => {
  test.skip(({ isMobile }) => isMobile, "the grid rules are for wide screens");

  for (const path of ["/", "/learn", "/learn/web", "/glossary", "/about"]) {
    test(`${path}: logo lines up with the page content`, async ({ page }) => {
      await page.goto(path);
      const logo = await left(page, 'header a[aria-label$="home"]');
      const wrap = await contentLeft(page, "main .wrap");
      expect(Math.abs(logo - wrap)).toBeLessThanOrEqual(1);
    });
  }

  test("home: the floating notebooks stay clear of the headline", async ({ page }) => {
    await page.goto("/");
    const h1 = await page.locator("h1").boundingBox();
    const boxes = await page.locator('section[aria-labelledby="hero-h"] [aria-hidden="true"] > div').evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) {
      const overlaps = b.left < h1!.x + h1!.width && b.right > h1!.x && b.top < h1!.y + h1!.height && b.bottom > h1!.y;
      expect(overlaps).toBe(false);
    }
  });
});
