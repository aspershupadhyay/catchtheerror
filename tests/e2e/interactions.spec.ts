import { expect, test } from "@playwright/test";

test("search: the shortcut opens it, typing finds a lesson, Enter opens it", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Search the library" }).click();
  else await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeVisible();
  await box.fill("url to page");
  await expect(page.getByRole("option").first()).toContainText("From URL to page");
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

test("theme: the choice survives a reload and applies before paint", async ({ page, isMobile }) => {
  await page.goto("/about");
  // wide screens cycle with one button in the bar; phones pick a word in the menu
  const pick = async (word: "Dark" | "Auto", clicks: number) => {
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.getByRole("group", { name: "Theme" }).getByRole("button", { name: word }).click();
      await page.getByRole("button", { name: "Close menu" }).click();
    } else for (let i = 0; i < clicks; i++) await page.getByRole("button", { name: /^Theme/ }).click();
  };
  await pick("Dark", 2); // system -> light -> dark
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  // set by the inline script in <head>, before React runs
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toMatch(/^oklch\(0\.18 /); // the dark desk
  await pick("Auto", 1); // dark -> system
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
});

test("lesson: Mark done saves progress in this browser and ticks the rail", async ({ page }) => {
  await page.goto("/learn/web/http-basics");
  await page.getByRole("button", { name: "Mark as read" }).click();
  await expect(page.getByRole("button", { name: "Read", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('nav[aria-label="Lesson"]')).toContainText("1 / 2 read");
  const stored = await page.evaluate(() => Object.values(localStorage).join(" "));
  expect(stored).toContain("http-basics");
});

test("lesson tool: the URL anatomy takes an address apart and flags a bad one", async ({ page }) => {
  await page.goto("/learn/web/url-to-page");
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

test("course contents: a plain list, and a map of cards with each lesson's book", async ({ page }) => {
  await page.goto("/learn/web");
  const first = page.locator('[data-row="url-to-page"] a');
  await expect(first).toContainText("From URL to page");
  await expect(first).not.toContainText("01.01"); // contents rows carry no lesson numbers
  await expect(first.locator("img")).toHaveCount(0);
  await page.getByRole("button", { name: "Map" }).click();
  await expect(page).toHaveURL(/#map$/);
  await expect(first.locator('img[src^="/covers/lesson-"]')).toHaveCount(1);
  // only what's written is listed, and the map shows titles only: no question opens on hover
  await expect(page.locator("[data-row]")).toHaveCount(2);
  await page.getByText("How HTTP works").first().hover();
  await expect(page.getByText(/^(Answers|Will answer)/)).toHaveCount(0);
  await expect(page.getByText(/who it.s for|before you start|by the end you can/i)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Map" })).toHaveAttribute("aria-pressed", "true");
});

test("contents hover: the page washes out and the lesson's picture pops up beside the row", async ({ page, isMobile }) => {
  test.skip(isMobile, "a mouse effect; touch gets the plain list");
  await page.goto("/learn");
  const wash = page.locator(".fixed.inset-0.z-\\[60\\]");
  await expect(wash).toHaveCSS("opacity", "0");
  const row = page.locator('[data-row="url-to-page"]');
  await row.scrollIntoViewIfNeeded();
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await expect(wash).toHaveCSS("opacity", "1");
  const picture = page.locator("figure", { hasText: "Lesson 01.01" });
  await expect(picture.locator('img[src^="/covers/lesson-url-to-page"]')).toHaveCount(1);
  const pic = (await picture.boundingBox())!;
  expect(pic.x).toBeGreaterThan(box.x + 100); // beside the row, to its right
  await page.mouse.move(5, 5);
  await expect(wash).toHaveCSS("opacity", "0");
});

test("library contents: every lesson listed, with the same List and Map switch", async ({ page }) => {
  await page.goto("/learn");
  const rows = page.locator('section[aria-label="Every lesson"] li');
  const all = await rows.count();
  expect(all).toBe(7); // the written lessons, and nothing planned
  await expect(page.getByRole("button", { name: /^(All|Written|Planned)$/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Map" }).click();
  await expect(page).toHaveURL(/#map$/);
  await expect(rows).toHaveCount(all);
  await expect(page.locator('section[aria-label="Every lesson"] img[src^="/covers/lesson-"]')).toHaveCount(7);
  await page.reload();
  await expect(page.getByRole("button", { name: "Map" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "List" }).click();
  await expect(page.locator('section[aria-label="Every lesson"] img')).toHaveCount(0);
  await page.getByRole("link", { name: /How the web works.*lessons/i }).first().click();
  await expect(page).toHaveURL(/#course-web$/);
});

test("menu: Courses opens the library's contents, from the keyboard too", async ({ page, isMobile }) => {
  test.skip(isMobile, "the panel is on wide screens; phones have the menu page");
  await page.goto("/glossary");
  const toggle = page.getByRole("button", { name: "Show every course" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator("#courses-panel");
  await expect(panel.getByRole("link", { name: /\d+ lessons?$/ })).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("menu: on a lesson, the bar says where you are and the line fills as you read", async ({ page, isMobile }) => {
  test.skip(isMobile, "the path is on wide screens; phones show it above the lesson");
  await page.goto("/learn/web/url-to-page");
  const where = page.getByRole("navigation", { name: "Where you are" });
  await expect(where).toContainText("How the web works");
  await expect(where).toContainText("01.01");
  const read = () => page.locator("body > header").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--read") || 0));
  expect(await read()).toBe(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await expect.poll(read).toBeGreaterThan(0.2);
});

test("phone menu: a page of contents with every course", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("link", { name: /How the web works/ })).toBeVisible();
  await expect(menu.getByRole("link", { name: /AI from the ground up/ })).toBeVisible();
  await expect(menu.getByRole("link", { name: /System design/ })).toHaveCount(0); // nothing written yet, so not shown
  await expect(menu.getByRole("group", { name: "Theme" })).toBeVisible();
});

test("footer: counts come from the library, and the channels open in a new tab", async ({ page }) => {
  await page.goto("/about");
  const footer = page.locator("footer").last();
  await expect(footer.getByRole("link", { name: /All contents.*7 lessons/ })).toBeVisible();
  await expect(footer.getByRole("link", { name: /Glossary.*\d+ terms/ })).toBeVisible();
  const yt = footer.getByRole("link", { name: /YouTube/ });
  await expect(yt).toHaveAttribute("target", "_blank");
  await expect(yt).toHaveAttribute("rel", /noopener/);
});

test("lesson kit: checkpoints count, steps move, tabs switch, terms explain, the dial recalculates", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/softmax");
  const end = page.locator("footer").filter({ hasText: "End of lesson" }).getByText(/of 3 checkpoints/);

  // a checkpoint locks on one tap, explains itself, and the counters move (two checkpoints and the closing quiz)
  const cp = page.locator("[data-checkpoint]").filter({ hasText: "Add 10 to every score" });
  await cp.getByRole("button", { name: "Nothing changes" }).click();
  await expect(cp.getByText("Right.")).toBeVisible();
  await expect(end).toHaveText(/1 of 3 checkpoints/);
  // the first tap counts: the other answers lock
  await expect(cp.getByRole("button", { name: "They even out" })).toHaveAttribute("aria-disabled", "true");

  // step-through
  const steps = page.getByRole("region", { name: "Softmax, one step at a time" });
  await expect(steps.getByText("Step 1 of 4")).toBeVisible();
  await steps.getByRole("button", { name: "Next step" }).click();
  await expect(steps.getByText("Step 2 of 4")).toBeVisible();
  await expect(steps.getByRole("heading", { name: "Raise e to each score" })).toBeVisible();

  // code tabs, by mouse and by keyboard
  const tabs = page.getByRole("tablist", { name: "Versions of this example" });
  await tabs.getByRole("tab", { name: /by_hand\.py/ }).click();
  await expect(page.getByRole("tabpanel").filter({ hasText: "shifted" })).toBeVisible();
  await expect(page.getByText("[0.641 0.213 0.129 0.016]")).toBeVisible();
  if (!isMobile) {
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.getByRole("tab", { name: /softmax\.py/ })).toHaveAttribute("aria-selected", "true");
  }

  // a glossary word opens in place and closes with Escape
  const term = page.getByRole("button", { name: "logit", exact: true });
  await term.click();
  await expect(page.getByRole("note").filter({ hasText: "raw score for one option" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(term).toHaveAttribute("aria-expanded", "false");

  // the temperature dial: the same maths as the table, at any temperature
  const dial = page.getByRole("region", { name: "Temperature dial" });
  await expect(dial.getByText("64.1%")).toBeVisible();
  await dial.getByLabel("Temperature").fill("0.5");
  await expect(dial.getByText("86.8%")).toBeVisible();
  await expect(dial.getByText(/the favourite pulls ahead/)).toBeVisible();
});

test("lesson kit: formulas are real maths, charts carry their numbers for screen readers", async ({ page }) => {
  await page.goto("/learn/ai/softmax");
  await expect(page.locator(".formula math")).toHaveCount(1);
  await expect(page.locator(".formula annotation")).toContainText("\\frac");
  const table = page.locator(".kit-figure .sr-only table");
  await expect(table.first()).toContainText("64.1");
  // a marked line and line numbers that aren't part of the copied text
  await expect(page.locator(".code .line.mark").first()).toContainText("torch.softmax");
});
