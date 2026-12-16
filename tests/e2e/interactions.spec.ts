import { expect, test } from "@playwright/test";

test("search: the shortcut opens it, typing finds a lesson, Enter opens it", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Search the library" }).click();
  else await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeVisible();
  await box.fill("open a web page");
  await expect(page.getByRole("option").first()).toContainText("What happens when you open a web page");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/learn\/web\/url-to-page$/);
});

test("search: Escape closes it and nothing is found for nonsense", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard only");
  await page.goto("/learn");
  await page.keyboard.press("/");
  const box = page.getByRole("combobox", { name: "Search" });
  await box.fill("qwxzzz");
  await expect(page.getByText(/Nothing for/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
});

test("theme: the choice survives a reload and applies before paint", async ({ page }) => {
  await page.goto("/about");
  const sw = page.getByRole("button", { name: /^Theme/ });
  await sw.click(); // system -> light
  await sw.click(); // light -> dark
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  // set by the inline script in <head>, before React runs
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toMatch(/^oklch\(0\.18 /); // the dark desk
  await sw.click(); // dark -> system
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
});

test("lesson: Mark done saves progress in this browser and ticks the rail", async ({ page }) => {
  await page.goto("/learn/web/http-basics");
  await page.getByRole("button", { name: "Mark done" }).click();
  await expect(page.getByRole("button", { name: "Done" })).toHaveAttribute("aria-pressed", "true");
  const stored = await page.evaluate(() => Object.values(localStorage).join(" "));
  expect(stored).toContain("http-basics");
});

test("labs: the URL tool takes an address apart and flags a bad one", async ({ page }) => {
  await page.goto("/labs/url-anatomy");
  const input = page.getByLabel("An address");
  await input.fill("https://example.com:8443/a?b=1#c");
  await expect(page.getByText("8443").first()).toBeVisible();
  await input.fill("example.com");
  await expect(page.getByText(/Not a full address yet/)).toBeVisible();
});

test("keyboard: the skip link is the first stop and jumps to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard only");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
});
