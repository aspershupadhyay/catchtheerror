import { expect, test, type Page } from "@playwright/test";
import { courses, lessons } from "../../content/snapshot.json" with { type: "json" };

// The lesson page (components/reader): the title and then the lesson, the three layouts, the bar that stays while you read, the
// settings, the section arrows, the part of the course beside it, the ruler, the definitions, the saved choices, the sounds,
// and no footer.

const LESSON = "/learn/ai/softmax";
const reader = (page: Page) => page.locator(".rd");

test("reader: the title, one line, and then the lesson's own first words", async ({ page }) => {
  await page.goto(LESSON);
  const head = page.locator(".rd-head");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(lessons.softmax.title);
  await expect(head.locator(".sub")).toHaveText(lessons.softmax.line);
  await expect(page.locator(".rd-article > *").first()).toHaveJSProperty("tagName", "P");
  await expect(page.locator("footer")).toHaveCount(0);
  // every lesson says when it was last put right
  await expect(page.locator(".rd-end")).toContainText(/Updated \d+ \w+ 20\d\d\./);
  await head.getByRole("link").click();
  await expect(page).toHaveURL(/\/learn\/ai#part-\d+$/);
});

test("reader: the lesson's picture opens large over a blurred page, and closes again", async ({ page }) => {
  await page.goto(LESSON);
  const picture = page.getByRole("button", { name: `Open the picture: ${lessons.softmax.title}` });
  await expect(page.locator(".rd-fig figcaption")).toHaveText(lessons.softmax.picture);
  const small = (await page.locator(".rd-fig svg").boundingBox())!.width;
  await picture.click();
  const big = page.locator("dialog[open]");
  await expect(big).toContainText(lessons.softmax.picture);
  await expect.poll(async () => (await big.locator("svg.sketch").boundingBox())!.width).toBeGreaterThanOrEqual(small);
  expect(await big.evaluate((el) => getComputedStyle(el, "::backdrop").backdropFilter)).toContain("blur");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(picture).toBeFocused();
});

test("reader: the lesson's own words are at its end, each with its meaning", async ({ page }) => {
  await page.goto(LESSON);
  const words = page.locator(".rd-words");
  await expect(words.getByRole("heading", { level: 2 })).toHaveText("Words");
  await expect(words.locator("dt")).toHaveCount(lessons.softmax.words.length);
  for (const d of await words.locator("dd").allTextContents()) expect(d.length).toBeGreaterThan(20);
  // a word's number in the text is its place in that list, in any lesson
  for (const path of [LESSON, "/learn/ai/tokens", "/learn/ai/mixture-of-experts"]) {
    await page.goto(path);
    const list = (await words.locator("dt").allTextContents()).map((x) => x.trim());
    const text = await page.locator(".rd-article dfn[data-n]").evaluateAll((all) => all.map((e) => [(e as HTMLElement).dataset.n, (e as HTMLElement).dataset.t]));
    expect(text.length, path).toBeGreaterThan(0);
    for (const [n, term] of text) expect(list[Number(n) - 1], `${path}: number ${n}`).toBe(term);
  }
});

test("reader: a problem to work out keeps its answer to itself until you ask", async ({ page }) => {
  await page.goto("/learn/ai/derivatives");
  const first = page.locator(".try").first();
  await expect(first.locator("details > div")).toBeHidden();
  await first.getByText("Show the answer").click();
  await expect(first.locator("details > div")).toBeVisible();
  await expect(first.getByText("Hide the answer")).toBeVisible();
});

for (const [name, path, links] of [
  ["the course beside a lesson", LESSON, ".rail ol [data-peek]"],
  ["the course page", "/learn/ai", ".toc-rows [data-peek]"],
] as const)
  test(`${name}: resting on a lesson shows its picture after a moment, and moving on swaps it at once`, async ({ page, isMobile }) => {
    test.skip(isMobile, "for a mouse");
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto(path);
    const row = page.locator(links);
    const card = page.locator(".peek");
    // how long after the mouse arrives the card comes up, measured in the page
    const after = async (i: number) => {
      await page.evaluate(() => {
        const w = window as unknown as { came: number; from: number };
        w.came = 0;
        w.from = 0;
        const was = document.querySelector(".peek figcaption")?.textContent;
        addEventListener("pointerover", () => (w.from ||= performance.now()), { once: true });
        const watch = () => {
          const now = document.querySelector(".peek figcaption")?.textContent;
          if (now && now !== was) w.came = performance.now();
          else requestAnimationFrame(watch);
        };
        requestAnimationFrame(watch);
      });
      await row.nth(i).hover();
      await expect(card.locator("figcaption")).toHaveText((await row.nth(i).getAttribute("data-name"))!);
      await page.waitForFunction(() => (window as unknown as { came: number }).came > 0); // the page notes the time on its next frame
      return page.evaluate(() => (window as unknown as { came: number; from: number }).came - (window as unknown as { from: number }).from);
    };
    await row.nth(1).scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
    const first = await after(1);
    expect(first).toBeGreaterThanOrEqual(930);
    expect(first).toBeLessThan(1900);
    await expect(card.locator("svg path").first()).toBeAttached();
    expect(await after(2), "straight on to the next one").toBeLessThan(700);
    await page.mouse.move(2, 2);
    await expect(card).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await after(3), "it waits again after you've left").toBeGreaterThanOrEqual(930);
  });

test("reader: the three layouts", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes the window itself");
  const toc = page.locator(".rd-toc");
  // 1024px and up: the course | lesson | ruler, side by side
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await expect(toc).toBeVisible();
  await expect(page.locator(".rd-bar .rd-menu")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(page.locator(".rd-ruler")).toBeVisible();
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  await page.evaluate(() => scrollTo(0, 0));
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1023px: the course becomes a drawer
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(toc).toBeHidden();
  await page.locator(".rd-bar .rd-menu").click();
  await expect(toc).toBeVisible();
  await page.mouse.click(860, 500); // the veil
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
  // under 640px: the ruler hides behind the dock's section list
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".rd-ruler")).toBeHidden();
  await expect(page.locator(".rd-bar .rd-menu")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("reader: a section tick jumps to its heading", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  await page.evaluate(() => scrollTo(0, 1400));
  if (isMobile) {
    await page.locator(".rd-dock").getByRole("button", { name: "Sections" }).click();
  }
  const tick = page.locator(".rd-ruler button.h2").nth(1);
  const name = (await tick.textContent())!;
  await tick.click();
  const heading = page.getByRole("heading", { level: 2, name });
  await expect.poll(async () => Math.round((await heading.boundingBox())!.y)).toBeLessThan(120);
  await expect(reader(page)).not.toHaveClass(/\bsecs\b/);
  // the marker follows the reading position
  await expect.poll(() => page.locator(".rd-now").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f)).toBeGreaterThan(0);
});

test("reader: a tap on a word opens its meaning and leaves it open, until you tap somewhere else", async ({ page, isMobile }) => {
  test.skip(!isMobile, "for a finger");
  await page.goto("/learn/ai/tokens");
  const words = page.locator(".rd-article dfn");
  const note = page.locator("#rd-note");
  for (const [i, says] of [[0, "Token - "], [1, "Unicode - "]] as const) {
    await words.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await words.nth(i).tap();
    await page.waitForTimeout(400);
    await expect(note).toHaveClass(/\bon\b/);
    await expect(note).toContainText(says);
  }
  await page.locator(".rd-article > p").nth(3).tap();
  await expect(note).not.toHaveClass(/\bon\b/);
});

test("reader: a word with a definition, explained beside it", async ({ page }) => {
  await page.goto(LESSON);
  const word = page.locator("dfn", { hasText: "logit" }).first();
  await word.scrollIntoViewIfNeeded();
  await word.click();
  const note = page.locator("#rd-note");
  await expect(note).toHaveClass(/\bon\b/);
  await expect(note).toContainText("Logit - ");
  await expect(note).toContainText("raw score for one option");
  await expect(word).toHaveAttribute("aria-describedby", "rd-note");
  await page.keyboard.press("Escape");
  await expect(note).not.toHaveClass(/\bon\b/);
});

test("reader: the same lesson as plain text, for a machine or a notebook", async ({ page }) => {
  await page.goto(LESSON);
  const md = await page.request.get((await page.locator('link[type="text/markdown"]').getAttribute("href"))!.replace(/^https:\/\/[^/]+/, ""));
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain(lessons.softmax.answer);
});

/** counts every note the page makes from now on */
async function countNotes(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { made: number }).made = 0;
    const Real = AudioContext;
    window.AudioContext = class extends Real {
      createOscillator() {
        (window as unknown as { made: number }).made++;
        return super.createOscillator();
      }
    };
  });
  return () => page.evaluate(() => (window as unknown as { made: number }).made);
}

test("reader: sound off is off, even in a browser that won't let a page save anything", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const notes = await countNotes(page);
  await page.goto("/learn/ai/tensor-puzzles");
  const bar = page.locator(".rd-bar");
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Mute sounds" }).click();
  const before = await notes();
  await page.locator(".rd-article .fig button").first().click();
  expect(await notes()).toBe(before);
});

test("reader: nothing makes a sound until something is tapped, and never for a scroll", async ({ page }) => {
  const notes = await countNotes(page);
  await page.goto("/learn/ai/derivatives");
  await page.mouse.click(5, 5);
  await page.evaluate(async () => {
    for (let y = 0; y < 2400; y += 400) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 450));
    }
  });
  expect(await notes()).toBe(0);
  await page.goto("/learn/ai/tensor-puzzles");
  const button = page.locator(".rd-article .fig button").first();
  await button.click();
  expect(await notes()).toBeGreaterThan(0);
});

test("reader: the course rail marks the lesson you're on, and leads to the others", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) await page.locator(".rd-bar .rd-menu").click();
  const rail = page.getByRole("navigation", { name: "Course" });
  await expect(rail).toBeVisible();
  await expect(rail.locator(".up")).toHaveAttribute("href", "/learn/ai");
  await expect(rail.locator('[aria-current="page"]')).toHaveText(lessons.softmax.title);
  // only the part you're in, with the next one under it: a list of a hundred lessons isn't a map
  const part = courses.ai.modules.find((m) => (m.lessons as unknown[]).includes("softmax"))!;
  await expect(rail.locator(".part")).toHaveText(part.title);
  await expect(rail.locator("ol > li")).toHaveCount(part.lessons.length);
  await expect(rail.locator(".after")).toHaveAttribute("href", /^\/learn\/ai#part-\d+$/);
  // and it reads as a list: every name has room to be a line or two of words
  for (const box of await rail.locator("ol > li").evaluateAll((all) => all.map((e) => ({ name: e.textContent, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })))) {
    expect(box.w, `room for "${box.name}"`).toBeGreaterThan(110);
    expect(box.h, `"${box.name}" on a line or two`).toBeLessThan(80);
  }
  await rail.getByRole("link", { name: "Loss", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/ai\/loss$/);
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
});

test("reader: once the title has gone, the lesson's own bar stays at the top", async ({ page }) => {
  await page.goto(LESSON);
  const top = page.locator(".rd-top");
  await expect(top).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(top).toBeVisible();
  await expect(top.locator(".rd-top-c")).toHaveText(lessons.softmax.title);
  await expect(top.getByRole("link", { name: /home$/, includeHidden: true })).toHaveAttribute("href", "/");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(top).toBeHidden();
});

test("reader: the settings gear opens reading mode, sound and text size, and they're remembered", async ({ page }) => {
  await page.goto(LESSON);
  const rd = reader(page);
  const bar = page.locator(".rd-bar");
  const body = () =>
    page
      .locator(".rd-article > p")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const start = await body();
  await expect(bar.getByRole("button", { name: "Larger text" })).toBeHidden();
  await bar.getByRole("button", { name: "Settings" }).click();
  await expect(bar.getByRole("button", { name: "Close settings" })).toHaveAttribute("aria-expanded", "true");
  await bar.getByRole("button", { name: "Larger text" }).click();
  await expect(rd).toHaveAttribute("data-size", "2");
  expect(await body()).toBeGreaterThan(start);
  await bar.getByRole("button", { name: "Mute sounds" }).click();
  await expect(rd).toHaveClass(/\bmute\b/);
  await page.reload();
  await expect(rd).toHaveAttribute("data-size", "2");
  await expect(rd).toHaveClass(/\bmute\b/);
  // reading mode hides the course and the ruler; Escape leaves it and closes the tools
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Enter reading mode" }).click();
  await expect(rd).toHaveClass(/\bread\b/);
  await page.keyboard.press("Escape");
  await expect(rd).not.toHaveClass(/\bread\b/);
  await expect(bar.getByRole("button", { name: "Settings" })).toHaveAttribute("aria-expanded", "false");
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Reset text size" }).click();
  await expect(rd).toHaveAttribute("data-size", "1");
});

test("reader: the arrows step through the sections, back to the top", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  await page.evaluate(() => scrollTo(0, 900));
  // the lesson's own bar has the arrows; on a phone, the dock does
  const bar = page.locator(isMobile ? ".rd-dock" : ".rd-top");
  const heads = page.locator(".rd-article h2");
  const top = (i: number) => heads.nth(i).evaluate((el) => Math.round(el.getBoundingClientRect().top));
  await expect(bar).toBeVisible();
  await page.evaluate(() => scrollTo(0, document.querySelector(".rd-article h2")!.getBoundingClientRect().top + scrollY - 60));
  await bar.getByRole("button", { name: "Next section" }).click();
  await expect.poll(() => top(1)).toBeLessThan(160);
  await bar.getByRole("button", { name: "Previous section" }).click();
  await expect.poll(() => top(0)).toBeGreaterThan(0);
  await bar.getByRole("button", { name: "Previous section" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  // pressed faster than the page can glide, none of them is lost
  const next = bar.getByRole("button", { name: "Next section" });
  await page.evaluate(() => scrollTo(0, document.querySelector(".rd-article h2")!.getBoundingClientRect().top + scrollY - 60));
  await expect(next).toBeEnabled();
  await page.waitForTimeout(300);
  await next.evaluate((el: HTMLElement) => (el.click(), el.click()));
  await expect.poll(() => top(2)).toBeLessThan(160);
  expect(await top(2)).toBeGreaterThan(0);
});

test("reader: on a phone, the dock steps through the sections", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the dock is for phones");
  await page.goto(LESSON);
  const dock = page.locator(".rd-dock");
  await expect(dock).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(dock).toBeVisible();
  const label = dock.getByRole("button", { name: "Sections" });
  const before = await label.textContent();
  await dock.getByRole("button", { name: "Next section" }).click();
  await expect.poll(() => label.textContent()).not.toBe(before);
  await expect(label).toHaveText(/Section \d+ of \d+/);
});

test("reader: reaching the end marks the lesson read, and leads on", async ({ page }) => {
  await page.goto("/learn/web/url-to-page");
  const next = page.locator(".rd-end > a");
  await expect(next).toContainText("HTTP");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => localStorage.getItem("cte:done") ?? "")).toContain("url-to-page");
  await next.click();
  await expect(page).toHaveURL(/\/learn\/web\/http-basics$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("HTTP");
});
