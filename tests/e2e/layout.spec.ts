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

  test("home: opening a long part makes room for it instead of running over what follows", async ({ page }) => {
    await page.goto("/");
    const pile = page.locator(".hm-pile");
    await pile.getByRole("button", { name: /^Networks that see/ }).click();
    await page.waitForTimeout(400); // it rises into place
    const part = (await pile.locator(".hm-part:visible").boundingBox())!;
    const box = (await pile.boundingBox())!;
    expect(part.y + part.height).toBeLessThanOrEqual(box.y + box.height + 1);
    const book = (await pile.getByRole("button", { name: /^Shipping models/ }).boundingBox())!;
    expect(part.x).toBeGreaterThan(book.x + book.width); // beside the pile, never over it
  });
});
