import { expect, test } from "@playwright/test";
import dig from "../../content/dig.json" with { type: "json" };
import library from "../../content/library.json" with { type: "json" };
import snapshot from "../../content/snapshot.json" with { type: "json" };
import { fill } from "../../lib/dig/words";

// The home page and the courses page: what this is, what there is to learn, and what's ready. Checked against the
// content files, so a new course, field or goal needs nothing changed here.

type Course = { slug: string; title: string; field: string; tagline: string; modules: { lessons: unknown[] }[] };
const courses = library.courses.map((s) => (snapshot.courses as unknown as Record<string, Course>)[s]);
const ready = (c: Course) => c.modules.flatMap((m) => m.lessons).filter((l) => typeof l === "string").length;
const open = courses.filter(ready);
const planned = courses.filter((c) => !ready(c));

test("home: says what you'll learn, and the first button is the courses", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(dig.home.title);
  await page.getByRole("link", { name: dig.home.go, exact: true }).click();
  await expect(page.locator("#courses-h")).toBeInViewport();
});

test("home: every course is there, with what's ready and what isn't", async ({ page }) => {
  await page.goto("/");
  const bands = page.locator(".course");
  await expect(bands).toHaveCount(open.length);
  for (const [i, c] of open.entries()) {
    await expect(bands.nth(i).getByRole("heading")).toHaveText(c.title);
    // a finished course says so, and only an unfinished one marks which lessons are ready
    const total = c.modules.flatMap((m) => m.lessons).length;
    const whole = ready(c) === total;
    await expect(bands.nth(i).locator("figcaption")).toHaveText(fill(whole ? dig.library.all : dig.library.ready, { ready: ready(c), total }));
    await expect(bands.nth(i).locator(".strip b")).toHaveCount(whole ? 0 : ready(c));
    await expect(bands.nth(i).getByRole("link", { name: new RegExp(`^${dig.library.go}`) })).toHaveAttribute("href", `/learn/${c.slug}`);
  }
  const rows = page.locator(".soon .rows > li");
  await expect(rows).toHaveCount(planned.length);
  for (const [i, c] of planned.entries()) await expect(rows.nth(i)).toContainText(c.title);
});

test("home: each goal lists its courses in order, and they open", async ({ page }) => {
  await page.goto("/");
  const goals = page.locator(".goals > li");
  await expect(goals).toHaveCount(library.goals.length);
  for (const [i, g] of library.goals.entries()) {
    await expect(goals.nth(i).getByRole("heading")).toHaveText(g.title);
    const hrefs = await goals.nth(i).getByRole("link").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(hrefs).toEqual(g.courses.map((c) => `/learn/${c}`));
  }
  await goals.first().getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(courses.find((c) => c.slug === library.goals[0].courses[0])!.title);
});

test("home: a lesson's guess can be tried right there", async ({ page }) => {
  await page.goto("/");
  const guess = page.locator(".sample .guess");
  await guess.getByRole("slider").fill("70");
  await expect(guess.locator(".big")).toContainText("70");
  await guess.getByRole("button").click();
  await expect(guess.locator(".big")).toContainText("36");
  await expect(guess.getByRole("slider")).toBeDisabled();
  await page.getByRole("link", { name: dig.home.whole }).click();
  await expect(page).toHaveURL(new RegExp(`/${dig.home.sample}$`));
});

test("courses: every field with its courses under it, open ones first", async ({ page }) => {
  await page.goto("/learn");
  const fields = page.locator(".subject");
  const used = library.fields.filter((f) => courses.some((c) => c.field === f.slug));
  await expect(fields).toHaveCount(used.length);
  for (const [i, f] of used.entries()) {
    await expect(fields.nth(i).getByRole("heading", { level: 2 })).toHaveText(f.title);
    await expect(fields.nth(i).getByRole("heading", { level: 3 })).toHaveCount(courses.filter((c) => c.field === f.slug).length);
  }
  await page.getByRole("navigation", { name: dig.library.jump }).getByRole("link", { name: used.at(-1)!.title }).click();
  await expect(fields.last().getByRole("heading", { level: 2 })).toBeInViewport();
});

test("a course that's only planned says so, stays out of search engines and points to one that's ready", async ({ page }) => {
  test.skip(!planned.length, "every course is open");
  const c = planned[0];
  const res = await page.goto(`/learn/${c.slug}`);
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(c.title);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText(dig.course.soon)).toBeVisible();
  await expect(page.locator(".layer details li a")).toHaveCount(0);
  await page.getByRole("link", { name: dig.course.meanwhile }).click();
  await expect(page).not.toHaveURL(new RegExp(`/${c.slug}$`));
});
