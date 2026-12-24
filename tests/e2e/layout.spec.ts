import { expect, test, type Page } from "./site";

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

test("a lesson: the logo lines up with the course under it, or with the lesson where there's no room for one", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/tokens");
  expect(Math.abs((await left(page, isMobile ? ".site-bar .logo" : ".rail-logo")) - (await left(page, isMobile ? ".rd-head h1" : ".rail p")))).toBeLessThanOrEqual(1);
});

// The owner's two rules for this page: the lesson is in the middle of the window, and reading mode only takes the sides away.
test("a lesson: exactly in the middle of the window, and it stays there in reading mode", async ({ page, isMobile }) => {
  for (const width of isMobile ? [320, 390, 430] : [700, 1024, 1180, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/learn/ai/tokens");
    const wide = width >= 1180;
    const places = () =>
      page.evaluate(() =>
        [".rd-page", ".rd-head h1", ".rd-head > .drawing", ".rd-article", ".rd-article > .drawing", ".rd-article > p"].map((s) => {
          const r = document.querySelector(s)!.getBoundingClientRect();
          return { s, x: r.left, y: r.top, w: r.width, off: Math.abs(r.left + r.width / 2 - document.documentElement.clientWidth / 2) };
        }),
      );
    const before = await places();
    for (const p of before) expect(p.off, `${width}px: ${p.s}`).toBeLessThanOrEqual(1);
    if (wide) {
      // the three of them share the window: the lesson has about three fifths of a laptop, and the sides never touch it
      const [toc, ruler, sheet] = await Promise.all([".rd-toc", ".rd-ruler", ".rd-page"].map((s) => page.locator(s).boundingBox()));
      expect(toc!.x + toc!.width).toBeLessThanOrEqual(sheet!.x + 1);
      expect(ruler!.x).toBeGreaterThanOrEqual(sheet!.x + sheet!.width - 1);
      expect(sheet!.width / width).toBeGreaterThan(0.38);
      expect(sheet!.width / width).toBeLessThan(0.7);
    }
    const bar = page.locator(wide ? ".rd-top" : ".rd-bar");
    await bar.getByRole("button", { name: "Settings" }).click();
    await bar.getByRole("button", { name: "Enter reading mode" }).click();
    await expect(page.locator(".rd-toc")).toBeHidden();
    await expect(page.locator(".rd-ruler")).toBeHidden();
    expect(await places(), `${width}px: nothing moved`).toEqual(before);
    // and one press brings the sides back
    await bar.getByRole("button", { name: "Exit reading mode" }).click();
    if (wide) await expect(page.locator(".rd-toc")).toBeVisible();
  }
});

test("the ruler: ticks and how far you are, until you point at it. Then the names, from the top one down, and out from the bottom one up", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has the dock");
  for (const [path, width] of [["/learn/ai/tokens", 1180], ["/learn/ai/tokens", 1440], ["/learn/maths/derivatives", 1280], ["/learn/mlops/docker-containers", 1920]] as const) {
    const at = `${path} at ${width}`;
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    const names = page.locator(".rd-ruler span:not(.quiet)");
    const look = () => names.evaluateAll((all) => all.map((e) => ({ name: e.textContent, seen: Number(getComputedStyle(e).opacity), top: e.getBoundingClientRect().top + 5, bottom: e.getBoundingClientRect().bottom - 5, left: e.getBoundingClientRect().left, h2: !!e.closest(".h2") })));
    await expect(page.locator(".rd-ruler .h2 span")).toHaveCount(await page.locator(".rd-article h2").count());
    for (const n of await look()) expect(n.seen, `${at}: "${n.name}" before anybody points`).toBe(0);
    await expect(page.locator(".rd-now b")).toHaveText("0.00");
    // the wait each one has, in and out, says which way they go
    const waits = await names.evaluateAll((all) => all.map((e) => ["--in", "--out"].map((k) => parseFloat((e as HTMLElement).style.getPropertyValue(k)))));
    waits.forEach(([into, out], i) => {
      if (!i) return;
      expect(into, at).toBeGreaterThan(waits[i - 1][0]);
      expect(out, at).toBeLessThan(waits[i - 1][1]);
    });
    await page.mouse.move(width - 20, 400);
    await expect.poll(async () => Math.min(...(await look()).map((n) => n.seen))).toBe(1);
    await expect(page.locator(".rd-now b")).toHaveCSS("opacity", "0");
    const edge = await page.locator(".rd-page").evaluate((e) => e.getBoundingClientRect().right);
    const boxes = await look();
    boxes.forEach((n, i) => {
      expect(n.left, `${at}: "${n.name}" is off the lesson`).toBeGreaterThanOrEqual(edge);
      if (i) expect(n.top - boxes[i - 1].bottom, `${at}: "${n.name}" is clear of the one above`).toBeGreaterThanOrEqual(-3);
    });
    await page.mouse.move(width / 2, 400);
    await expect.poll(async () => Math.max(...(await look()).map((n) => n.seen))).toBe(0);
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
    if (!isMobile) expect(await left(page, ".site-bar .logo")).toBeGreaterThanOrEqual((1920 - 1080) / 2 - 10);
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
    expect(m.text.size, `${width}px: the text`).toBeGreaterThanOrEqual(width < 640 ? 17 : width < 1180 ? 16 : 15);
    expect(m.line / m.text.size, `${width}px: a line`).toBeCloseTo(1.7, 1);
    // the column is no wider than 80 letters or so; the picture and the title sit over its middle, and the picture is wider than it
    expect(m.column / m.text.size, `${width}px: the column`).toBeLessThanOrEqual(38.1);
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

test("what a piece of code printed is under it, exactly as wide", async ({ page }) => {
  await page.goto("/learn/deep-learning/tensor-puzzles");
  const pairs = await page.locator(".rd-article > .code:has(+ .code-out)").evaluateAll((all) => all.map((c) => [c, c.nextElementSibling!].map((e) => ({ l: Math.round(e.getBoundingClientRect().left), r: Math.round(e.getBoundingClientRect().right) }))));
  expect(pairs.length).toBeGreaterThan(2);
  for (const [code, out] of pairs) expect(out).toEqual(code);
});

test("a lesson's drawings: a phone gets its own version, with words big enough to read", async ({ page, isMobile }) => {
  await page.goto("/learn/ai/tokens");
  const drawings = page.locator(".drawing");
  expect(await drawings.count()).toBeGreaterThan(10);
  for (const d of await drawings.all()) {
    await expect(d.locator(isMobile ? ".narrow" : ".wide")).toBeVisible();
    await expect(d.locator(isMobile ? ".wide" : ".narrow")).toBeHidden();
    await expect(d.getByRole("img")).toHaveAttribute("aria-label", /.{30}/);
  }
  const small = await page.evaluate(() => [...document.querySelectorAll<SVGTextElement>(".drawing text")].filter((t) => t.checkVisibility()).map((t) => parseFloat(t.getAttribute("font-size")!) * t.ownerSVGElement!.getScreenCTM()!.a).sort((a, b) => a - b)[0]);
  expect(small).toBeGreaterThan(isMobile ? 13 : 12);
});

// One scale for the whole site (styles/globals.css): a page doesn't get to make up a size of its own.
test("every page's words are a size from the scale", async ({ page, isMobile }) => {
  const scale = isMobile ? [13, 14, 15, 16, 17, 18, 19, 20, 22, 27.5, 33] : [13, 14, 15, 16, 18, 20, 22, 33, 44];
  for (const path of ["/", "/learn", "/learn/ai", "/glossary", "/about", "/brand", "/privacy"]) {
    await page.goto(path);
    const odd = await page.evaluate((scale) => {
      const out = new Set<string>();
      for (const e of document.querySelectorAll<HTMLElement>("body *:not(svg, svg *, script, style)")) {
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) || !e.checkVisibility()) continue;
        const c = getComputedStyle(e);
        if (/hand|excali/i.test(c.fontFamily)) continue; // the words in a drawing are drawn, at any size
        if (!scale.includes(parseFloat(c.fontSize))) out.add(`${c.fontSize} ${e.tagName}.${e.className} "${e.textContent!.trim().slice(0, 30)}"`);
      }
      return [...out];
    }, scale);
    expect(odd, path).toEqual([]);
  }
});

test("a map of things: every name stays inside the picture, however narrow the phone", async ({ page, isMobile }) => {
  for (const path of ["/learn/maths/principal-components", "/learn/nlp/embeddings", "/learn/ai/retrieval"])
    for (const width of isMobile ? [320, 390, 430] : [768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      const map = page.locator(".space-in").first();
      const out = await map.evaluate((m) => {
        const box = m.getBoundingClientRect();
        return [...m.querySelectorAll("button")].map((b) => ({ name: b.textContent, r: b.getBoundingClientRect() })).filter(({ r }) => r.left < box.left - 9 || r.right > box.right + 9);
      });
      expect(out.map((x) => x.name), `${path} at ${width}px`).toEqual([]);
    }
});
