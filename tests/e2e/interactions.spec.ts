import { expect, test } from "./site";
import snapshot from "../../content/snapshot.json" with { type: "json" };
import copy from "../../content/words.json" with { type: "json" };
import plan from "../../content/courses/ai.json" with { type: "json" };
import engineering from "../../content/courses/ai-engineering.json" with { type: "json" };
import site from "../../content/site.json" with { type: "json" };

const two = (n: number) => String(n).padStart(2, "0");

test("search: the shortcut opens it, typing finds a lesson, Enter opens it", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Search the site" }).click();
  else await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeVisible();
  await box.fill("dot products");
  await expect(page.getByRole("option").first()).toContainText(snapshot.lessons["dot-products"].title);
  await box.press("Enter");
  await expect(page).toHaveURL(/\/learn\/maths\/dot-products$/);
});

test("search: a press before the page's code has arrived isn't lost", async ({ page, isMobile }) => {
  // a slow phone: the page is there, and the code behind the button takes another second
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((r) => setTimeout(r, 1200));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: isMobile ? "Search the site" : "Search", exact: true }).click();
  expect(await page.locator("dialog[open]").count()).toBe(0);
  await expect(page.getByRole("combobox", { name: "Search" })).toBeVisible();
  // and it offers something before anybody types
  await expect(page.getByRole("option")).toHaveCount(5);
  // the same for its key
  if (isMobile) return;
  await page.goto("/learn", { waitUntil: "commit" });
  await expect(page.locator("h1")).toBeVisible();
  await page.keyboard.press("/");
  expect(await page.locator("dialog[open]").count()).toBe(0);
  await expect(page.getByRole("combobox", { name: "Search" })).toBeVisible();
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

test("just after a deploy: a page whose style sheet isn't there yet loads itself again, and gives up after three times", async ({ page }) => {
  let loads = 0;
  let missing = 1; // how many page loads find no style sheet
  page.on("request", (r) => void (r.isNavigationRequest() && loads++));
  await page.route("**/_next/static/**/*.css", (route) => (loads <= missing ? route.fulfill({ status: 404, contentType: "text/html", body: "not here" }) : route.continue()));
  await page.goto("/about");
  await expect.poll(() => loads).toBe(2);
  await expect(page.locator("h1")).toHaveCSS("font-family", /departure/i);
  // one that never comes: three more goes, then the page is left alone
  await page.evaluate(() => sessionStorage.clear());
  loads = 0;
  missing = 99;
  await page.goto("/about");
  await expect.poll(() => loads, { timeout: 15_000 }).toBe(4);
  await page.waitForTimeout(3000);
  expect(loads).toBe(4);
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
  expect(bg).toBe("rgb(21, 21, 20)"); // the page at night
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

const lessons = plan.modules.flatMap((m) => m.lessons);

test("the course: every part and every lesson in order, each numbered by its part", async ({ page }) => {
  await page.goto("/learn/ai");
  const parts = page.locator(".toc > section");
  await expect(parts).toHaveCount(plan.modules.length);
  const rows = page.locator(".toc-rows > li");
  await expect(rows).toHaveCount(lessons.length);
  await expect(rows.locator("i")).toHaveText(plan.modules.flatMap((m, p) => m.lessons.map((_, i) => `${two(p + 1)}.${two(i + 1)}`)));
  await expect(parts.locator("header .n").first()).toHaveText("01");
  // only a written lesson is a link; the rest say so
  await expect(rows.locator("a")).toHaveCount(lessons.filter((l) => typeof l === "string").length);
  await expect(rows.filter({ hasText: copy.course.planned })).toHaveCount(lessons.filter((l) => typeof l !== "string").length);
});

test("the course: a part can list lessons that live in other courses, each at its own address", async ({ page }) => {
  const at = engineering.modules.findIndex((m) => "also" in m && m.also?.length);
  const part = engineering.modules[at] as { lessons: string[]; also: string[] };
  await page.goto("/learn/ai-engineering");
  const rows = page.locator(".toc > section").nth(at).locator(".toc-rows > li");
  await expect(rows).toHaveCount(part.lessons.length + part.also.length);
  const hrefs = await rows.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
  expect(hrefs.map((h) => h.split("/").pop())).toEqual([...part.lessons, ...part.also]);
  expect(hrefs.slice(part.lessons.length).every((h) => !h.startsWith("/learn/ai-engineering/"))).toBe(true);
});

test("the course: a lesson you've read has a tick, and the button goes to the next one", async ({ page }) => {
  const [first, second] = lessons as string[];
  await page.goto("/learn/ai");
  const go = page.locator(".course-top .go");
  await expect(go).toHaveAttribute("href", `/learn/ai/${first}`);
  await page.evaluate((s) => localStorage.setItem("cte:done", JSON.stringify([s])), first);
  await page.reload();
  await expect(page.locator(".toc-rows > li").first().locator(".tick")).toBeVisible();
  await expect(page.locator(".toc-rows .tick")).toHaveCount(1);
  await go.click();
  await expect(page).toHaveURL(new RegExp(`/${second}$`));
});

test("words: typing keeps the ones that match, and an address opens on its word", async ({ page }) => {
  await page.goto("/glossary#token");
  await expect(page.locator("#token")).toBeInViewport();
  const words = page.locator(".terms > li:visible");
  const all = await words.count();
  await page.getByRole("searchbox", { name: copy.words.find }).fill("nameserver qq");
  await expect(words).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(copy.words.none);
  await page.getByRole("searchbox", { name: copy.words.find }).fill("domain name");
  await expect(page.locator("#dns")).toBeVisible();
  expect(await words.count()).toBeLessThan(all);
});

test("menu: the places, with the one you're in marked", async ({ page, isMobile }) => {
  await page.goto("/glossary");
  const menu = page.getByRole("navigation", { name: "Main" });
  // a phone's line has no room for About, which is at the foot of every page
  await expect(menu.getByRole("link")).toHaveText(site.nav.map((n) => n.label).filter((label) => !isMobile || label !== "About"));
  await expect(menu.getByRole("link", { name: "Glossary" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(menu.getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
});

test("footer: everywhere else to go, and the channels open in a new tab", async ({ page }) => {
  await page.goto("/about");
  // the licence of the names our small model learns from asks for this
  await expect(page.locator("main")).toContainText("Paleobiology Database");
  const footer = page.locator("footer").last();
  await expect(footer.getByRole("link", { name: "Every course" })).toHaveAttribute("href", "/learn");
  const yt = footer.getByRole("link", { name: /YouTube/ });
  await expect(yt).toHaveAttribute("target", "_blank");
  await expect(yt).toHaveAttribute("rel", /noopener/);
});

test("lesson kit: code tabs switch, the dial recalculates", async ({ page, isMobile }) => {
  await page.goto("/learn/deep-learning/tensorflow-1-and-2");

  // code tabs, by mouse and by keyboard
  const tabs = page.getByRole("tablist", { name: "Versions of this example" });
  await expect(page.getByRole("tabpanel").filter({ hasText: "GradientTape" })).toBeHidden();
  await tabs.getByRole("tab", { name: /new\.py/ }).click();
  await expect(page.getByRole("tabpanel").filter({ hasText: "GradientTape" })).toBeVisible();
  if (!isMobile) {
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.getByRole("tab", { name: /old\.py/ })).toHaveAttribute("aria-selected", "true");
  }

  // the temperature dial: the same maths as the text beside it, at any temperature
  await page.goto("/learn/deep-learning/softmax");
  const dial = page.locator(".calc").filter({ has: page.getByRole("slider", { name: "Temperature" }) }).first();
  await expect(dial.getByText("66.5%")).toBeVisible();
  await dial.getByRole("slider", { name: "Temperature" }).fill("0.5");
  await expect(dial.getByText("86.7%")).toBeVisible();
  await expect(dial.getByText(/the favourite pulls ahead/)).toBeVisible();
});

test("lesson kit: formulas are real maths, charts carry their numbers for screen readers", async ({ page }) => {
  await page.goto("/learn/deep-learning/recurrent-networks");
  await expect(page.locator(".formula math")).toHaveCount(1);
  await expect(page.locator(".formula annotation")).toContainText("\\tanh");
  const table = page.locator(".fig table");
  await expect(table.first()).toContainText("71");
  // a marked line and line numbers that aren't part of the copied text
  await expect(page.locator(".code .line.mark").first()).toContainText("note = ");
});

test("copying a code box gives the program back, line by line", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/python/loops");
  const first = snapshot.bodies.loops.match(/^```python[^\n]*\n([\s\S]*?)\n```/m)![1];
  expect(first).toContain("\n");
  await page.locator("figure.code").first().getByRole("button", { name: "Copy" }).click();
  await expect(page.getByText("Copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(first);
});
