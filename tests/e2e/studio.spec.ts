import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import snapshot from "../../content/snapshot.json";
import { SKETCHES } from "../../lib/content-schema";
import { BLOCKS } from "../../lib/lesson-rules";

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
      lesson: route.request().url().includes("slug=tokens")
        ? { meta: snapshot.lessons.tokens, body: snapshot.bodies.tokens, drawings: snapshot.drawings.tokens, terms: [] }
        : { meta: snapshot.lessons["http-basics"], body: snapshot.bodies["http-basics"], drawings: {}, terms: [] },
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
    await page.getByRole("link", { name: /How DNS works/ }).hover();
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
    await page.getByRole("button", { name: `+ ${BLOCKS.find((b) => b.tag === "Bars")!.name}`, exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" })).toHaveValue(/<Bars/);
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
      ["/admin/library", "/admin/library", "Fields and goals"],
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

  test("new course: four steps, the cover drawn as you type, and what's left to fix", async ({ page, isMobile }) => {
    await page.goto("/admin/new-course");
    const cover = page.getByRole("img", { name: /Cover:/ });
    await page.getByRole("textbox", { name: "Short name", exact: true }).fill("Data");
    await expect(cover).toHaveAccessibleName("Cover: Data");
    await expect(page.getByText("/learn/data", { exact: false }).first()).toBeAttached();
    await page.getByRole("radio", { name: "lilac" }).click();
    await expect(cover.locator("img")).toHaveAttribute("src", /-lilac\.svg$/);
    if (!isMobile) await expect(page.getByRole("navigation", { name: "Steps" })).toContainText(/Colour and cover.*Where it gets you.*Sketch the plan/);
    // nothing is red until you try to save; then it says what's left
    await expect(page.getByText(/to fix ·/)).toBeVisible();
  });

  test("lesson editor: saving sends everything on the form", async ({ page }) => {
    let sent: { slug?: string; meta: Record<string, unknown>; body?: string } | undefined;
    await page.route("**/admin/api/lesson/update", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { draft: 8 } });
    });
    await page.goto("/admin/lesson?slug=http-basics");
    await page.getByRole("textbox", { name: "The line under the title" }).fill("How a browser asks for a page, and what comes back.");
    await page.getByRole("button", { name: /^Save draft/ }).click();
    await expect.poll(() => sent?.slug).toBe("http-basics");
    const { slug: _slug, published: _published, updated: _updated, cover: _cover, ...was } = snapshot.lessons["http-basics"] as Record<string, unknown>;
    expect(sent!.meta).toMatchObject({ ...was, line: "How a browser asks for a page, and what comes back." });
  });

  test("lesson editor: drawings are drawn as you type, checked in words, and saved with the lesson", async ({ page }) => {
    let sent: { drawings: Record<string, { alt: string; wide: object[] } | null>; terms?: { term: string; def: string }[] } | undefined;
    await page.route("**/admin/api/lesson/update", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { draft: 9 } });
    });
    await page.goto("/admin/lesson?slug=tokens");
    const panel = page.getByRole("region", { name: "Drawings" });
    await panel.getByRole("button", { name: "bill", exact: true }).click();
    // drawn twice: for a page and for a phone
    await expect(panel.locator(".drawing .wide").first()).toBeVisible();
    await expect(panel.locator(".drawing .narrow").last()).toBeVisible();
    const lines = panel.getByRole("textbox", { name: /What to draw on a page/ });
    const was = await lines.inputValue();
    // a line that isn't finished is said by its number, and doesn't lose the drawing
    await lines.fill(`${was}\n{"text": "new"`);
    await expect(panel.getByText(/Line \d+ isn’t finished/)).toBeVisible();
    await lines.fill(`${was}\n{"text":"off the page","at":[716,150]}`);
    await expect(panel.getByText(/runs off the sheet/)).toBeVisible();
    await lines.fill(`${was}\n{"text":"new words","at":[360,170]}`);
    await expect(panel.getByText("To fix in", { exact: false })).toHaveCount(0);
    await expect(panel.locator(".drawing .wide text", { hasText: "new words" }).first()).toBeVisible();
    // a word the glossary doesn't have is explained right there
    const words = page.getByRole("textbox", { name: "Words at the end" });
    await words.fill(`${await words.inputValue()}\nScissors and glue`);
    await page.getByRole("textbox", { name: "What “Scissors and glue” means" }).fill("All you need to make a tokenizer by hand, if you have a lot of time.");
    await page.getByRole("button", { name: /^Save draft/ }).click();
    await expect.poll(() => sent?.drawings.bill?.wide.length).toBe(was.split("\n").length + 1);
    expect(sent!.terms).toEqual([{ term: "Scissors and glue", area: "AI", def: "All you need to make a tokenizer by hand, if you have a lot of time." }]);
    // a drawing added, saved and then taken out again is really taken out, without opening the lesson afresh
    const text = page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" });
    const body = await text.inputValue();
    await panel.getByRole("textbox", { name: "A new drawing's name" }).fill("one-more");
    await panel.getByRole("button", { name: "Add", exact: true }).click();
    await panel.getByRole("textbox", { name: /for somebody who can’t see it/ }).fill("Something goes in on the left and something else comes out on the right.");
    await text.fill(`${body}\n<Drawing name="one-more" />\n`);
    await page.getByRole("button", { name: /^Save draft/ }).click();
    await expect.poll(() => !!sent?.drawings["one-more"]).toBe(true);
    await panel.getByRole("button", { name: "Take this drawing out" }).click();
    await text.fill(body);
    await page.getByRole("button", { name: /^Save draft/ }).click();
    await expect.poll(() => sent?.drawings["one-more"]).toBeNull();
  });

  test("lesson editor: a new lesson starts as an empty one of its kind, and changing the kind changes it", async ({ page }) => {
    await page.goto("/admin/lesson?course=web&part=1");
    const text = page.getByRole("textbox", { name: "Lesson text (Markdown with blocks)" });
    const kind = page.getByRole("combobox", { name: "Kind of lesson" });
    await expect(text).toHaveValue(/^Say what the thing is/);
    const idea = await text.inputValue();
    await kind.click();
    await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(3);
    await page.getByRole("listbox").getByRole("option").nth(1).click();
    await expect(text).not.toHaveValue(idea);
    // once there are words of yours in it, changing the kind leaves them alone
    await text.fill("Mine.");
    await kind.click();
    await page.getByRole("listbox").getByRole("option").first().click();
    await expect(text).toHaveValue("Mine.");
    await expect(page.getByRole("textbox", { name: "The short answer" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Afterwards, you can, 2" })).toBeVisible();
  });

  test("course editor: its field, its drawing, and what you can do at the end", async ({ page }) => {
    await page.goto("/admin/course?slug=web");
    const web = snapshot.courses.web;
    await expect(page.getByRole("combobox", { name: "Field" })).toHaveText(snapshot.library.fields.find((f) => f.slug === web.field)!.title);
    await expect(page.getByRole("combobox", { name: "Its drawing", exact: true })).toHaveText(SKETCHES[web.sketch as keyof typeof SKETCHES]);
    await expect(page.getByRole("textbox", { name: "By the end, you can", exact: true })).toHaveValue(web.outcomes[0]);
    await expect(page.getByRole("textbox", { name: "What you need first" })).toHaveValue(web.start);
    // a course can be put away and brought back
    const away = page.getByRole("checkbox", { name: /^Put this course away/ });
    await expect(away).toBeChecked({ checked: !!(web as { archived?: boolean }).archived });
    await away.click();
    await expect(away).toBeChecked({ checked: !(web as { archived?: boolean }).archived });
    await page.getByRole("textbox", { name: "By the end, you can", exact: true }).fill("x");
    await expect(page.getByText(/to fix/).filter({ visible: true }).first()).toBeVisible();
  });

  test("fields and goals: add one, and it won't save until it's right", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/admin/api/library", async (r) => {
      sent = r.request().postDataJSON();
      await r.fulfill({ json: { draft: 9 } });
    });
    await page.goto("/admin/library");
    const { fields } = snapshot.library;
    const save = page.getByRole("button", { name: /^Save/ });
    await expect(save).toBeDisabled();
    await page.getByRole("button", { name: "+ Add" }).first().click();
    await expect(page.getByText("Before it can be saved")).toBeVisible();
    await expect(save).toBeDisabled();
    const added = (name: string) => page.getByRole("textbox", { name, exact: true }).nth(fields.length);
    await added("Slug").fill("design");
    await added("Title").fill("Design");
    await added("Blurb").fill("Making things people can use.");
    await expect(save).toBeEnabled();
    await save.click();
    await expect(page.getByText("Saved to draft #9.")).toBeVisible();
    expect((sent!.fields as unknown[]).at(-1)).toEqual({ slug: "design", title: "Design", blurb: "Making things people can use." });
    expect(sent).not.toHaveProperty("goals"); // only what changed is sent
  });

  test("fields and goals: a new goal can be given its courses, and an emptied list can be filled again", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/admin/api/library", async (r) => {
      sent = r.request().postDataJSON();
      await r.fulfill({ json: { draft: 9 } });
    });
    await page.goto("/admin/library");
    const { goals } = snapshot.library;
    const save = page.getByRole("button", { name: /^Save/ });
    const add = page.getByRole("button", { name: "+ Add" });
    await add.last().click(); // the goals' own, under all of them
    const title = page.getByRole("textbox", { name: "Title", exact: true }).last();
    await page.getByRole("textbox", { name: "Slug", exact: true }).last().fill("keep-a-site-up");
    await title.fill("Keep a site up");
    await page.getByRole("textbox", { name: "Text", exact: true }).last().fill("For whoever gets the call when it goes down.");
    await expect(save).toBeDisabled(); // it hasn't got a course yet
    const choose = async (slug: "web" | "systems") => {
      await page.getByRole("combobox", { name: "1", exact: true }).last().click();
      await page.getByRole("option", { name: snapshot.courses[slug].title }).click();
      await expect(page.getByRole("listbox")).toBeHidden();
    };
    await choose("web");
    await expect(save).toBeEnabled();
    // take its only course out, and put another in
    await page.getByRole("button", { name: "Remove" }).nth(-2).click();
    await expect(save).toBeDisabled();
    await add.nth(-2).click();
    await choose("systems");
    await save.click();
    await expect(page.getByText("Saved to draft #9.")).toBeVisible();
    expect(sent!.goals).toEqual([...goals, { slug: "keep-a-site-up", title: "Keep a site up", text: "For whoever gets the call when it goes down.", courses: ["systems"] }]);
  });

  for (const path of ["/admin", "/admin/review", "/admin/library", "/admin/site", "/admin/team", "/admin/activity", "/admin/account", "/admin/claude", "/admin/new-course", "/admin/course?slug=web", "/admin/lesson?slug=http-basics"]) {
    test(`${path}: no accessibility problems, nothing wider than the screen`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1, textarea").first()).toBeVisible();
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
      // not innerWidth: on a phone that grows with a page that's too wide, and taps land in the wrong place
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
});

test("the keys that open the site's search are only letters in the studio", async ({ page }) => {
  await page.goto("/admin/sign-in");
  const box = page.locator("input").first();
  await box.pressSequentially("a/b k");
  await expect(box).toHaveValue("a/b k");
});

test("sign-in pages pass the accessibility rules", async ({ page }) => {
  for (const path of ["/admin/sign-in", "/admin/forgot", "/admin/reset"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(r.violations.map((v) => `${path} ${v.id}`)).toEqual([]);
  }
});
