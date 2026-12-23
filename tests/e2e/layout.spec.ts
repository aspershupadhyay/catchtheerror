import { expect, test, type Page } from "@playwright/test";

// Every page starts on the same line: the logo, the words under it and the footer share one gutter.
const left = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().left);

for (const [path, first] of [
  ["/", ".hero h1"],
  ["/learn", ".top h1"],
  ["/learn/ai", ".top h1"],
  ["/learn/sql", ".top h1"],
  ["/glossary", ".top h1"],
  ["/about", ".top h1"],
  ["/privacy", ".top h1"],
])
  test(`${path}: the logo lines up with the page`, async ({ page }) => {
    await page.goto(path);
    expect(Math.abs((await left(page, ".site-bar .logo")) - (await left(page, first)))).toBeLessThanOrEqual(1);
  });

test("a lesson: the logo lines up with the course beside it, or with the title where there's no room for one", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/tokens");
  expect(Math.abs((await left(page, ".site-bar .logo")) - (await left(page, isMobile ? ".rd-head h1" : ".rail .part")))).toBeLessThanOrEqual(1);
});

for (const path of ["/", "/learn/ai"])
  test(`${path}: the first screen has the title and the first button on it, at any height a laptop or phone has`, async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[360, 640], [390, 844], [430, 932]] : [[1024, 640], [1280, 720], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const button = (await page.locator("main .go").first().boundingBox())!;
      const title = (await page.locator("h1").boundingBox())!;
      expect(title.y, `${width}x${height}`).toBeGreaterThan(0);
      expect(button.y + button.height, `${width}x${height}`).toBeLessThanOrEqual(height);
    }
  });

test("a lesson's own first sentence is on the first screen", async ({ page, isMobile }) => {
  for (const [width, height] of isMobile ? [[390, 844], [430, 932]] : [[1280, 720], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/learn/ai/derivatives");
    const p = (await page.locator(".rd-article > p").first().boundingBox())!;
    expect(p.y + 60, `${width}x${height}`).toBeLessThanOrEqual(height);
  }
});

// Titles are in Departure and what you read is in Newsreader; on a wide window the page is a column in the middle of it. (A
// lesson is all in Newsreader: the test after this one.)
for (const [path, title, words] of [
  ["/", ".hero h1", ".hero .lead"],
  ["/learn/ai", ".top h1", ".top .lead"],
  ["/glossary", ".top h1", ".terms h2"],
])
  test(`${path}: a title that fits its page, in the middle of a wide window`, async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 1920, height: 970 });
    await page.goto(path);
    const face = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await face(title)).toMatch(/^"?departure/i);
    expect(await face(words)).toMatch(/^"?Newsreader/);
    const [size, share] = await page
      .locator(title)
      .first()
      .evaluate((el) => [parseFloat(getComputedStyle(el).fontSize), el.getBoundingClientRect().height / innerHeight]);
    expect(size % 5.5).toBe(0);
    expect(share).toBeLessThan(1 / 3);
    if (!isMobile) expect(await left(page, ".site-bar .logo")).toBeGreaterThanOrEqual((1920 - 1200) / 2 - 10);
  });

// A lesson is read in one serif, and you can see at once what's a heading: sizes are so many times the text, at every width.
test("a lesson: one face to read in, and headings that are clearly headings on every screen", async ({ page, isMobile }) => {
  for (const width of isMobile ? [320, 390, 480] : [700, 820, 1024, 1280, 1600, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/learn/ai/tokens");
    const m = await page.evaluate(() => {
      const of = (selector: string) => {
        const c = getComputedStyle(document.querySelector(selector)!);
        return { face: c.fontFamily, size: parseFloat(c.fontSize), weight: Number(c.fontWeight) };
      };
      const h2 = document.querySelectorAll(".rd-article > h2")[1];
      const over = h2.getBoundingClientRect().top - h2.previousElementSibling!.getBoundingClientRect().bottom;
      const under = h2.nextElementSibling!.getBoundingClientRect().top - h2.getBoundingClientRect().bottom;
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const middle = (r: DOMRect) => r.left + r.width / 2;
      const [plate, column, title] = [box(".rd-head > .drawing"), box(".rd-article"), box(".rd-head h1")];
      return {
        title: of(".rd-head h1"), head: of(".rd-article > h2"), text: of(".rd-article > p"), words: of(".rd-words h2"), over, under,
        plate: plate.width, column: column.width, off: Math.max(Math.abs(middle(plate) - middle(column)), Math.abs(middle(title) - middle(column))),
        line: parseFloat(getComputedStyle(document.querySelector(".rd-article > p")!).lineHeight),
      };
    });
    for (const x of [m.title, m.head, m.text, m.words]) expect(x.face, `${width}px`).toMatch(/^"?Newsreader/);
    expect(m.text.size, `${width}px: the text`).toBeGreaterThanOrEqual(17);
    expect(m.line / m.text.size, `${width}px: a line`).toBeCloseTo(1.7, 1);
    // the column is no wider than 80 letters or so; the picture and the title sit over its middle, and the picture is wider than it
    expect(m.column / m.text.size, `${width}px: the column`).toBeLessThanOrEqual(34.1);
    expect(m.off, `${width}px: off the middle`).toBeLessThan(1);
    expect(m.plate / m.column, `${width}px: the picture`).toBeGreaterThanOrEqual(width >= 1280 ? 1.2 : 1);
    expect(m.title.size / m.text.size, `${width}px: the title`).toBeGreaterThanOrEqual(2);
    expect(m.head.size / m.text.size, `${width}px: a heading`).toBeGreaterThanOrEqual(1.4);
    expect(m.head.weight).toBeGreaterThan(m.text.weight);
    // a heading belongs to what's under it
    expect(m.over).toBeGreaterThan(m.under * 2.5);
  }
});

test("a lesson's code: a line of 64 letters fits on a laptop", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone scrolls it sideways");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/learn/ai/tokens");
  const room = await page.locator(".rd-article .code pre").first().evaluate((pre) => {
    const line = pre.querySelector<HTMLElement>(".line")!;
    const s = document.createElement("span");
    s.textContent = "0".repeat(64);
    line.append(s);
    const [letters, left] = [s.getBoundingClientRect().width, parseFloat(getComputedStyle(line).paddingLeft)];
    s.remove();
    return pre.clientWidth - left - letters;
  });
  expect(room).toBeGreaterThanOrEqual(0);
});

test("a lesson's drawings: a phone gets its own version, with words big enough to read", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/tokens");
  const drawings = page.locator(".drawing");
  expect(await drawings.count()).toBeGreaterThan(10);
  for (const d of await drawings.all()) {
    await expect(d.locator(isMobile ? ".narrow" : ".wide")).toBeVisible();
    await expect(d.locator(isMobile ? ".wide" : ".narrow")).toBeHidden();
    await expect(d).toHaveAttribute("aria-label", /.{30}/);
  }
  const small = await page.evaluate(() => [...document.querySelectorAll<SVGTextElement>(".drawing text")].filter((t) => t.checkVisibility()).map((t) => parseFloat(t.getAttribute("font-size")!) * t.ownerSVGElement!.getScreenCTM()!.a).sort((a, b) => a - b)[0]);
  expect(small).toBeGreaterThan(13);
});
