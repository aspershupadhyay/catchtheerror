import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import snapshot from "../../content/snapshot.json";

// The studio's screens, with its API answered here from the real library (the Worker isn't running under these
// tests; its logic has unit tests in tests/unit/studio.test.ts). Checks that each screen renders what the library
// holds, that the contents behave like the public ones, and that every screen passes the accessibility rules.

const owner = { id: "o", email: "owner@example.test", name: "Ada Owner", role: "owner", totp: true, created: 0 };
const overview = {
  connected: true,
  library: snapshot.library,
  courses: snapshot.library.courses.map((s) => snapshot.courses[s as keyof typeof snapshot.courses]),
  lessons: snapshot.lessons,
  health: snapshot.health,
  site: snapshot.site,
  drafts: [{ number: 7, title: "Studio: Edit lesson: HTTP", url: "https://github.com/x/y/pull/7", updated: new Date().toISOString(), touches: ["content/lessons/http-basics.mdx"] }],
  options: {},
};

async function signedIn(page: Page) {
  await page.route("**/admin/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname.replace("/admin/api/", "");
    const answers: Record<string, unknown> = {
      state: { setup: false, mail: true, github: true, user: owner },
      content: overview,
      me: { user: owner, session: "s1", sessions: [{ id: "s1", created: Date.now(), seen: Date.now(), ip: null, agent: "Chrome/1 Mac OS X" }], recoveryLeft: 9, connections: [{ id: "g", client: "Claude", created: Date.now() / 1000 }] },
      team: { users: [owner], invites: [] },
      activity: { items: [{ id: 1, at: Date.now(), actor: owner.email, via: "claude", action: "planned a lesson", target: "DNS", detail: "draft #7" }] },
      drafts: { drafts: [{ ...overview.drafts[0], checks: "passed", files: overview.drafts[0].touches }] },
      lesson: { meta: snapshot.lessons["http-basics"], body: snapshot.bodies["http-basics"] },
      course: snapshot.courses.web,
    };
    const body = answers[path.split("?")[0]];
    await route.fulfill(body ? { json: body } : { status: 404, json: { error: "Not found." } });
  });
}

test.describe("the studio", () => {
  test.beforeEach(async ({ page }) => signedIn(page));

  test("contents: every course and lesson, with where each stands", async ({ page, isMobile }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1, name: "Studio." })).toBeVisible();
    for (const c of overview.courses) await expect(page.getByRole("link", { name: c.title, exact: true })).toBeVisible();
    // the lesson in an open draft says so
    await expect(page.locator("li", { hasText: snapshot.lessons["http-basics"].title }).getByText("Draft #7")).toBeVisible();
    // the rail: on phones it opens from the top bar
    if (isMobile) await page.getByRole("button", { name: "Open the studio menu" }).click();
    await expect(page.getByRole("link", { name: "Review 1" })).toBeVisible();
  });

  test("the rail folds to icons, remembers it, and says where you are", async ({ page, isMobile }) => {
    test.skip(isMobile, "the rail is a drawer on phones");
    await page.goto("/admin");
    const rail = page.getByRole("complementary", { name: "Studio" });
    await expect(rail.getByRole("link", { name: /Contents/ })).toHaveAttribute("aria-current", "page");
    const wide = (await rail.boundingBox())!.width;
    await page.keyboard.press("Control+b");
    await expect.poll(async () => (await rail.boundingBox())!.width).toBeLessThan(wide / 2);
    await page.reload();
    await expect.poll(async () => (await rail.boundingBox())!.width).toBeLessThan(wide / 2);
    // folded, each icon still names itself, with our own tooltip on hover
    await rail.getByRole("link", { name: "Review" }).hover();
    await expect(rail.locator("[role=presentation]", { hasText: "Review" })).toBeVisible();
    await rail.getByRole("button", { name: "Open the menu" }).click();
    await expect.poll(async () => (await rail.boundingBox())!.width).toBeGreaterThan(200);
  });

  test("our own dropdown: opens, moves with the keys, picks", async ({ page }) => {
    await page.goto("/admin/lesson?slug=http-basics");
    const level = page.getByRole("combobox", { name: "Level" });
    await level.click();
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    await expect(list.getByRole("option", { name: "Starter" })).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(list).toBeHidden();
    await expect(level).not.toHaveText("Starter");
    await expect(page.locator("select")).toHaveCount(0);
  });

  test("contents: pointing at a row washes the rest out and opens its peek", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover is for a mouse");
    await page.goto("/admin");
    await page.getByRole("link", { name: /DNS: how names become numbers/ }).hover();
    const peek = page.locator("aside").filter({ hasText: "Click to open" });
    await expect(peek).toBeVisible();
    await expect(peek).toContainText("Planned");
  });

  test("lesson editor: the text, and the house rules checked as you type", async ({ page }) => {
    await page.goto("/admin/lesson?slug=http-basics");
    await expect(page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" })).toHaveValue(/HTTP/);
    const rules = page.getByRole("complementary", { name: "Checks and settings" });
    await expect(rules.getByText("Fix")).toHaveCount(0);
    await page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" }).fill("Too short now.");
    await expect(rules.getByText("Fix").first()).toBeVisible();
    // the building blocks insert their snippets
    await page.getByRole("button", { name: "+ Check question" }).click();
    await expect(page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" })).toHaveValue(/<Quiz/);
  });

  test("course editor: the cover changes with the colour and drawing", async ({ page }) => {
    await page.goto("/admin/course?slug=web");
    await page.getByRole("radio", { name: "sage" }).click();
    await page.getByRole("radio", { name: /^stack:/ }).click();
    await expect(page.getByRole("img", { name: /Cover:/ }).locator("img")).toHaveAttribute("src", "/covers/art-stack-sage.svg");
    await expect(page.getByRole("button", { name: "Save as a draft" })).toBeEnabled();
  });

  test("the rail lights the screen you're on, and old addresses still land there", async ({ page, isMobile }) => {
    test.skip(isMobile, "the rail sits in a drawer on phones");
    const rail = page.getByRole("complementary", { name: "Studio" });
    for (const [path, url, item] of [
      ["/admin/new-course", "/admin/new-course", "New course"],
      ["/admin/course?new=1", "/admin/new-course", "New course"],
      ["/admin/course?slug=web", "/admin/course?slug=web", "Contents"],
      ["/admin/claude", "/admin/claude", "Connect Claude"],
      ["/admin/account#claude", "/admin/claude", "Connect Claude"],
      ["/admin/account", "/admin/account", "Account"],
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(url.replace(/[?]/g, "\\?") + "$"));
      await expect(rail.locator("[aria-current=page]")).toHaveCount(1);
      await expect(rail.locator("[aria-current=page]")).toContainText(item);
    }
  });

  test("new course: three steps, the cover drawn as you type, and what's left to fix", async ({ page, isMobile }) => {
    await page.goto("/admin/new-course");
    const cover = page.getByRole("img", { name: /Cover:/ });
    await page.getByRole("textbox", { name: "Short name", exact: true }).fill("Data");
    await expect(cover).toHaveAccessibleName("Cover: Data");
    await expect(page.getByText("/learn/data", { exact: false }).first()).toBeAttached();
    await page.getByRole("radio", { name: "lilac" }).click();
    await expect(cover.locator("img")).toHaveAttribute("src", /-lilac\.svg$/);
    if (!isMobile) await expect(page.getByRole("navigation", { name: "Steps" })).toContainText("Colour and cover");
    // nothing is red until you try to save; then it says what's left
    await expect(page.getByText(/to fix ·/)).toBeVisible();
  });

  for (const path of ["/admin", "/admin/review", "/admin/site", "/admin/team", "/admin/activity", "/admin/account", "/admin/claude", "/admin/new-course", "/admin/course?slug=web", "/admin/lesson?slug=http-basics"]) {
    test(`${path}: no accessibility problems, nothing wider than the screen`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1, textarea").first()).toBeVisible();
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
});

test("sign-in pages pass the accessibility rules", async ({ page }) => {
  for (const path of ["/admin/sign-in", "/admin/forgot", "/admin/reset"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(r.violations.map((v) => `${path} ${v.id}`)).toEqual([]);
  }
});
