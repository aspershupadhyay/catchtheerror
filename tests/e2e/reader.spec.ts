import { expect, test, type Page } from "./site";
import { courses, lessons } from "../../content/snapshot.json" with { type: "json" };

// The lesson page (components/reader): the title and then the lesson, the three layouts, the bar that stays while you read, the
// settings, the section arrows, the part of the course beside it, the ruler, the definitions, the saved choices, the sounds,
// and no footer.

const LESSON = "/learn/deep-learning/softmax";
// one that still has the older kind of picture at the top, until it gets drawings of its own
const OLDER = "/learn/mlops/running-a-cluster";
const COURSE = LESSON.split("/")[2] as keyof typeof courses;
const reader = (page: Page) => page.locator(".rd");
/** the bar with the settings on it: along the top of the sheet on a wide window, over the title on a small one */
const barOf = (page: Page, isMobile: boolean) => page.locator(isMobile ? ".rd-bar" : ".rd-top");

test("reader: the title, one line, and then the lesson's own first words", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  const head = page.locator(".rd-head");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(lessons.softmax.title);
  await expect(head.locator(".sub")).toHaveText(lessons.softmax.line);
  await expect(page.locator(".rd-article > *").first()).toHaveJSProperty("tagName", "P");
  await expect(page.locator("footer")).toHaveCount(0);
  // every lesson says when it was last put right
  await expect(page.locator(".rd-end")).toContainText(/Updated \d+ \w+ 20\d\d\./);
  await (isMobile ? head : page.locator(".rd-top-c")).getByRole("link").click();
  await expect(page).toHaveURL(/\/learn\/deep-learning#part-\d+$/);
});

// A picture opens the same way wherever it is: the lesson's own, a drawing in the text, a chart, or one you can play with.
for (const [what, path, which] of [
  ["an older lesson's picture", OLDER, ".rd-fig"],
  ["a drawing in the text", "/learn/ai/tokens", ".rd-article > .drawing"],
  ["a chart", "/learn/deep-learning/recurrent-networks", ".rd-article .fig:not(:has(button:not(.open), input))"],
  ["a chart you can play with", "/learn/maths/derivatives", ".rd-article .fig:has(input)"],
] as const)
  test(`reader: ${what} opens large over a blurred page, its words are typed under it, and it goes back`, async ({ page }) => {
    await page.goto(path);
    const picture = page.locator(which).first();
    const button = picture.locator("button.open");
    await button.scrollIntoViewIfNeeded();
    const place = await picture.evaluate((el) => ({ width: el.getBoundingClientRect().width, page: document.documentElement.scrollHeight }));
    await button.click();
    const big = page.locator("dialog[open]");
    const words = big.locator(".rd-cap");
    await expect(words).toHaveText(/^fig\. \d+ - .{12}/);
    // typed: the rest of the sentence is there, waiting, and then it isn't
    await expect(words).toHaveAttribute("data-typing", "");
    await expect(words).not.toHaveAttribute("data-typing", "", { timeout: 4000 });
    await expect(words.locator(".rest")).toHaveText("");
    await expect(big).toHaveAccessibleName(/^Figure \d+\. .{12}/);
    const [sheet, view] = [(await big.locator(".rd-open").boundingBox())!, page.viewportSize()!];
    expect(sheet.width / view.width).toBeGreaterThan(0.8);
    expect(sheet.height / view.height).toBeGreaterThan(0.6);
    expect(sheet.width).toBeGreaterThan(place.width);
    expect(await big.evaluate((el) => getComputedStyle(el, "::backdrop").backdropFilter)).toContain("blur");
    await expect(big.locator(".rd-open svg:visible").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(button).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(place.page);
    // and "Exit", for a hand
    await button.click();
    await page.waitForTimeout(600);
    await big.getByRole("button", { name: "Exit" }).click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

test("reader: a chart you can play with still plays when it's open, and comes back the way you left it", async ({ page }) => {
  await page.goto("/learn/maths/derivatives");
  const chart = page.locator(".rd-article .fig:has(input)").first();
  await expect(chart).toBeVisible();
  // from the drawing itself, not only from the corner
  await chart.locator(".plot, svg").last().click({ position: { x: 40, y: 40 } });
  const slider = page.locator("dialog[open] input[type=range]").first();
  const was = await slider.inputValue();
  await slider.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  const now = await slider.inputValue();
  expect(now).not.toBe(was);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(chart.locator("input[type=range]").first()).toHaveValue(now);
});

test("reader: Escape closes one thing at a time: the picture, and then reading mode", async ({ page, isMobile }) => {
  await page.goto(OLDER);
  const bar = barOf(page, isMobile);
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Enter reading mode" }).click();
  await page.locator(".rd-fig button.open").click();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(reader(page)).toHaveClass(/\bread\b/);
  await page.keyboard.press("Escape");
  await expect(reader(page)).not.toHaveClass(/\bread\b/);
});

test("reader: a chart you can play with is all on the sheet when it's open", async ({ page, isMobile }) => {
  for (const path of ["/learn/maths/derivatives", "/learn/computer-vision/convolutions", "/learn/deep-learning/learning-rate", "/learn/nlp/embeddings"]) {
    await page.goto(path);
    await page.locator(".rd-article .fig:has(button:not(.open), input) button.open").first().click();
    await page.waitForTimeout(600);
    const over = await page.locator(".rd-open").evaluate((s) => [s.scrollHeight - s.clientHeight, s.scrollWidth - s.clientWidth]);
    // a long one on a phone may still have to be scrolled, but never sideways
    expect(over[1], path).toBeLessThanOrEqual(0);
    if (!isMobile) expect(over[0], path).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  }
});

test("reader: every picture, chart and drawing in a lesson can be opened", async ({ page }) => {
  for (const path of ["/learn/ai/tokens", "/learn/maths/derivatives", "/learn/computer-vision/convolutions", "/learn/deep-learning/tensor-puzzles", "/learn/nlp/attention"]) {
    await page.goto(path);
    await expect(page.locator(".rd-article .fig").first()).toBeAttached({ timeout: 8000 }).catch(() => null);
    const shut = await page.locator(".drawing, .rd-fig, .rd-article .fig").evaluateAll((all) => all.filter((f) => !f.parentElement!.closest(".fig") && !f.querySelector("button.open")).map((f) => f.className));
    expect(shut, path).toEqual([]);
    // and each says which one it opens
    for (const name of await page.locator(".rd button.open").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label")))) expect(name, path).toMatch(/^Open the picture: .{6}/);
  }
});

test("reader: with less motion asked for, a picture is just there, words and all", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(OLDER);
  await page.locator(".rd-fig button.open").click();
  await expect(page.locator(".rd-cap")).toContainText(lessons["running-a-cluster"].picture.slice(0, 40), { timeout: 300 });
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0, { timeout: 300 });
});

test("reader: the lesson's own words are at its end, each with its meaning", async ({ page }) => {
  await page.goto(LESSON);
  const words = page.locator(".rd-words");
  await expect(words.getByRole("heading", { level: 2 })).toHaveText("Words");
  await expect(words.locator("dt")).toHaveCount(lessons.softmax.words.length);
  for (const d of await words.locator("dd").allTextContents()) expect(d.length).toBeGreaterThan(20);
  // a word's number in the text is its place in that list, in any lesson
  for (const path of [LESSON, "/learn/ai/tokens", "/learn/llms/mixture-of-experts"]) {
    await page.goto(path);
    const list = (await words.locator("dt").allTextContents()).map((x) => x.trim());
    const text = await page.locator(".rd-article dfn[data-n]").evaluateAll((all) => all.map((e) => [(e as HTMLElement).dataset.n, (e as HTMLElement).dataset.t]));
    expect(text.length, path).toBeGreaterThan(0);
    for (const [n, term] of text) expect(list[Number(n) - 1], `${path}: number ${n}`).toBe(term);
    // and the number is never alone at the start of a line, whatever the width
    for (const width of [320, 360, 390, 412, 700, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const split = await page.locator(".rd-article dfn [data-no]").evaluateAll((all) => all.filter((e) => e.getClientRects().length > 1).map((e) => e.textContent));
      expect(split, `${path} at ${width}px`).toEqual([]);
    }
  }
});

test("reader: a problem to work out keeps its answer to itself until you ask", async ({ page }) => {
  await page.goto("/learn/maths/derivatives");
  const first = page.locator(".try").first();
  await expect(first.locator("details > div")).toBeHidden();
  await first.getByText("Show the answer").click();
  await expect(first.locator("details > div")).toBeVisible();
  await expect(first.getByText("Hide the answer")).toBeVisible();
});

for (const [name, path, links] of [
  ["the course beside a lesson", LESSON, ".rail ul [data-peek]"],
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
    await expect(card.locator("p")).toHaveCSS("text-transform", "none"); // it's in the list, and doesn't look like a part of it
    // and nothing it's inside of cuts it off: these would, though the card says it's visible
    const cut = await card.evaluate((el) => {
      const out: string[] = [];
      for (let p = el.parentElement; p; p = p.parentElement) {
        const c = getComputedStyle(p);
        for (const [k, none] of [["maskImage", "none"], ["filter", "none"], ["transform", "none"], ["clipPath", "none"], ["contain", "none"]] as const) if (c[k] && c[k] !== none) out.push(`${p.className}: ${k} ${c[k]}`);
      }
      return out;
    });
    expect(cut).toEqual([]);
    expect(await after(2), "straight on to the next one").toBeLessThan(700);
    await page.mouse.move(2, 2);
    await expect(card).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await after(3), "it waits again after you've left").toBeGreaterThanOrEqual(930);
  });

test("reader: the three layouts", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes the window itself");
  const toc = page.locator(".rd-toc");
  // 1180px and up: the course | lesson | ruler, side by side, and the bar over the lesson is always there
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await expect(toc).toBeVisible();
  await expect(page.locator(".rd-ruler")).toBeVisible();
  await expect(page.locator(".rd-top")).toBeVisible();
  await expect(page.locator(".rd-bar")).toBeHidden();
  await expect(page.locator(".site-bar .logo")).toBeHidden();
  const t = (await toc.boundingBox())!;
  const a = (await page.locator(".rd-article").boundingBox())!;
  const r = (await page.locator(".rd-ruler").boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(a.x);
  expect(a.x + a.width).toBeLessThanOrEqual(r.x);
  // 640-1179px: the course becomes a drawer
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
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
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

/** the word that's explained is still a word in its line, not laid over the lesson, and its meaning is on the screen near it */
const expectStill = async (page: Page) => {
  const word = (await page.locator("dfn.open").boundingBox())!;
  expect(word.height).toBeLessThan(80);
  expect(word.width).toBeLessThan(400);
  const [note, view] = [(await page.locator("#rd-note").boundingBox())!, page.viewportSize()!];
  expect(note.x).toBeGreaterThanOrEqual(0);
  expect(note.x + note.width).toBeLessThanOrEqual(view.width);
  expect(note.y).toBeGreaterThanOrEqual(0);
  expect(note.y + note.height).toBeLessThanOrEqual(view.height);
  expect(Math.abs(note.y - word.y)).toBeLessThan(220);
  // beside the word or above or under it, never on it
  expect(note.x >= word.x + word.width || note.y >= word.y + word.height - 2 || note.y + note.height <= word.y + 2).toBe(true);
};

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
    await expectStill(page);
  }
  await page.locator(".rd-article > p").nth(3).tap();
  await expect(note).not.toHaveClass(/\bon\b/);
});

test("reader: pointing at a word explains it, at every width, and stops when you leave", async ({ page, isMobile }) => {
  test.skip(isMobile, "for a mouse");
  for (const width of [900, 1024, 1180, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/learn/ai/tokens");
    const word = page.locator(".rd-article dfn").first();
    await word.hover();
    await expect(page.locator("#rd-note")).toHaveClass(/\bon\b/);
    await expectStill(page);
    await page.mouse.move(4, 4);
    await expect(page.locator("#rd-note")).toBeHidden();
  }
});

test("reader: a word with a definition, explained beside it", async ({ page }) => {
  await page.goto(LESSON);
  const word = page.locator("dfn", { hasText: "logit" }).first();
  await word.scrollIntoViewIfNeeded();
  await word.click();
  const note = page.locator("#rd-note");
  await expect(note).toHaveClass(/\bon\b/);
  await expect(note).toContainText("Logit - ");
  await expectStill(page);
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

test("reader: opening a picture is a pop that goes up, and closing it one that goes down, unless sound is off", async ({ page, isMobile }) => {
  // every slide of a tone, as the browser is asked for it: where it starts and where it ends
  await page.addInitScript(() => {
    const w = window as unknown as { slides: [number, number][] };
    w.slides = [];
    const Real = AudioContext;
    window.AudioContext = class extends Real {
      createOscillator() {
        const o = super.createOscillator();
        const [set, ramp] = [o.frequency.setValueAtTime.bind(o.frequency), o.frequency.exponentialRampToValueAtTime.bind(o.frequency)];
        let from = 0;
        o.frequency.setValueAtTime = (v, t) => ((from = v), set(v, t));
        o.frequency.exponentialRampToValueAtTime = (v, t) => (w.slides.push([from, v]), ramp(v, t));
        return o;
      }
    };
  });
  const slides = () => page.evaluate(() => (window as unknown as { slides: [number, number][] }).slides.splice(0));
  await page.goto(OLDER);
  const picture = page.locator(".rd-fig button.open");
  await picture.click();
  const up = await slides();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  const down = await slides();
  expect(up.length).toBeGreaterThan(0);
  expect(down.length).toBeGreaterThan(0);
  for (const [from, to] of up) expect(to).toBeGreaterThan(from * 1.5);
  for (const [from, to] of down) expect(to).toBeLessThan(from / 1.5);
  expect(up[0][1]).toBeGreaterThan(down[0][0]);
  const bar = barOf(page, isMobile);
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Mute sounds" }).click();
  await picture.click();
  expect(await slides()).toEqual([]);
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

test("reader: sound off is off, even in a browser that won't let a page save anything", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const notes = await countNotes(page);
  await page.goto("/learn/nlp/multi-head-attention");
  const bar = barOf(page, isMobile);
  await bar.getByRole("button", { name: "Settings" }).click();
  await bar.getByRole("button", { name: "Mute sounds" }).click();
  const before = await notes();
  await page.locator(".rd-article .fig button:not(.open)").first().click();
  expect(await notes()).toBe(before);
});

test("reader: nothing makes a sound until something is tapped, and never for a scroll", async ({ page }) => {
  const notes = await countNotes(page);
  await page.goto("/learn/maths/derivatives");
  await page.mouse.click(5, 5);
  await page.evaluate(async () => {
    for (let y = 0; y < 2400; y += 400) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 450));
    }
  });
  expect(await notes()).toBe(0);
  await page.goto("/learn/nlp/multi-head-attention");
  const button = page.locator(".rd-article .fig button:not(.open)").first();
  await button.click();
  expect(await notes()).toBeGreaterThan(0);
});

test("reader: the course beside a lesson is every part and every lesson, with the one you're on in red, and nothing else", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  if (isMobile) await page.locator(".rd-bar .rd-menu").click();
  const rail = page.getByRole("navigation", { name: "Course" });
  await expect(rail).toBeVisible();
  const parts: { title: string; lessons: unknown[] }[] = courses[COURSE].modules;
  await expect(rail.locator("p")).toHaveText(parts.map((m, i) => `${i + 1}. ${m.title}`));
  await expect(rail.locator("li")).toHaveCount(parts.reduce((n, m) => n + m.lessons.length, 0));
  await expect(rail.locator('[aria-current="page"]')).toHaveText(lessons.softmax.title);
  if (!isMobile) await expect(page.locator(".rail-logo")).toHaveAttribute("href", "/");
  // what's in the list is the names, and that's all: no ticks, counts, minutes or arrows
  expect(await rail.locator("svg, button, summary, em, small, i").count()).toBe(0);
  expect(await rail.evaluate((e) => (e as HTMLElement).innerText)).not.toMatch(/\bmin\b|\d+ of \d+|done/i);
  const [ink, red] = await rail.evaluate((e) => ["li a:not([aria-current])", "li a[aria-current]"].map((s) => getComputedStyle(e.querySelector(s)!).color));
  expect(red).not.toBe(ink);
  // and it reads as a list: every name has room to be a line or two of words
  for (const box of await rail.locator("li").evaluateAll((all) => all.map((e) => ({ name: e.textContent, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })))) {
    expect(box.w, `room for "${box.name}"`).toBeGreaterThan(110);
    expect(box.h, `"${box.name}" on a line or two`).toBeLessThan(80);
  }
  await rail.getByRole("link", { name: "Loss", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/learn/${COURSE}/loss$`));
  await expect(reader(page)).not.toHaveClass(/\bmenu\b/);
});

test("reader: a lesson near the end of a course opens with its own part of the list in view", async ({ page, isMobile }) => {
  await page.goto("/learn/mlops/kubernetes");
  if (isMobile) await page.locator(".rd-bar .rd-menu").click();
  const here = page.locator('.rail [aria-current="page"]');
  // clear of where the list fades out, at the bottom and at the top
  const room = async () => page.viewportSize()!.height - (await here.boundingBox())!.y - (await here.boundingBox())!.height;
  await expect.poll(room).toBeGreaterThan(110);
  expect((await here.boundingBox())!.y).toBeGreaterThan(110);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("reader: everybody starts at the size the page was drawn for, whatever they chose when it was drawn bigger", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("reader-size", "2");
    localStorage.setItem("reader-big", "1");
  });
  await page.goto(LESSON);
  await page.waitForTimeout(400);
  await expect(reader(page)).toHaveAttribute("data-size", "1");
});

test("reader: the lesson's own bar stays at the top: always on a wide window, and once the title has gone on a small one", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  const top = page.locator(".rd-top");
  await (isMobile ? expect(top).toBeHidden() : expect(top).toBeVisible());
  await page.evaluate(() => scrollTo(0, 1400));
  await expect(top).toBeVisible();
  await expect(top.locator(".rd-top-c b")).toHaveText(lessons.softmax.title);
  await expect(top.getByRole("link", { name: /home$/, includeHidden: true })).toHaveAttribute("href", "/");
  await page.evaluate(() => scrollTo(0, 0));
  await (isMobile ? expect(top).toBeHidden() : expect(top).toBeVisible());
});

test("reader: the settings gear opens reading mode, sound and text size, and they're remembered", async ({ page, isMobile }) => {
  await page.goto(LESSON);
  const rd = reader(page);
  const bar = barOf(page, isMobile);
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

test("reader: the arrows on the bar go to the lessons before and after", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone's bar has room for the title");
  // the written ones: a planned lesson is stepped over
  const list = courses[COURSE].modules.flatMap((m) => m.lessons as unknown[]).filter((l) => typeof l === "string");
  const at = list.indexOf("softmax");
  await page.goto(LESSON);
  await page.locator(".rd-top").getByRole("link", { name: /^Next lesson: / }).click();
  await expect(page).toHaveURL(new RegExp(`/learn/${COURSE}/${list[at + 1]}$`));
  await page.locator(".rd-top").getByRole("link", { name: `Previous lesson: ${lessons.softmax.title}` }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  // the first lesson has nothing before it
  await page.goto(`/learn/${COURSE}/${list[0]}`);
  await expect(page.locator(".rd-top").getByRole("link", { name: /^Previous lesson/ })).toHaveCount(0);
});

test("reader: on a phone, the dock's arrows step through the sections, back to the top", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the dock is for phones");
  await page.goto(LESSON);
  await page.evaluate(() => scrollTo(0, 900));
  const bar = page.locator(".rd-dock");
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

/** where every mark and word of a chart sits inside it, in % of its width: a graph on its own, apart from its controls, where those stand beside it */
const places = (el: Element) => {
  const graph = el.querySelector(".plot");
  const scope = graph && innerWidth >= 700 ? graph : el;
  const all = [...scope.querySelectorAll("svg path, svg text, span, i, td, th, button:not(.open), input, .fig-name")].filter((x) => !x.closest(".sr-only, figcaption, .part-note, .widest"));
  const boxes = all.map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  const [left, top] = [Math.min(...boxes.map((r) => r.left)), Math.min(...boxes.map((r) => r.top))];
  const width = Math.max(...boxes.map((r) => r.right)) - left;
  return boxes.flatMap((r) => [((r.left + r.width / 2 - left) / width) * 100, ((r.top + r.height / 2 - top) / width) * 100]);
};

for (const path of ["maths/derivatives", "maths/chain-rule", "deep-learning/softmax", "llms/quantization", "computer-vision/convolutions"]) {
  test(`reader: a chart opens bigger, and nothing in it changes place: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/learn/${path}`);
    const charts = page.locator(".rd-article .fig:not(.fig .fig)");
    await expect(charts.first()).toBeVisible();
    await page.waitForTimeout(600);
    const n = await charts.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const chart = charts.nth(i);
      await chart.scrollIntoViewIfNeeded();
      const before = await chart.evaluate(places);
      const wide = await chart.evaluate((e) => e.getBoundingClientRect().width);
      await chart.evaluate((e) => e.querySelector<HTMLElement>("button.open")!.click());
      const opened = page.locator(".rd-open > .fig");
      await expect(opened).toBeVisible();
      const after = await opened.evaluate(places);
      expect(after.length).toBe(before.length);
      expect(Math.max(...after.map((v, k) => Math.abs(v - before[k]!)))).toBeLessThan(1);
      expect(await opened.evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThan(wide * 0.75);
      await page.keyboard.press("Escape");
      await expect(page.locator(".rd-box[open]")).toHaveCount(0);
      // and closing it leaves the page as it was
      expect(Math.max(...(await chart.evaluate(places)).map((v, k) => Math.abs(v - before[k]!)))).toBeLessThan(0.5);
    }
  });
}

test("reader: a chart opened on a tablet isn't smaller than it was, and turning the tablet fits it again", async ({ page, isMobile }) => {
  test.skip(isMobile, "it sets its own sizes");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 900, height: 1200 });
  await page.goto("/learn/maths/derivatives");
  const chart = page.locator(".rd-article .fig").first();
  await expect(chart.locator("input").first()).toBeVisible();
  await page.waitForTimeout(600);
  const graph = () => page.locator(".rd-open > .fig .plot").evaluate((e) => e.getBoundingClientRect().width);
  const was = await chart.locator(".plot").evaluate((e) => e.getBoundingClientRect().width);
  await chart.evaluate((e) => e.querySelector<HTMLElement>("button.open")!.click());
  expect(await graph()).toBeGreaterThan(was * 0.98);
  for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(150);
    const [chartBox, sheet] = await page.evaluate(() => [".rd-open > .fig", ".rd-open"].map((s) => document.querySelector(s)!.getBoundingClientRect().toJSON() as DOMRect));
    expect(chartBox.left).toBeGreaterThanOrEqual(sheet.left - 1);
    expect(chartBox.right).toBeLessThanOrEqual(sheet.right + 1);
    expect(chartBox.top).toBeGreaterThanOrEqual(sheet.top - 1);
  }
});
