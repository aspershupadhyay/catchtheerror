import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import art from "@/content/papers/art.json";
import { checkDrawing } from "@/lib/drawings/check";
import { GET as feed } from "@/app/feed.xml/route";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { lessonBySlug } from "@/lib/courses";
import { explained, explainedHref, folder, pdfHref, textHref } from "@/lib/explained";
import { context, place } from "@/lib/paper-marks";
import { isName, namesIn, titled } from "@/lib/paper-shape";
import { sheet, subjectArt, wrap } from "@/lib/paper-sheet";
import { keptHref, notesFile } from "@/lib/paper-store";
import { arxivId, FEED, fieldOf, FIELDS, known, SHELF } from "@/lib/papers";
import { buildSearchIndex } from "@/lib/search";
import { explainedData } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { markdown } from "@/scripts/explained.mjs";
import { entries, entry, plain, start } from "@/scripts/papers.mjs";

const DAILY = join(process.cwd(), "content", "papers", "daily");
const ID = /^\d{4}\.\d{4,5}$/;

describe("the shelf and the new papers", () => {
  test("every drawing on a paper's sheet is one the pen can draw, with nothing off the sheet", () => {
    expect([...SHELF.flatMap((p) => checkDrawing("card", p.drawing).map((m) => `${p.id}: ${m}`)), ...art.flatMap((a) => checkDrawing("card", a.drawing as never).map((m) => `${a.name}: ${m}`))]).toEqual([]);
  });

  test("each paper has what its card shows, once", () => {
    const all = [...SHELF, ...FEED];
    for (const p of all) {
      expect(p.id).toMatch(ID);
      expect([p.title, p.by, p.abstract].every(Boolean), p.id).toBe(true);
      // the start of the summary and no more: the paper is its authors', and it stays with arXiv
      expect(p.abstract.length, p.id).toBeLessThanOrEqual(705);
    }
    expect(new Set(FEED.map((p) => p.id)).size).toBe(FEED.length);
    expect(SHELF.length).toBe(6);
  });

  test("a drawing is chosen by what the paper is about, and there's always one", () => {
    const named = (title: string, abstract = "") => art.find((a) => JSON.stringify(a.drawing.wide) === JSON.stringify(subjectArt(title, abstract)))?.name;
    expect(named("A benchmark for web agents")).toBe("bench");
    expect(named("Teaching a robot to fold")).toBe("robot");
    expect(named("Something else", "We study long videos.")).toBe("video");
    expect(named("Untitled", "Nothing to go on.")).toBe("page");
  });

  test("a sheet says the title, who wrote it and the start of the summary, safely", () => {
    const svg = sheet({ name: "t", title: "A <b> & a title", by: "Somebody et al.", abstract: "word ".repeat(300), art: subjectArt("robot", "") });
    expect(svg).toContain("A &lt;b&gt; &amp; a title");
    expect(svg).toContain("Somebody et al.");
    expect(svg).not.toContain("<b>");
    expect(wrap("one two three four five", 9, 2)).toEqual(["one two", "three…"]);
  });
});

describe("opening a paper", () => {
  test("an arXiv number is found in whatever's pasted", () => {
    for (const [pasted, id] of [
      ["2311.12424", "2311.12424"],
      ["arXiv:2311.12424v3", "2311.12424v3"],
      ["https://arxiv.org/abs/2311.12424v3", "2311.12424v3"],
      [" https://arxiv.org/pdf/2311.12424.pdf ", "2311.12424"],
      ["http://arxiv.org/html/1706.03762#S1", "1706.03762"],
      ["arxiv.org/abs/cs/0112017", "cs/0112017"],
    ]) expect(arxivId(pasted), pasted).toBe(id);
    for (const not of ["", "attention", "https://example.com/abs/2311.12424", "12.5", "see 2311.12424 please"]) expect(arxivId(not), not).toBeNull();
  });

  test("a mark goes back where it was, is found again if the words moved, and is left out if they're gone", () => {
    const text = "The cat sat on the mat. Then the dog sat on the mat.";
    const second = context(text, text.lastIndexOf("sat"), text.lastIndexOf("sat") + 3);
    expect(place(text, second)).toEqual([second.s, second.e]);
    const moved = `A new first line. ${text}`;
    expect(place(moved, second)).toEqual([second.s + 18, second.e + 18]);
    expect(place("Nothing like it here.", second)).toBeNull();
  });

  test("notes come away as a file, in the order of the paper", () => {
    const m = (s: number, quote: string, note: string) => ({ id: String(s), s, e: s + quote.length, quote, before: "", after: "", note });
    expect(notesFile("1706.03762", "Attention", [m(50, "second", ""), m(10, "first", "why")])).toBe("# Attention\n\nhttps://arxiv.org/abs/1706.03762\n\n> first\n\nwhy\n\n> second\n");
    // in a PDF each page counts from its own top
    expect(notesFile("1", "A", [{ ...m(10, "later", ""), page: 2 }, { ...m(200, "sooner", ""), page: 1 }])).toContain("> sooner\n\n> later");
  });
});

describe("the list of new papers", () => {
  test("what arXiv answers is read into cards", () => {
    const xml = `<feed><entry><id>http://arxiv.org/abs/2612.00001v2</id><title>A &amp; B:\n  two</title><published>2026-12-20T01:00:00Z</published><summary> Short. </summary><author><name>Ada L</name></author><author><name>Bo C</name></author><arxiv:primary_category term="cs.RO"/></entry></feed>`;
    const [a] = entries(xml);
    expect(entry(a, { upvotes: 7, organization: { fullname: "Lab" } })).toEqual({ id: "2612.00001", title: "A & B: two", by: "Ada L et al.", date: "2026-12-20", topic: "Robots", org: "Lab", votes: 7, abstract: "Short.", authors: ["Ada L", "Bo C"] });
    expect(start("aaaa bbbb cccc", 9)).toBe("aaaa bbbb …");
  });

  test("TeX typed into a title doesn't show on its card", () => {
    expect(plain("$\\pi_0$: a \\textit{fast} model, 3$\\times$ cheaper at 5\\% of \\$1")).toBe("π_0: a fast model, 3× cheaper at 5% of $1");
  });
});

describe("the daily paper", () => {
  const folders = readdirSync(DAILY);

  test("every folder is on the site, under its date and name", () => {
    expect(explained().map(folder).sort()).toEqual([...folders].sort());
  });

  test.each(explained().map((p) => [folder(p), p] as const))("%s: drawings, sources, and the copies to keep", (name, p) => {
    expect(Object.entries(p.drawings).flatMap(([n, d]) => checkDrawing(n, d))).toEqual([]);
    for (const b of p.body) if ("draw" in b) expect(p.drawings[b.draw], b.draw).toBeDefined();
    expect(p.drawings.card).toBeDefined();
    expect(p.paper.id).toMatch(ID);
    expect(p.refs.length).toBeGreaterThan(0);
    for (const [title, about, href] of p.refs) expect([!!title, !!about, href.startsWith("https://")], href).toEqual([true, true, true]);
    expect(p.refs.some(([, , href]) => href.includes(p.paper.id)), "the paper itself is among the sources").toBe(true);
    // written by scripts/explained.mjs: run it again after changing paper.json
    expect(readFileSync(join(DAILY, name, "README.md"), "utf8")).toBe(markdown(p));
    expect(existsSync(join(DAILY, name, "explained.pdf"))).toBe(true);
  });
});

describe("finding a daily paper", () => {
  test.each(explained().map((p) => [p.slug, p] as const))("%s says what it is where nothing round it does", (_, p) => {
    // what people type is the paper's name and “explained”; a search result cuts a title off after about 60 letters and a description after 160
    expect(p.seo.toLowerCase()).toContain(p.title.toLowerCase());
    expect(p.seo).toContain("explained");
    expect(p.seo.length).toBeLessThanOrEqual(60);
    expect(p.description.length).toBeGreaterThanOrEqual(70);
    expect(p.description.length).toBeLessThanOrEqual(160);
    for (const slug of p.lessons) expect(lessonBySlug(slug), slug).toBeDefined();
    expect(p.lessons.length).toBeGreaterThan(0);
  });

  test("no two have the same name or description", () => {
    for (const k of ["slug", "title", "seo", "description"] as const) expect(new Set(explained().map((p) => p[k])).size, k).toBe(explained().length);
  });

  test("every one is in the sitemap, the feed, the search box and the map for assistants", async () => {
    const urls = sitemap().map((x) => x.url);
    const [rss, map] = [await feed().text(), await llms().text()];
    const index = buildSearchIndex();
    for (const p of explained()) {
      expect(urls).toContain(absolute(explainedHref(p)));
      expect(rss).toContain(`<link>${absolute(explainedHref(p))}</link>`);
      expect(map).toContain(absolute(textHref(p)));
      expect(index.some((e) => e.kind === "paper" && e.href === explainedHref(p)), p.slug).toBe(true);
    }
  });

  test("the article is ours and the paper is its authors’", () => {
    for (const p of explained()) {
      const d = explainedData(p);
      expect(d.author.name).toBe(SITE.name);
      expect(d.citation.author.map((a) => a.name)).toEqual(p.paper.authors);
      expect(d.encoding.map((e) => e.contentUrl)).toEqual([absolute(pdfHref(p)), absolute(textHref(p))]);
    }
  });
});

describe("setting a paper out", () => {
  test("names come off a title page, and where somebody works doesn't", () => {
    expect(namesIn(["Ada Lovelace1, Alan M. Turing2*", "Grace Hopper and Guido van Rossum, Stanford University, Not Counted After"])).toEqual(["Ada Lovelace", "Alan M. Turing", "Grace Hopper", "Guido van Rossum"]);
    for (const s of ["UC Berkeley", "Google DeepMind", "Equal Contribution", "Project Page", "Abstract"]) expect(isName(s), s).toBe(false);
  });

  test("a title loses LaTeX's commands, and is said once", () => {
    expect(titled("\\Large A Long Title About Robots A Long Title About Robots")).toBe("A Long Title About Robots");
  });

  test("every paper has a field, and the listed ones carry their authors", () => {
    expect([fieldOf("cs.CL"), fieldOf("stat.ML"), fieldOf("math.CO")]).toEqual(["Language", "Learning", "Other"]);
    const all = Object.values(known());
    for (const p of all) expect(FIELDS as readonly string[]).toContain(p.topic);
    expect(all.filter((p) => !p.authors?.length)).toEqual([]);
  });

  test("a note on an explained paper leads back to the explanation", () => {
    expect([keptHref("daily/looped-transformers"), keptHref("1706.03762")]).toEqual(["/papers/daily/looped-transformers", "/papers/read?id=1706.03762"]);
  });
});
