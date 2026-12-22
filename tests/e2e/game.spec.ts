import { expect, test, type Page } from "@playwright/test";
import dig from "../../content/dig.json" with { type: "json" };
import game from "../../content/game.json" with { type: "json" };
import { NAMES } from "../../lib/dig/names";

// The three lessons you play, from the name box on the home page to the course page at the end. What they say comes from
// the same content files the pages are built from; what the AI writes is random, so the tests check the rules it plays
// by, never the letters.

const LESSON = "/learn/ai/counting-letters";
const LESSON_URL = new RegExp(`${LESSON}$`);
/** the game's own headline, which changes as you play. The page's h1 is the lesson's name, and stays */
const title = (page: Page) => page.locator(".st-title");
const press = (page: Page, name: string) => page.locator(".stage").getByRole("button", { name, exact: true }).click();

test("the game: a name goes in, three fixes, and you come out as four dinosaurs", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".ask input").fill("Sam Lee");
  await page.getByRole("button", { name: dig.home.try.go }).click();
  await expect(page).toHaveURL(LESSON_URL);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Teach an AI which letters to use");
  await expect(title(page)).toHaveText(game.born.title);
  await expect(page.locator(".st-name")).toHaveAttribute("aria-label", /^Sam[a-z]+$/); // the first name only
  await expect(page.locator(".site-bar nav")).toBeHidden();
  await press(page, game.born.next);

  // 1: which letters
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
  await page.waitForTimeout(700); // and it stays there
  await expect(page.locator("#notes h2").first()).toBeInViewport();
  await expect(page.locator("#notes").getByRole("heading", { name: dig.lesson.sources })).toHaveCount(1);
});

for (const name of ["Søren", "さくら", "محمد", "O’Neil"])
  test(`the game takes any name: ${name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(LESSON);
    await expect(page.locator(".st-text")).toContainText(game.example.name.replace(/^./, (c) => c.toUpperCase()));
    // an empty box asks for a name instead of making one up
    await press(page, game.home.go);
    await expect(page.locator(".st-text")).toHaveText(game.home.empty);
    await expect(page.locator(".ask input")).toBeFocused();
    await page.locator(".ask input").fill(name);
    await press(page, game.home.go);
    await expect(title(page)).toHaveText(game.born.title);
    await expect(page.locator(".st-name")).toHaveAttribute("aria-label", new RegExp(`^${name}`, "i"));
    expect(errors).toEqual([]);
  });

for (const from of ["/", LESSON])
  test(`a name put in before the code has loaded still hatches, from ${from}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // hold every script back until the button has been pressed
    let let_go = () => {};
    const held = new Promise<void>((r) => (let_go = r));
    await page.route(/\/_next\/static\/.*\.js/, async (r) => (await held, r.continue()));
    await page.goto(from, { waitUntil: "commit" });
    await page.locator(".ask input").fill("Nadia");
    await page.locator(".ask button").click();
    await expect(page).toHaveURL(new RegExp(`${from}$`)); // the form wasn't sent
    let_go();
    await expect(title(page)).toHaveText(game.born.title);
    await expect(page).toHaveURL(LESSON_URL);
    await expect(page.locator(".st-name")).toHaveAttribute("aria-label", /^Nadia[a-z]+$/);
  });

test("a lesson: going down to the notes before the game has loaded isn't undone when it arrives", async ({ page }) => {
  let let_go = () => {};
  const held = new Promise<void>((r) => (let_go = r));
  await page.route(/\/_next\/static\/.*\.js/, async (r) => (await held, r.continue()));
  await page.goto("/learn/ai/how-far-back", { waitUntil: "commit" });
  await page.getByRole("link", { name: game.notes.skip }).click();
  await expect(page.locator("#notes h2").first()).toBeInViewport();
  let_go();
  await expect(page.locator(".st-mem")).toBeVisible(); // the game is here
  await expect(page.locator("#notes h2").first()).toBeInViewport();
});

test("lesson 3: the AI uses as much memory as you gave it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the same code at every size");
  test.setTimeout(60_000);
  await page.addInitScript(() => localStorage.setItem("cte:dino", JSON.stringify({ name: "sambcdfg", from: 3, who: "sam" })));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/ai/how-far-back");
  await page.getByRole("slider").fill("4");
  await press(page, game.memory.use.replace("{n}", "4"));
  const names = NAMES.join(" ");
  // looking four back, every run of five letters it adds is in some real name. Looking three back, about one name in
  // four has a run that isn't, so a dozen in a row settles it
  for (let i = 0; i < 12; i++) {
    await expect(title(page)).toHaveText(game.memory.there);
    const wrote = (await page.locator(".st-name").getAttribute("aria-label"))!.toLowerCase();
    expect(wrote).toMatch(/^sam/);
    for (let at = 3; at + 5 <= wrote.length; at++) expect(names, `${wrote} has a run of letters no dinosaur has`).toContain(wrote.slice(at, at + 5));
    await press(page, game.again);
    await expect(title(page)).toHaveText(game.wait);
  }
});

test("your name never leaves the browser", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url() + (r.postData() ?? "")));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".ask input").fill("Zebedee");
  await page.getByRole("button", { name: dig.home.try.go }).click();
  await expect(title(page)).toHaveText(game.born.title);
  expect(sent.filter((s) => /zebedee/i.test(s))).toEqual([]);
});

test("lesson 3: the dinosaurs are there to look at in a short window", async ({ page, isMobile }) => {
  test.skip(isMobile, "sets its own window");
  await page.emulateMedia({ reducedMotion: "reduce" });
  // the animals are made up at random, and now and then one is born flat: the same ones every time, so luck has no say
  await page.addInitScript(() => {
    let n = 7;
    Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
  });
  for (const [width, height] of [[1366, 650], [1024, 640], [1280, 720], [1440, 900], [375, 640], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/learn/ai/how-far-back");
    await expect(page.locator(".st-mem")).toBeVisible();
    // how tall the shortest one stands: in each column of the sand, the longest unbroken run of rows with an outline in it
    const shortest = () =>
      page.locator(".st-land").evaluate((cv: HTMLCanvasElement) => {
        const say = document.querySelector(".st-say")!.getBoundingClientRect().bottom, k = cv.width / cv.clientWidth, W = cv.width;
        const top = Math.round((say + 4) * k), H = Math.round((cv.clientHeight - 230) * k) - top, d = cv.getContext("2d")!.getImageData(0, top, W, H).data;
        const cols = cv.clientWidth > 800 ? 4 : 2;
        const tallest = Array.from({ length: cols }, (_, c) => {
          let best = 0, run = 0;
          for (let y = 0; y < H; y++) {
            let ink = false;
            for (let x = Math.floor((W * c) / cols); x < (W * (c + 1)) / cols && !ink; x++) {
              const i = (y * W + x) * 4;
              ink = d[i] < 90 && d[i + 1] < 90 && d[i + 2] < 90;
            }
            run = ink ? run + 1 : 0;
            best = Math.max(best, run);
          }
          return best / k;
        });
        return Math.min(...tallest);
      });
    // squashed ones came out at 13 to 40 pixels
    await expect.poll(shortest, { message: `${width}x${height}: too small to look at` }).toBeGreaterThan(width > 800 ? 60 : 45);
  }
});

test("every animal is coloured in all the way down, whatever its size", async ({ page }) => {
  // the colour is painted on a sheet of its own, then copied over the ink: the sheet has to be as big as the copy
  await page.addInitScript(() => {
    const w = window as unknown as { copies: number; short: string[] };
    w.copies = 0;
    w.short = [];
    const draw = CanvasRenderingContext2D.prototype.drawImage as (...a: unknown[]) => void;
    CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...a: unknown[]) {
      const [sheet, , , wide, tall] = a as [HTMLCanvasElement, number, number, number, number];
      if (a.length === 9 && sheet instanceof HTMLCanvasElement) {
        w.copies++;
        if (sheet.width < wide || sheet.height < tall) w.short.push(`${wide}x${tall} from ${sheet.width}x${sheet.height}`);
      }
      return draw.apply(this, a);
    } as typeof CanvasRenderingContext2D.prototype.drawImage;
  });
  for (const path of ["/", "/about", "/learn", "/learn/ai"]) {
    await page.goto(path);
    await expect.poll(() => page.evaluate(() => (window as unknown as { copies: number }).copies), { message: `${path} drew nobody` }).toBeGreaterThan(0);
    expect(await page.evaluate(() => (window as unknown as { short: string[] }).short), path).toEqual([]);
  }
});

test("on a phone, a lesson you read still has search and light or dark", async ({ page, isMobile }) => {
  test.skip(!isMobile, "wide screens have them at the top");
  await page.goto("/learn/ai/tokens");
  await page.locator(".rd-bar .rd-menu").click();
  const tools = page.locator(".rd-toc .phone");
  await tools.getByRole("button", { name: "Dark" }).click();
  await expect(tools.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("dark");
  await tools.getByRole("button", { name: "Search the site" }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
});

test("the bar over a lesson stays on one line", async ({ page, isMobile }) => {
  test.skip(!isMobile, "sets its own width");
  for (const width of [320, 360, 375, 414]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/learn/ai/how-far-back");
    for (const part of [".fix", ".skip"]) {
      const lines = await page.locator(`.site-bar ${part}`).evaluate((e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        return new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size;
      });
      expect(lines, `${part} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});
