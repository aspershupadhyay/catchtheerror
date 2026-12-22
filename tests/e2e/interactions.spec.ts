import { expect, test } from "@playwright/test";
import snapshot from "../../content/snapshot.json" with { type: "json" };
import dig from "../../content/dig.json" with { type: "json" };
import plan from "../../content/courses/ai.json" with { type: "json" };
import site from "../../content/site.json" with { type: "json" };

test("search: the shortcut opens it, typing finds a lesson, Enter opens it", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Search the site" }).click();
  else await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeVisible();
  await box.fill("url to page");
  await expect(page.getByRole("option").first()).toContainText("What happens when you press Enter");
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
  // wide screens cycle with one button at the top; phones pick a word in the footer
  const pick = async (word: "Dark" | "Auto", clicks: number) => {
    if (isMobile) await page.getByRole("group", { name: "Theme" }).getByRole("button", { name: word }).click();
    else for (let i = 0; i < clicks; i++) await page.getByRole("button", { name: /^Theme/ }).click();
  };
  await pick("Dark", 2); // system -> light -> dark
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  // set by the inline script in <head>, before React runs
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(80, 73, 102)"); // the sand at night
  await pick("Auto", 1); // dark -> system
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
});

test("lesson tool: the URL anatomy takes an address apart and flags a bad one", async ({ page }) => {
  await page.goto("/learn/web/url-to-page");
  const input = page.getByRole("textbox", { name: "An address" });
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

const ready = (m: (typeof plan.modules)[number]) => m.lessons.filter((l) => typeof l === "string").length;

test("the course: every layer and every lesson, saying which are ready", async ({ page }) => {
  await page.goto("/learn/ai");
  const layers = page.locator(".layer");
  await expect(layers).toHaveCount(plan.modules.length);
  await expect(layers.locator("details li")).toHaveCount(plan.modules.flatMap((m) => m.lessons).length);
  // only a written lesson is a link; the rest say so
  await expect(layers.locator("details li a")).toHaveCount(plan.modules.reduce((n, m) => n + ready(m), 0));
  const last = layers.last();
  await expect(last.locator("details")).not.toHaveAttribute("open", /.*/);
  await last.locator("summary").click();
  await expect(last.locator("details li").first()).toBeVisible();
  const unwritten = plan.modules.reduce((n, m) => n + m.lessons.length - ready(m), 0);
  await expect(layers.locator("details li").filter({ hasText: dig.course.planned })).toHaveCount(unwritten);
});

test("a course that isn't written yet says so on every lesson", async ({ page }) => {
  await page.goto("/learn/python");
  const lessons = page.locator(".layer details li");
  const n = await lessons.count();
  expect(n).toBeGreaterThan(5);
  await expect(lessons.filter({ hasText: dig.course.planned })).toHaveCount(n);
  await expect(lessons.locator("a")).toHaveCount(0);
});

test("the course: the list at the top goes to a part and opens it", async ({ page }) => {
  await page.goto("/learn/ai");
  const parts = page.locator(".layer-list a");
  await expect(parts).toHaveCount(plan.modules.length);
  const k = 8;
  await parts.nth(k).click();
  const layer = page.locator(`#layer-${k + 1}`);
  await expect(layer.locator("details")).toHaveAttribute("open", /.*/);
  await expect(layer.getByRole("heading", { name: plan.modules[k].title })).toBeInViewport();
});

test("the course: the button at the top goes to the next lesson you haven't done", async ({ page }) => {
  await page.goto("/learn/ai");
  const next = page.locator(".sky .go");
  await expect(next).toHaveText(dig.course.start);
  await expect(next).toHaveAttribute("href", "/learn/ai/counting-letters");
  await page.evaluate(() => localStorage.setItem("cte:done", JSON.stringify(["counting-letters"])));
  await page.reload();
  await expect(next).toHaveText(dig.course.next.replace("{title}", snapshot.lessons["what-comes-next"].title));
  await next.click();
  await expect(page).toHaveURL(/\/learn\/ai\/what-comes-next$/);
});

test("the course: a bone is its lesson", async ({ page, isMobile }) => {
  test.skip(isMobile, "touch lights a bone's lesson first; the list has the links");
  await page.goto("/learn/ai");
  const layer = page.locator("#layer-1");
  await layer.scrollIntoViewIfNeeded();
  const cv = layer.locator("canvas");
  await expect.poll(() => cv.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(300);
  // sweep the skeleton until the pointer is on a bone
  const box = (await cv.boundingBox())!;
  let found = false;
  for (let y = 0.2; y < 1 && !found; y += 0.08)
    for (let x = 0.1; x < 0.95 && !found; x += 0.05) {
      await page.mouse.move(box.x + box.width * x, box.y + box.height * y);
      found = await layer.locator("details li.hot").count().then(Boolean);
    }
  expect(found).toBe(true);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page).toHaveURL(/\/learn\/ai\/(counting-letters|what-comes-next|how-far-back)$/);
});

test("words: typing keeps the ones that match, and an address opens on its word", async ({ page }) => {
  await page.goto("/glossary#token");
  await expect(page.locator("#token")).toBeInViewport();
  const words = page.locator(".words li:visible");
  const all = await words.count();
  await page.getByRole("searchbox", { name: dig.words.find }).fill("nameserver qq");
  await expect(words).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(dig.words.none);
  await page.getByRole("searchbox", { name: dig.words.find }).fill("domain name");
  await expect(page.locator("#dns")).toBeVisible();
  expect(await words.count()).toBeLessThan(all);
});

test("menu: the three places, with the one you're in marked", async ({ page }) => {
  await page.goto("/glossary");
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("link")).toHaveText(site.nav.map((n) => n.label));
  await expect(menu.getByRole("link", { name: "Glossary" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(menu.getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
});

test("footer: where the names come from, and the channels open in a new tab", async ({ page }) => {
  await page.goto("/about");
  const footer = page.locator("footer").last();
  await expect(footer).toContainText("Paleobiology Database");
  await expect(footer.getByRole("link", { name: "Every course" })).toHaveAttribute("href", "/learn");
  const yt = footer.getByRole("link", { name: /YouTube/ });
  await expect(yt).toHaveAttribute("target", "_blank");
  await expect(yt).toHaveAttribute("rel", /noopener/);
});

test("lesson kit: one question at the end, code tabs switch, the dial recalculates", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/softmax");

  // the last question can't be checked until something's picked, then says which was right and why
  const quiz = page.locator("form.quiz");
  await expect(quiz.getByRole("button", { name: "Check answer" })).toBeDisabled();
  await quiz.getByText("100%", { exact: true }).click();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(quiz.getByText("Not quite.")).toBeVisible();
  await quiz.getByText("Just under 50%").click();
  await quiz.getByRole("button", { name: "Check answer" }).click();
  await expect(quiz.getByText("Correct.")).toBeVisible();

  // code tabs, by mouse and by keyboard
  const tabs = page.getByRole("tablist", { name: "Versions of this example" });
  await tabs.getByRole("tab", { name: /by_hand\.py/ }).click();
  await expect(page.getByRole("tabpanel").filter({ hasText: "shifted" })).toBeVisible();
  await expect(page.getByText("[0.641 0.213 0.129 0.016]")).toBeVisible();
  if (!isMobile) {
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.getByRole("tab", { name: /softmax\.py/ })).toHaveAttribute("aria-selected", "true");
  }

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
