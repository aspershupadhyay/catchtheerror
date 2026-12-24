import { describe, expect, it } from "vitest";
import snapshot from "@/content/snapshot.json";
import { forPhone, ROOM, sheet, svg } from "@/lib/drawings";
import { checkDrawing, checkDrawings, KINDS } from "@/lib/drawings/check";
import { drawingsFile } from "@/lib/drawings/format";
import { draw, sayOf, THINGS, type Drawing, type Drawings, type Item } from "@/lib/drawings/spec";
import { pad } from "@/lib/pad";
import { preview } from "@/worker/studio/preview";

// Drawings are content: lists of instructions in content/drawings/, drawn by one engine. These tests are what stands between a
// drawing somebody writes in the Studio, or Claude writes through the MCP server, and the live site.

const all = snapshot.drawings as unknown as Record<string, Drawings>;

describe("every lesson's drawings", () => {
  it.each(Object.entries(all))("%s: nothing wrong with them, and the text uses them all", (slug, drawings) => {
    expect(checkDrawings(drawings, (snapshot.bodies as Record<string, string>)[slug])).toEqual([]);
  });
  it.each(Object.entries(all))("%s: the file reads line by line, and says the same", (_, drawings) => {
    const file = drawingsFile(drawings);
    expect(JSON.parse(file)).toEqual(drawings);
    expect(file.split("\n").length).toBeGreaterThan(Object.values(drawings).reduce((n, d) => n + d.wide.length, 0));
  });
});

describe("the language", () => {
  it.each(Object.entries(KINDS))("the example of %s that writers copy draws, and passes", (kind, { example }) => {
    const narrow = kind === "thing" || kind === "oval" ? undefined : ([{ text: "for a phone", at: [120, 40] }] as Item[]);
    expect(checkDrawing("one-kind", { alt: "An example of one kind of instruction, for a test.", wide: [example], ...(narrow ? { narrow } : {}) })).toEqual([]);
    expect(svg([example], "x", ROOM.wide).inner).not.toMatch(/NaN|undefined/);
  });
  it.each(Object.keys(THINGS))("a %s can be drawn", (thing) => {
    const { inner } = svg([{ thing, at: [150, 150], text: "hello" }], "x", ROOM.narrow);
    expect(inner).not.toMatch(/NaN|undefined/);
    expect(inner.length).toBeGreaterThan(80);
  });
  it("comes out the same every time, on the server and in the browser", () => {
    expect(svg(all.tokens.hero.wide, "tokens/hero", ROOM.wide)).toEqual(svg(all.tokens.hero.wide, "tokens/hero", ROOM.wide));
  });
  it("draws two hundred beans as six beans over and over, so they take up hardly any room", () => {
    const beans = (n: number) => Array.from({ length: n }, (_, i) => ({ oval: [20 + (i % 20) * 21.7, 20 + Math.floor(i / 20) * 15.3, 10, 7], fill: "red" }) as Item);
    const strokes = (n: number) => [...svg(beans(n), "x", ROOM.wide).inner.matchAll(/ d="m[-\d. ]+([a-z][^"]*)"/g)].map((m) => m[1]);
    // the first six are each their own
    expect(new Set(strokes(6)).size).toBe(12);
    expect(strokes(200)).toHaveLength(400);
    expect(new Set(strokes(200)).size).toBeLessThan(30);
  });
  it("picks one part out and turns the rest grey", () => {
    const pens = (lit?: string) => {
      const p = pad("x");
      draw(p, all.tokens.hero.wide, lit);
      return new Set(p.marks.map((m) => m.pen));
    };
    expect(pens()).toContain("violet");
    expect([...pens("pieces")].sort()).toEqual(["blue", "ink", "orange", "soft"]);
    expect(sheet(all.tokens.hero.wide, "x", "pieces").height).toBeLessThan(sheet(all.tokens.hero.wide, "x").height);
  });
});

describe("the sentence typed under an opened drawing", () => {
  it.each(Object.entries(all))("%s: every drawing has one of its own, short enough to read while you look", (_, drawings) => {
    for (const [name, d] of Object.entries(drawings)) if (name !== "card") expect(d.say, name).toMatch(/^.{12,110}$/);
  });
  it("is the start of the description where there's none, and is checked where there is", () => {
    const d: Drawing = { alt: "A wall of drawers with a word on each. One of them is red.", wide: [{ text: "a", at: [20, 20] }] };
    expect(sayOf(d)).toBe("A wall of drawers with a word on each.");
    expect(sayOf({ ...d, say: "One word has no drawer." })).toBe("One word has no drawer.");
    expect(checkDrawing("test", { ...d, say: "Too short" }).join()).toMatch(/say is the sentence under it when it's opened, 12 to 110/);
    expect(JSON.parse(drawingsFile({ test: { ...d, say: "One word has no drawer." } })).test.say).toBe("One word has no drawer.");
  });
});

describe("a drawing that's wrong", () => {
  const with_ = (wide: unknown[], narrow?: unknown[]) => checkDrawing("test", { alt: "Something to test the checks with, in words.", wide, ...(narrow ? { narrow } : {}) } as Drawing).join("\n");
  it("is told what's wrong, by line, in words", () => {
    expect(with_([{ box: [0, 0, 10] }])).toMatch(/line 1 \(box\): box should be \[left, top, width, height\]/);
    expect(with_([{ text: "a", at: [20, 20], colour: "blue" }])).toMatch(/no "colour"/);
    expect(with_([{ text: "a", at: [20, 20], pen: "pink" }])).toMatch(/one of ink, soft, blue/);
    expect(with_([{ thing: "dinosaur", at: [20, 20] }])).toMatch(/no drawing of "dinosaur"/);
    expect(with_([{ circle: 4 }])).toMatch(/doesn't say what to draw/);
    // a graph half typed: said, and never a crash
    expect(with_([{ plot: [40, 20, 200, 100], x: [0, 0], y: [0, 10], lines: [{ points: [[0, 0], [0, 10]] }] }])).toMatch(/nothing between its ends/);
  });
  it("can't run off the page, pile words up, shrink them or leave the phone out", () => {
    expect(with_([{ text: "much too far to the right", at: [340, 40] }])).toMatch(/runs off the sheet|narrow version/);
    expect(with_([{ text: "one on top", at: [100, 40] }, { text: "of the other", at: [104, 44] }])).toMatch(/on top of each other/);
    // across an edge, or leaning on it; inside is fine, and so is a little way off
    expect(with_([{ box: [120, 20, 80, 30] }, { text: "See you at the", at: [20, 40], size: 18, align: "start" }])).toMatch(/touches the edge of a box/);
    expect(with_([{ thing: "phone", at: [20, 10], size: 150 }, { text: "airport", at: [165, 60] }])).toMatch(/touches the edge of the phone/);
    expect(with_([{ box: [160, 20, 80, 30] }, { text: "See you at the", at: [20, 40], size: 18, align: "start" }, { text: "in", at: [200, 41] }])).toBe("");
    expect(with_([{ text: "tiny", at: [100, 40], size: 9 }])).toMatch(/too small to read/);
    expect(with_([{ box: [20, 20, 600, 40] }])).toMatch(/needs a narrow version/);
    expect(with_([{ box: [20, 20, 60, 900] }])).toMatch(/900|tall/);
  });
  it("has to be there if the text shows it, and be shown if it's there", () => {
    const d = { hero: all.tokens.hero, card: all.tokens.card };
    expect(checkDrawings(d, '<Drawing name="missing" />').join()).toMatch(/"missing"/);
    expect(checkDrawings(d, '<Drawing name="hero" lit="nothing" />').join()).toMatch(/nothing in it is part/);
    expect(checkDrawings({ ...d, extra: all.tokens.letters }, "").join()).toMatch(/isn't used/);
    expect(checkDrawings({ card: d.card }, "").join()).toMatch(/"hero"/);
    // the page shows it at the top: not again right away, but it may come back further down
    expect(checkDrawings(d, 'First words.\n\n<Drawing name="hero" />\n').join()).toMatch(/under the title already/);
    expect(checkDrawings(d, `${"word ".repeat(300)}\n\n<Drawing name="hero" />\n`)).toEqual([]);
  });
});

describe("the preview a writer gets through the MCP server", () => {
  it("is a real PNG with both versions side by side", async () => {
    const png = Buffer.from(await preview("hero", all.tokens.hero), "base64");
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(ROOM.wide + ROOM.narrow + 64);
    expect(png.readUInt32BE(20)).toBe(Math.max(sheet(all.tokens.hero.wide, "hero").height, sheet(forPhone(all.tokens.hero), "hero").height) + 32);
  });
});
