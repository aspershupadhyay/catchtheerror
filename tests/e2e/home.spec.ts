import { expect, test } from "./site";
import library from "../../content/library.json" with { type: "json" };
import site from "../../content/site.json" with { type: "json" };
import snapshot from "../../content/snapshot.json" with { type: "json" };
import copy from "../../content/words.json" with { type: "json" };
import { fill } from "../../lib/words";

// The home page and the courses page: what we teach, what's in it, and what's ready. Checked against the content files, so a
// new course, part or goal needs nothing changed here.

type Course = { slug: string; field: string; title: string; tagline: string; archived?: boolean; modules: { title: string; lessons: unknown[] }[] };
const every = library.courses.map((s) => (snapshot.courses as unknown as Record<string, Course>)[s]);
const courses = every.filter((c) => !c.archived);
const archived = every.filter((c) => c.archived);
const ready = (c: Course) => c.modules.flatMap((m) => m.lessons).filter((l) => typeof l === "string").length;
const total = (c: Course) => c.modules.flatMap((m) => m.lessons).length;
const open = courses.filter(ready);
const planned = courses.filter((c) => !ready(c));
const [main] = open;
// the subject a newcomer starts in, and the courses open in the others
const path = courses.filter((c) => c.field === main.field);
const others = open.filter((c) => c.field !== main.field);

test("home: says what you'll learn, and the first button is lesson one", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.home.title);
  const go = page.locator(".hero .go");
  await expect(go).toHaveText(copy.home.go);
  await go.click();
  await expect(page).toHaveURL(new RegExp(`/learn/${main.slug}/${site.startLesson}$`));
});

test("home: once you've read a lesson, the button carries on from there", async ({ page }) => {
  const [first, second] = main.modules[0].lessons as string[];
  await page.goto("/");
  await page.evaluate((s) => localStorage.setItem("cte:done", JSON.stringify([s])), first);
  await page.reload();
  const go = page.locator(".hero .go");
  await expect(go).toHaveText(fill(copy.home.next, { title: (snapshot.lessons as Record<string, { title: string }>)[second].title }));
  await go.click();
  await expect(page).toHaveURL(new RegExp(`/${second}$`));
});

test("home: says what people build, and each thing leads to the lesson where they build it", async ({ page }) => {
  await page.goto("/");
  const list = page.locator("section", { has: page.getByRole("heading", { name: copy.home.builds.title }) }).getByRole("listitem");
  await expect(list).toHaveCount(copy.home.builds.items.length);
  for (const [i, b] of copy.home.builds.items.entries()) {
    await expect(list.nth(i).getByRole("link", { name: b.title, exact: true })).toHaveAttribute("href", new RegExp(`/${b.lesson}$`));
    await expect(list.nth(i).locator("svg path").first()).toBeAttached();
  }
  // the other way in, for people who can write a little code
  await page.getByRole("link", { name: copy.home.build.link }).click();
  await expect(page).toHaveURL(new RegExp(`/learn/ai-engineering/${copy.home.build.lesson}$`));
});

test("home: every course in the main subject is there, in the order to take them", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator("ol.chapters > li");
  await expect(rows).toHaveCount(path.length);
  for (const [i, c] of path.entries()) {
    await expect(rows.nth(i).getByRole("heading")).toHaveText(c.title);
    await expect(rows.nth(i).getByRole("link")).toHaveAttribute("href", `/learn/${c.slug}`);
    await expect(rows.nth(i).locator(".sketch")).toBeAttached();
  }
  await expect(page.locator(".courses > li")).toHaveCount(others.length);
});

test("home: the sentence can be written a word at a time, with the model's own chances", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // so it doesn't write by itself
  await page.goto("/", { waitUntil: "networkidle" });
  const toy = page.locator(".next-word");
  const sentence = toy.locator(".sentence");
  await expect(sentence).toHaveText(copy.home.toy.open);
  const words = toy.locator("li button");
  await expect(words).toHaveCount(3);
  const word = (await words.first().locator(".w").innerText()).trim();
  await words.first().click();
  await expect(sentence).toHaveText(`${copy.home.toy.open} ${word}`);
  // taken back, it's the sentence it was
  await toy.getByRole("button", { name: copy.home.toy.undo }).click();
  await expect(sentence).toHaveText(copy.home.toy.open);
  // and it always gets to an end, from where it can start again
  for (let i = 0; i < 12 && (await words.count()); i++) await words.first().click();
  await expect(toy.locator(".ended")).toBeVisible();
  await toy.getByRole("button", { name: copy.home.toy.again }).click();
  await expect(sentence).toHaveText(copy.home.toy.open);
});

test("courses: the ones that are ready, the ones that are planned, and which to take for what", async ({ page }) => {
  await page.goto("/learn");
  const rows = page.locator(".courses > li");
  await expect(rows).toHaveCount(courses.length);
  for (const [i, c] of [...open, ...planned].entries()) {
    await expect(rows.nth(i).getByRole("heading")).toHaveText(c.title);
    const says = !ready(c) ? copy.library.plan : ready(c) === total(c) ? copy.library.all : copy.library.ready;
    await expect(rows.nth(i).locator(".fact")).toHaveText(fill(says, { ready: ready(c), total: total(c) }));
  }
  const ways = page.locator(".ways > div");
  await expect(ways).toHaveCount(library.goals.length);
  for (const [i, g] of library.goals.entries()) {
    const hrefs = await ways.nth(i).getByRole("link").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(hrefs).toEqual(g.courses.filter((c) => courses.some((x) => x.slug === c)).map((c) => `/learn/${c}`));
  }
});

test("a course in the archive says so, stays out of search engines, and can still be read", async ({ page }) => {
  test.skip(!archived.length, "nothing is in the archive");
  const c = archived[0];
  expect((await page.goto(`/learn/${c.slug}`))?.status()).toBe(200);
  await expect(page.getByText(copy.course.archived)).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const rows = page.locator(".toc-rows > li");
  await expect(rows).toHaveCount(ready(c)); // what was only planned isn't promised any more
  if (!ready(c)) return;
  await rows.first().getByRole("link").click();
  await expect(page.locator("article, main").first()).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("a course that's only planned says so, stays out of search engines and points to what's ready", async ({ page }) => {
  test.skip(!planned.length, "every course is open");
  const c = planned[0];
  const res = await page.goto(`/learn/${c.slug}`);
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(c.title);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText(copy.course.soon)).toBeVisible();
  const rows = page.locator(".toc-rows > li");
  await expect(rows).toHaveCount(total(c));
  await expect(rows.filter({ hasText: copy.course.planned })).toHaveCount(total(c));
  await expect(rows.locator("a")).toHaveCount(0);
  await page.getByRole("link", { name: copy.course.meanwhile }).click();
  await expect(page).not.toHaveURL(new RegExp(`/${c.slug}$`));
});
