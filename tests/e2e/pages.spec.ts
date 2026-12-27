import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Every page the sitemap lists, checked the same way: it loads, it has one h1 and the SEO basics, its CSP is in
// place, nothing errors in the console, and nothing scrolls sideways.
const ORIGIN = "https://catchtheerror.com";
const PATHS = [...readFileSync("out/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(ORIGIN, "") || "/");

test("the sitemap lists the site", () => {
  expect(PATHS.length).toBeGreaterThan(15);
});

for (const path of PATHS) {
  test(`page ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));

    const res = await page.goto(path, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(5);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    // its own address, in search and when it's shared: a page that names the home page here gives its shares to the home page
    const own = `${ORIGIN}${path === "/" ? "" : path}`;
    for (const [tag, attr] of [['link[rel="canonical"]', "href"], ['meta[property="og:url"]', "content"]] as const) {
      await expect(page.locator(tag)).toHaveCount(1);
      expect((await page.locator(tag).getAttribute(attr))?.replace(/\/$/, ""), tag).toBe(own);
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveCount(1);

    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
    expect(csp).toContain("script-src 'self' 'sha256-");
    expect(csp).toContain("default-src 'self'");

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "sideways scroll").toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("an unknown address gets the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("the studio asks you to sign in, and stays out of search", async ({ page }) => {
  // the static server has no studio API, so the studio sends you to sign in
  await page.goto("/admin");
  await page.waitForURL(/\/admin\/sign-in/);
  await expect(page.getByRole("heading", { level: 1, name: "Welcome back" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByLabel("Email")).toBeVisible();
  const robots = await (await page.request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
});
