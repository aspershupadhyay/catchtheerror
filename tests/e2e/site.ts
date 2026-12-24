import { test as base } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

/** A page that's opened is waited for until its code has started: the page says so itself (components/Header.tsx sets data-ready on <html>). On
 *  a lesson that's after its tools have arrived, a moment later than the rest (components/mdx/kit/tools.tsx). Nobody is quicker than that,
 *  and a test is. A test about that moment asks for `waitUntil: "commit"`, and isn't made to wait. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const go = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await go(url, options);
      if (!options?.waitUntil) await page.waitForFunction(() => document.documentElement.dataset.ready !== undefined, null, { timeout: 6000 }).catch(() => null);
      return response;
    };
    await use(page);
  },
});
