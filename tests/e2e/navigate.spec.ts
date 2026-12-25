import { expect, test, type Page } from "@playwright/test";
import copy from "../../content/words.json" with { type: "json" };

// Going from page to page: nothing is loaded again, everything's there, and it asks for one file (lib/nav.ts, components/navigator.ts).

const start = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-ready", "");
  await page.evaluate(() => Object.assign(window, { same: true }));
};
const same = (page: Page) => page.evaluate(() => "same" in window);
const go = (page: Page, to: string) => page.evaluate((detail) => void dispatchEvent(new CustomEvent("cte:go", { detail })), to);
/** drawings and formulas that should be there and aren't */
const empty = (page: Page) => page.evaluate(() => [...document.querySelectorAll("[data-once]")].filter((e) => !e.innerHTML).length);

test("a link changes the page in place, with one file, and its drawings, title and address are right", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname));
  await start(page, "/learn/python/loops");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator("a[data-soon]").last().click();
  await expect(page).toHaveURL(/\/learn\/python\/error-messages$/);
  await expect(page.locator("h1")).toHaveText("Error messages");
  await expect(page).toHaveTitle(/traceback/);
  expect(await same(page)).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
  expect(await empty(page)).toBe(0);
  expect(asked.filter((u) => u.endsWith("error-messages.page.json"))).toHaveLength(1);
  expect(asked.filter((u) => /\.txt$|__next|\.html$/.test(u) || u === "/learn/python/error-messages")).toEqual([]);
});

test("Back and Forward too, and after the page was loaded again halfway", async ({ page }) => {
  await start(page, "/learn/maths/derivatives");
  await page.evaluate(() => scrollTo(0, 900));
  await go(page, "/learn/ai/tokens");
  await expect(page.locator("h1")).toHaveText("Tokens");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Derivatives");
  expect([await same(page), await empty(page)]).toEqual([true, 0]);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(600);
  await page.goForward();
  await expect(page.locator("h1")).toHaveText("Tokens");
  expect(await empty(page)).toBe(0);
  // Tokens is loaded by itself now, so its drawings are only on the page; Derivatives comes from its file; and Tokens has to come back whole
  await page.reload();
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Derivatives");
  expect(await empty(page)).toBe(0);
  await page.goForward();
  await expect(page.locator("h1")).toHaveText("Tokens");
  expect(await empty(page)).toBe(0);
});

test("a page whose file doesn't come, or is from another version of the site, is loaded the ordinary way", async ({ page }) => {
  await page.route("**/learn/ai/sampling.page.json", (r) => r.fulfill({ status: 404, body: "" }));
  await start(page, "/learn/ai/tokens");
  await go(page, "/learn/ai/sampling");
  await expect(page.locator("h1")).toHaveText("Sampling");
  await expect(page).toHaveURL(/\/learn\/ai\/sampling$/);
  expect(await same(page)).toBe(false);

  await page.route("**/learn/ai/context-windows.page.json", async (r) => {
    const file = await (await r.fetch()).json();
    await r.fulfill({ json: { ...file, page: file.page.replace(/"b":"[^"]+"/, '"b":"another-version"') } });
  });
  await start(page, "/learn/ai/tokens");
  await go(page, "/learn/ai/context-windows");
  await expect(page.locator("h1")).toHaveText("Context windows");
  await expect(page).toHaveURL(/\/learn\/ai\/context-windows$/);
  expect(await same(page)).toBe(false);
});

test("what isn't a page of ours is left to the browser: a new tab, a file, a place on this page", async ({ page, context, isMobile }) => {
  test.skip(isMobile, "keys held down while clicking");
  await start(page, "/learn/ai/tokens");
  const [tab] = await Promise.all([context.waitForEvent("page"), page.locator(".rail a").nth(3).click({ modifiers: ["ControlOrMeta"] })]);
  await expect(tab).toHaveURL(/\/learn\/ai\//);
  await expect(page).toHaveURL(/\/tokens$/);
  await page.evaluate(() => {
    const a = Object.assign(document.createElement("a"), { href: "#main", textContent: "here", id: "try-here" });
    document.querySelector(".rd-article")!.prepend(a);
  });
  await page.locator("#try-here").click();
  await expect(page).toHaveURL(/#main$/);
  expect(await same(page)).toBe(true);
});

test("the list beside a lesson stands still, and Python is still up in the next lesson", async ({ page, isMobile }) => {
  test.skip(isMobile, "the list is a drawer there");
  await start(page, "/learn/python/files-and-paths");
  const top = () => page.locator(".rail nav").evaluate((e) => e.scrollTop);
  await page.locator('.rail [aria-current="page"]').scrollIntoViewIfNeeded();
  const before = await top();
  const box = page.locator("figure.code[data-run]").first();
  const run = async () => {
    await box.getByRole("button", { name: copy.kit.run.run, exact: true }).click();
    await expect(box.locator(".code-live")).toContainText(copy.kit.run.change, { timeout: 20_000 });
  };
  await run();
  await page.locator('.rail li:has([aria-current="page"]) + li a').click();
  await expect(page.locator("h1")).not.toHaveText("Files and paths");
  expect(await same(page)).toBe(true);
  expect(Math.abs((await top()) - before)).toBeLessThan(3);
  const loads: string[] = [];
  page.on("request", (r) => r.url().includes("/python/lib/") && loads.push(r.url()));
  await run();
  expect(loads.filter((u) => /asm|asleep|stdlib/.test(u))).toEqual([]);
});

test("a picture that's open goes back to its place when you leave with the browser's Back", async ({ page }) => {
  const wrong: string[] = [];
  page.on("pageerror", (e) => wrong.push(String(e)));
  await start(page, "/learn/ai/tokens");
  await go(page, "/learn/maths/derivatives");
  await expect(page.locator("h1")).toHaveText("Derivatives");
  await page.locator(".rd-article .slope button.open").first().click();
  await expect(page.locator("dialog.rd-box")).toHaveAttribute("open", "");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Tokens");
  await page.goForward();
  await expect(page.locator(".rd-article .slope svg").first()).toBeVisible();
  expect(wrong).toEqual([]);
});
