import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "./site";
import copy from "../../content/words.json" with { type: "json" };

// The Papers pages and the reader. arXiv is stood in for by a small paper of our own, so these pass without it; the page's rules about what
// it may connect to (scripts/csp.mjs) still hold, since the browser checks them before it asks.

const words = copy.papers;
const folder = readdirSync("content/papers/daily").sort().at(-1)!;
// always the same one, whatever was explained last: the tests below count its four pages
const PDF = readFileSync("content/papers/daily/2026-12-25-looped-transformers/explained.pdf");

const para = "The little model reads a question, works on it in one layer and then works on it again, and each pass brings it a step closer. ".repeat(6);
const PAPER = `<!doctype html><html><head><base href="/html/2611.00001v1/"></head><body><nav>arXiv</nav><article class="ltx_document">
<h1 class="ltx_title ltx_title_document">A made-up paper about loops</h1>
<div class="ltx_authors"><span class="ltx_creator ltx_role_author"><span class="ltx_personname">Ada Lovelace, Alan Turing, Grace Hopper, Barbara Liskov, Edsger Dijkstra, Donald Knuth, Radia Perlman</span></span></div>
<div class="ltx_abstract"><h6 class="ltx_title ltx_title_abstract">Abstract</h6><p class="ltx_p">${para}</p></div>
<section class="ltx_section" id="S1"><h2 class="ltx_title">1 Introduction</h2><p class="ltx_p">${para}<a href="#S2" class="ltx_ref">Section 2</a></p>
<script>window.hacked = 1</script><img src="x.png" onerror="window.hacked = 2" alt="A figure"><a href="javascript:window.hacked=3">bad link</a>
<form action="https://example.com/"><input name="q"></form><iframe src="https://example.com/"></iframe>
<p class="ltx_p">A square root <math display="inline"><semantics><msqrt><mi>x</mi></msqrt><annotation encoding="application/x-tex">\\sqrt{x}</annotation></semantics></math> here.</p><p class="ltx_p">Left over <span class="ltx_ERROR undefined">\\paperurl</span> here, and an icon
<span class="ltx_inline-block ltx_transformed_outer" style="width:9.5pt;height:9.3pt;"><span class="ltx_transformed_inner" style="transform:scale(0.02)"><svg class="ltx_picture" width="686" height="671" viewBox="0 0 686 671"><path d="M0 0L686 671"></path></svg></span></span> in the line.</p>
<span class="ltx_inline-block ltx_transformed_outer" style="width:345pt;height:27pt;vertical-align:-12pt;"><span class="ltx_transformed_inner" style="transform:scale(0.6)"><table class="ltx_tabular"><tbody><tr><td>one</td></tr><tr><td>two</td></tr><tr><td>three</td></tr></tbody></table></span></span>
<svg class="ltx_picture" width="200" height="40" viewBox="0 0 200 40"><foreignObject width="80" height="14" style="--ltx-fo-width:6em;font-size:10pt"><span class="ltx_foreignobject_container"><span class="ltx_foreignobject_content">A label</span></span></foreignObject></svg>
<p class="ltx_p">After the table.</p>
<p class="ltx_p">As was said before <cite class="ltx_cite ltx_citemacro_citep">(<a href="#bib.bib1" class="ltx_ref">Lovelace, 1843</a>)</cite>, loops help.<span class="ltx_note ltx_role_footnote" id="footnote1"><sup class="ltx_note_mark">1</sup><span class="ltx_note_outer"><span class="ltx_note_content"><sup class="ltx_note_mark">1</sup>Said at the foot of the page.</span></span></span>
They go on.<span class="ltx_note ltx_role_footnote" id="footnote2"><sup class="ltx_note_mark">2</sup><span class="ltx_note_outer"><span class="ltx_note_content"><sup class="ltx_note_mark">2</sup>A long note, ${"which goes on and on, ".repeat(25)}and this is how it ends.</span></span></span></p>
<figure class="ltx_figure" id="S1.F1"><img src="loop.png" width="400" height="200" alt="The loop"><figcaption class="ltx_caption"><span class="ltx_tag ltx_tag_figure">Figure 1: </span>How the loop goes round.</figcaption></figure>
<p class="ltx_p"><span class="ltx_inline-block"><span class="ltx_figure"><span class="ltx_tabular"><span class="ltx_tbody"><span class="ltx_tr"><span class="ltx_td">first cell</span><span class="ltx_td">second cell</span></span></span></span><span class="ltx_caption"><span class="ltx_tag">Table 1: </span>Spans made into a table.</span></span></span></p></section>
<section class="ltx_section" id="S2"><h2 class="ltx_title">2 Method</h2><p class="ltx_p">${para.repeat(4)}</p></section>
<section class="ltx_bibliography" id="bib"><h2 class="ltx_title ltx_title_bibliography">References</h2><ul class="ltx_biblist"><li class="ltx_bibitem" id="bib.bib1"><span class="ltx_tag ltx_tag_bibitem">Lovelace (1843)</span><span class="ltx_bibblock">A. Lovelace. Notes on the engine. arXiv:2611.00003, 1843.</span></li></ul></section>
<section class="ltx_appendix" id="A1"><h2 class="ltx_title ltx_title_appendix">Appendix A More</h2><p class="ltx_p">More of it.</p></section>
</article></body></html>`;

const DOT = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

const arxiv = (page: Page) =>
  page.context().route("https://arxiv.org/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = { "access-control-allow-origin": "*" };
    if (path === "/html/2611.00001") return route.fulfill({ headers, contentType: "text/html", body: PAPER });
    if (path.endsWith(".png")) return route.fulfill({ headers, contentType: "image/png", body: DOT });
    if (path === "/pdf/2611.00002" || path === "/pdf/1707.06347") return route.fulfill({ headers, contentType: "application/pdf", body: PDF });
    return route.fulfill({ headers, status: 404, body: "" });
  });

/** the notes are called up from the bar */
const openNotes = async (page: Page) => {
  const button = page.locator(".reader-notes:visible").first();
  if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
};

const pen = (page: Page, colour: string) => page.locator(`.rd-pick .pen-dot[aria-label="${colour}"]`);

/** selects some words of the paper, as a finger or a mouse would */
const select = (page: Page, within: string, text: string) =>
  page.evaluate(
    ([within, text]) => {
      for (const root of document.querySelectorAll(within)) {
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const at = n.textContent!.indexOf(text);
          if (at < 0) continue;
          n.parentElement!.scrollIntoView({ block: "center", behavior: "instant" });
          const range = document.createRange();
          range.setStart(n, at);
          range.setEnd(n, at + text.length);
          getSelection()!.removeAllRanges();
          getSelection()!.addRange(range);
          return true;
        }
      }
      return false;
    },
    [within, text] as const,
  );

test("the list: cards, topics, search, a saved paper, and a pasted link opens the reader", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers");
  const classics = page.locator('[data-list="shelf"] > li[data-paper]');
  await expect(classics).toHaveCount(6);
  expect(await page.locator('[data-list="new"] > li').count()).toBeGreaterThan(10);
  await expect(classics.first().locator("h3")).toHaveText("Attention Is All You Need");
  await expect(classics.first().locator(".ps .ps-t").first()).toContainText("Attention");

  await page.locator("#find").fill("lora");
  await expect(page.locator("li[data-paper]:visible h3").first()).toContainText("LoRA");
  await page.locator("#find").fill("zzzz nothing");
  await expect(page.getByText(words.none)).toBeVisible();
  await page.locator("#find").fill("");
  await expect(classics.first()).toBeVisible();

  const save = classics.first().locator("[data-save]");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(classics.first().locator("[data-save]")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: new RegExp(words.mine) }).click();
  await expect(page.locator(".pmine")).toContainText("Attention Is All You Need");

  await page.locator("#find").fill("https://arxiv.org/abs/2611.00001");
  await page.getByRole("link", { name: words.open.replace("{id}", "2611.00001") }).click();
  await expect(page).toHaveURL(/\/papers\/read\?id=2611\.00001$/);
  await expect(page.locator("h1")).toHaveText("A made-up paper about loops");
});

test("the reader: the paper on our page, with nothing of it able to run", async ({ page }) => {
  const refused: string[] = [];
  page.on("console", (m) => /Content Security Policy/.test(m.text()) && refused.push(m.text()));
  await arxiv(page);
  await page.goto("/papers/read?id=2611.00001");
  await expect(page.locator("h1")).toHaveText("A made-up paper about loops");
  await expect(page).toHaveTitle(/A made-up paper about loops/);
  // set out as a lesson is: the names in one short line, then the headings, with the end of the paper folded
  await expect(page.locator(".ax-head .sub")).toContainText("Ada Lovelace, Alan Turing");
  await expect(page.locator(".ax-head .sub button")).toHaveText(words.reader.more.replace("{n}", "1"));
  await expect(page.locator(".ax h2")).toHaveText(["Abstract", "1 Introduction", "2 Method", `${words.reader.parts.notes} 2`, `${words.reader.parts.refs} 1`, words.reader.parts.app]);
  await expect(page.locator(".ax math msqrt")).toHaveCount(1);
  await expect(page.locator(".ax script, .ax iframe, .ax form, .ax input, .ax [onerror], .ax nav")).toHaveCount(0);
  await expect(page.locator('.ax a[href^="javascript"]')).toHaveCount(0);
  await expect(page.locator(".ax img").first()).toHaveAttribute("src", "https://arxiv.org/html/2611.00001v1/x.png");
  // arXiv's own leftovers don't show, an icon stays the size of an icon, a shrunk table keeps clear of what follows, and a drawing's words are their own size
  await expect(page.locator(".ax .ltx_ERROR")).toBeHidden();
  expect((await page.locator(".ax .ax-icon svg").boundingBox())!.width).toBeLessThan(20);
  const table = (await page.locator(".ax table.ltx_tabular").first().boundingBox())!;
  // a table the converter wrote as spans is a table again, with its caption under it
  await expect(page.locator(".ax td", { hasText: "second cell" })).toHaveCount(1);
  await expect(page.locator(".ax figcaption", { hasText: "Spans made into a table." })).toBeVisible();
  expect((await page.locator(".ax p", { hasText: "After the table." }).boundingBox())!.y).toBeGreaterThanOrEqual(table.y + table.height);
  await expect(page.locator(".ax foreignObject .ltx_foreignobject_content")).toHaveCSS("font-size", /^13\.3/);
  await expect(page.locator(".ax a.ltx_ref", { hasText: "Section 2" })).toHaveAttribute("href", "#p-S2");
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
  expect(refused.filter((t) => !/example\.com/.test(t))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test("citations lead to their references and back, and can be put away", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read?id=2611.00001");
  const cite = page.locator(".ax a.ax-cite");
  await expect(cite).toHaveAttribute("data-d", /Notes on the engine/);
  // a short footnote is all in its pop-up; a long one's number leads to the whole of it, at the end
  const [short, long] = [page.locator(".ax .ax-fn").first(), page.locator(".ax .ax-fn").nth(1)];
  await expect(short).toHaveAttribute("data-d", "Said at the foot of the page.");
  await expect(short).not.toHaveAttribute("href", /./);
  await long.click();
  await expect(page.locator(".ax .ax-foot li").nth(1)).toContainText("and this is how it ends.");
  await expect(page.locator(".ax .ax-foot li").nth(1)).toBeVisible();
  await page.getByRole("button", { name: words.reader.goBack }).click();
  await expect(long).toBeInViewport();
  await expect(page.locator(".ax .ax-refs")).not.toHaveAttribute("open");

  await cite.click();
  await expect(page.locator(".ax .ax-refs")).toHaveAttribute("open", "");
  await expect(page.locator(".ax .ltx_bibitem a.ax-read")).toHaveAttribute("href", "/papers/read?id=2611.00003");
  await page.getByRole("button", { name: words.reader.goBack }).click();
  await expect(cite).toBeInViewport();

  const show = page.locator(".ax-show");
  await show.scrollIntoViewIfNeeded();
  await show.getByRole("button", { name: words.reader.parts.cites }).click();
  await show.getByRole("button", { name: words.reader.parts.refs }).click();
  await expect(page.locator(".ax cite")).toBeHidden();
  await expect(page.locator(".ax .ax-refs")).toBeHidden();
  // and it stays put away
  await page.reload();
  await expect(page.locator(".ax cite")).toBeHidden();
  await expect(show.getByRole("button", { name: words.reader.parts.refs })).toHaveAttribute("aria-pressed", "false");
});

test("a figure opens large, with its number and what it shows", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read?id=2611.00001");
  const figure = page.locator(".ax-fig", { hasText: "How the loop goes round." });
  await figure.scrollIntoViewIfNeeded();
  await figure.locator("button.open").click();
  await expect(page.locator(".rd-open img")).toBeVisible();
  await expect(page.locator(".rd-cap")).toContainText("Figure 1");
  await expect(page.locator(".rd-cap")).toContainText("How the loop goes round.");
  await page.locator(".rd-open img").click();
  await expect(page.locator(".rd-open")).toHaveClass(/ax-zoom/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".rd-open img")).toBeHidden();
});

test("a marked line and its note are still there after a reload, and come away as a file", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read?id=2611.00001");
  await expect(page.locator(".ax")).toBeVisible();
  expect(await select(page, ".ax", "each pass brings it a step closer")).toBe(true);
  await pen(page, "Green").click();
  await expect(page.locator(".ax mark")).toHaveText("each pass brings it a step closer");
  await expect(page.locator(".ax mark")).toHaveAttribute("data-c", "1");

  await openNotes(page);
  const note = page.locator("#notes textarea");
  await note.fill("Try this again.");
  await page.reload();
  await expect(page.locator(".ax mark")).toHaveText("each pass brings it a step closer");
  await openNotes(page);
  await expect(note).toHaveValue("Try this again.");
  await page.locator('#notes .pen-dot[aria-label="Pink"]').click();
  await expect(page.locator(".ax mark")).toHaveAttribute("data-c", "3");

  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: words.reader.takeAway }).click()]);
  expect(readFileSync(await file.path(), "utf8")).toContain("> each pass brings it a step closer\n\nTry this again.");

  await page.getByRole("button", { name: words.reader.remove }).click();
  await expect(page.locator(".ax mark")).toHaveCount(0);
});

test("with no web version the PDF's pages are shown, and they can be marked too", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read?id=2611.00002");
  await expect(page.locator(".pdf-page")).toHaveCount(4, { timeout: 15_000 });
  const layer = '.textLayer[data-page="1"]';
  await expect(page.locator(layer)).toContainText("transformer", { timeout: 15_000 });
  const line = await page.locator(`${layer} span`).filter({ hasText: "transformer" }).first().evaluate((s) => s.textContent!.trim());
  expect(await select(page, layer, line)).toBe(true);
  await pen(page, "Yellow").click();
  await expect(page.locator(`${layer} [data-mark]`).first()).toBeVisible();

  // the words stay over the picture when the window changes
  const off = () => page.evaluate(() => Math.abs(document.querySelector(".textLayer")!.getBoundingClientRect().width - document.querySelector(".pdf-page")!.clientWidth));
  await page.setViewportSize({ width: 620, height: 800 });
  await expect.poll(off).toBeLessThan(2);
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect.poll(off).toBeLessThan(2);

  // and a PDF opens again where it was left
  await page.locator("#p-page-3").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("cte:paper:2611.00002") ?? "{}").at ?? 0)).toBeGreaterThan(0.3);
  await page.goto("/papers");
  await page.goto("/papers/read?id=2611.00002");
  await expect.poll(() => page.locator("#p-page-3").evaluate((e) => Math.abs(e.getBoundingClientRect().top)).catch(() => 9999), { timeout: 15_000 }).toBeLessThan(250);
});

test("the tab is named after a paper we already list", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read?id=1707.06347");
  await expect(page.locator(".pdf-page")).toHaveCount(4, { timeout: 15_000 });
  // asked once, after the paper is there: a name that's set and then written over doesn't count
  expect(await page.title()).toBe("Proximal Policy Optimization Algorithms · Papers");
});

test("an address with no paper asks which, and a number that isn't there says so", async ({ page }) => {
  await arxiv(page);
  await page.goto("/papers/read");
  await expect(page.locator("h1")).toHaveText(words.reader.ask);
  await page.locator("#which").fill("2611.99999");
  await page.getByRole("button", { name: words.reader.open }).click();
  await expect(page.getByText(words.reader.failed)).toBeVisible();
});

test("the daily paper: the calendar leads to the explanation, its sources and its PDF", async ({ page, request }) => {
  await page.goto("/papers/daily");
  await page.locator(".cal-grid a").last().click();
  await expect(page).toHaveURL(/\/papers\/daily\/[\w-]+$/);
  expect(await page.locator(".prefs li").count()).toBeGreaterThan(0);
  await expect(page.locator(".ax-paper-links a", { hasText: "GitHub" })).toHaveAttribute("href", new RegExp(`content/papers/daily/${folder}$`));
  const pdf = await page.locator(".ax-paper-links a[download]").getAttribute("href");
  const got = await request.get(pdf!);
  expect([got.status(), got.headers()["content-type"]]).toEqual([200, "application/pdf"]);
});
