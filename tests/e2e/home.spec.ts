import { expect, test, type Page } from "@playwright/test";
import dig from "../../content/dig.json" with { type: "json" };
import game from "../../content/game.json" with { type: "json" };
import plan from "../../content/courses/ai.json" with { type: "json" };

// The home page and the game that starts on it. What it says comes from the same content files the page is built from;
// what the AI writes is random, so the tests check the rules it plays by, never the letters.

const title = (page: Page) => page.getByRole("heading", { level: 1 });
const press = (page: Page, name: string) => page.locator(".stage").getByRole("button", { name, exact: true }).click();
const down = plan.modules.filter((m) => !("side" in m && m.side));

test("home: says it's about AI before you play, and shows what the AI does to a name", async ({ page }) => {
  await page.goto("/");
  await expect(title(page)).toHaveText(game.home.title);
  await expect(page.locator(".st-text")).toContainText("ChatGPT");
  await expect(page.locator(".st-name")).toHaveAttribute("aria-label", new RegExp(`^${game.example.name}[a-z]+$`));
  // an empty box asks for a name instead of making one up
  await press(page, game.home.go);
  await expect(page.locator(".st-text")).toHaveText(game.home.empty);
  await expect(page.getByLabel(game.field).first()).toBeFocused();
});

test("the game: a name goes in, three fixes, and you come out as four dinosaurs", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".ask input").fill("Sam Lee");
  await press(page, game.home.go);
  await expect(title(page)).toHaveText(game.born.title);
  await expect(page.locator(".st-name")).toHaveAttribute("aria-label", /^Sam[a-z]+$/); // the first name only
  await expect(page.locator(".site-bar nav")).toBeHidden();
  await press(page, game.born.next);

  // 1: which letters
  await expect(page).toHaveURL(/\/learn\/ai\/counting-letters$/);
  await expect(title(page)).toHaveText(game.letters.title);
  await expect(page.locator(".site-bar")).toContainText(game.letters.where);
  await page.locator(".st-blocks button").filter({ hasText: /^s$/i }).click();
  await page.locator(".st-act button").click(); // feed it
  await expect(title(page)).toHaveText("It’s A.");
  await expect(page.locator(".st-text")).toHaveText(game.letters.saidS.replace("{place}", "second"));
  await press(page, game.letters.hatch);
  await expect(title(page)).toHaveText(game.letters.better);
  await press(page, game.letters.next);

  // 2: in which order
  await expect(page).toHaveURL(/\/learn\/ai\/what-comes-next$/);
  await expect(page.locator(".st-text")).toContainText("M"); // your name ends in M
  await page.locator(".st-blocks button").filter({ hasText: /^a$/i }).click();
  await expect(title(page)).toHaveText(/^(Yes, |It’s usually )/);
  await press(page, game.order.blocks);
  await press(page, game.order.try);
  await expect(title(page)).toHaveText(game.order.nearly);
  await press(page, game.order.next);

  // 3: how far back. Too far is copying, and it won't have it
  await expect(page).toHaveURL(/\/learn\/ai\/how-far-back$/);
  const back = page.getByRole("slider");
  await back.fill("8");
  await expect(title(page)).toHaveText(game.memory.all[0]);
  await press(page, game.memory.use.replace("{n}", "8"));
  await expect(title(page)).toHaveText(game.memory.useMany[0]);
  await back.fill("3");
  await press(page, game.memory.use.replace("{n}", "3"));
  await expect(title(page)).toHaveText(game.memory.there);
  await press(page, game.memory.next);
  await expect(title(page)).toHaveText(game.end.title);

  // every fix is a lesson done, and the course knows you
  const done = JSON.parse((await page.evaluate(() => localStorage.getItem("cte:done")))!);
  expect(done).toEqual(expect.arrayContaining(["counting-letters", "what-comes-next", "how-far-back"]));
  await press(page, game.end.under);
  await expect(page).toHaveURL(/\/learn\/ai#layer-2$/);
  await expect(page.locator("#layer-1 figcaption")).toHaveText(/^Sam[a-z]+\. You dug up all of it\.$/);
});

test("the game: a lesson opened on its own still has a name to work with, and its notes are one tap away", async ({ page }) => {
  await page.goto("/learn/ai/how-far-back");
  await expect(title(page)).toHaveText(game.memory.title);
  await page.getByRole("link", { name: game.notes.skip }).click();
  await expect(page.locator("#notes h2").first()).toBeInViewport();
  await expect(page.locator("#notes").getByRole("heading", { name: dig.lesson.sources })).toHaveCount(1);
});

for (const name of ["Søren", "さくら", "محمد", "O’Neil"])
  test(`the game takes any name: ${name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator(".ask input").fill(name);
    await press(page, game.home.go);
    await expect(title(page)).toHaveText(game.born.title);
    await expect(page.locator(".st-name")).toHaveAttribute("aria-label", new RegExp(`^${name}`, "i"));
    expect(errors).toEqual([]);
  });

test("a name put in before the game has loaded still hatches", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // hold every script back until the button has been pressed
  let let_go = () => {};
  const held = new Promise<void>((r) => (let_go = r));
  await page.route(/\/_next\/static\/.*\.js/, async (r) => (await held, r.continue()));
  await page.goto("/", { waitUntil: "commit" });
  await page.locator(".ask input").fill("Nadia");
  await press(page, game.home.go);
  await expect(page).toHaveURL(/\/$/); // the form wasn't sent
  let_go();
  await expect(title(page)).toHaveText(game.born.title);
  await expect(page.locator(".st-name")).toHaveAttribute("aria-label", /^Nadia[a-z]+$/);
});

test("your name never leaves the browser", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url() + (r.postData() ?? "")));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".ask input").fill("Zebedee");
  await press(page, game.home.go);
  await expect(title(page)).toHaveText(game.born.title);
  expect(sent.filter((s) => /zebedee/i.test(s))).toEqual([]);
});

test("the way down: every layer is listed, and one opens at a time", async ({ page }) => {
  await page.goto("/");
  const layers = page.locator(".core > li");
  await expect(layers).toHaveCount(down.length);
  const name = (i: number) => layers.nth(i).getByRole("button");
  await expect(name(0)).toHaveAttribute("aria-expanded", "true");
  await expect(name(3)).toHaveText(down[3].title);
  await name(3).click();
  await expect(name(3)).toHaveAttribute("aria-expanded", "true");
  await expect(name(0)).toHaveAttribute("aria-expanded", "false");
  await layers.nth(3).getByRole("link", { name: dig.home.see.replace("{n}", String(down[3].lessons.length)) }).click();
  await expect(page).toHaveURL(/\/learn\/ai#layer-\d+$/);
  await expect(page.getByRole("heading", { name: down[3].title })).toBeInViewport();
});
