import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, HUES, oklchHex, toneHex } from "@/lib/color";
import { SKETCHES, type Sketch } from "@/lib/content-schema";
import { slim } from "@/lib/draw";
import { LESSONS } from "@/lib/courses";
import { drawingsOf } from "@/lib/drawings/files";
import { covers, roomFor } from "@/lib/mdx/room";
import { frame, PAPER, picture, pictureInner, PICTURES } from "@/lib/pictures";
import { SHEET, sketch } from "@/lib/sketches";

// The design rules in docs/design-system.md, enforced.
const files = globSync(["app/**/*.tsx", "components/**/*.tsx", "mdx-components.tsx"]);

const offenders = (re: RegExp) =>
  files.flatMap((f) =>
    readFileSync(f, "utf8")
      .split("\n")
      .flatMap((line, i) => [...line.matchAll(re)].map((m) => `${f}:${i + 1} ${m[0]}`)),
  );

describe("design rules", () => {
  it("finds the source files", () => {
    expect(files.length).toBeGreaterThan(20);
  });
  it("uses only the type scale: no hardcoded px font sizes", () => {
    expect(offenders(/\btext-\[(?:\d+(?:\.\d+)?px|clamp)[^\]]*\]/g)).toEqual([]);
  });
  it("uses only the weight scale: no ad-hoc weights", () => {
    expect(offenders(/\bfont-(?:\[\d+\]|semibold|bold|extrabold|black)\b/g)).toEqual([]);
  });
  it("sizes titles in whole steps of Departure's 11 dots, and nothing slides with the window", () => {
    const css = readFileSync("styles/globals.css", "utf8");
    const sizes = [...css.matchAll(/--text-(hero|h1|display|h2|[\w]+): ([^;]+);/g)].map(([, name, size]) => ({ name, size }));
    expect(sizes.filter((s) => /vw|clamp/.test(s.size))).toEqual([]);
    const titles = sizes.filter((s) => ["hero", "h1", "display", "h2"].includes(s.name));
    expect(titles.length).toBeGreaterThanOrEqual(6); // four on a desktop, and the two biggest again on a phone
    // half a step is only sharp on a phone's denser screen
    expect(titles.filter((s) => parseFloat(s.size) % 5.5 !== 0)).toEqual([]);
    expect(titles.slice(0, 4).filter((s) => parseFloat(s.size) % 11 !== 0)).toEqual([]);
  });
  it("draws with the pens, never with a colour typed into a component", () => {
    expect(offenders(/#[0-9a-f]{6}\b/gi).filter((o) => /^(components\/(site|mdx|reader|learn)|components\/Sketch|app\/\((site|reader)\))/.test(o))).toEqual([]);
  });
  it("uses the handwriting in drawings only", () => {
    const css = globSync("styles/*.css").flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((l) => (/font-family: var\(--font-hand\)/.test(l) ? [`${f}: ${l.trim().split("{")[0]}`] : [])));
    // a figure's own words, a table's headings, a comparison's names, a big number, the replay button
    for (const rule of css) expect(rule).toMatch(/fig|text\[data-pen\]|\.sums th|\.compare|\.stats|\.again|\.tool-says b|\.runs-said b|\.step-name/);
  });
});

describe("the lessons' pictures", () => {
  it("there's one for every lesson: its own card drawing, or the one it still has in code", () => {
    // a lesson rebuilt in the Studio or through the MCP server gets a card without anybody touching code, and that's the one that's used
    for (const l of LESSONS) expect(!!drawingsOf(l.slug)?.card || PICTURES.includes(l.slug), l.slug).toBe(true);
    expect(PICTURES.filter((slug) => !LESSONS.some((l) => l.slug === slug))).toEqual([]);
  });
  it.each([...PICTURES])("%s is whole and on its sheet", (slug) => {
    const marks = picture(slug)!;
    expect(marks.length).toBeGreaterThan(5);
    expect(pictureInner(slug)).not.toMatch(/NaN|undefined/);
    const { x, y, h } = frame(slug);
    expect(h).toBeLessThanOrEqual(PAPER.h + 40);
    // few words, big enough to read on a card
    const words = marks.filter((m) => "text" in m);
    for (const m of words) if ("text" in m) expect(m.size, m.text).toBeGreaterThanOrEqual(10);
    for (const m of marks) {
      if (!("d" in m)) continue;
      const v = m.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      v.forEach((n, i) => {
        const [lo, hi] = i % 2 ? [y, y + h] : [x, x + PAPER.w];
        expect(n, m.d.slice(0, 40)).toBeGreaterThanOrEqual(lo - 2);
        expect(n, m.d.slice(0, 40)).toBeLessThanOrEqual(hi + 2);
      });
    }
  });
});

describe("a chart's note", () => {
  // lines a note could easily land on: rising, falling, a hill and a dip, with the note anywhere along them
  const shapes: [string, (x: number) => number][] = [
    ["rising", (x) => 100 - x],
    ["falling", (x) => x],
    ["a hill", (x) => 100 - 95 * Math.sin((x / 100) * Math.PI)],
    ["a dip", (x) => 95 * Math.sin((x / 100) * Math.PI)],
  ];
  it.each(shapes)("keeps off the line when it's %s", (_, f) => {
    const line = Array.from({ length: 51 }, (_, i): [number, number] => [i * 2, f(i * 2)]);
    for (const at of [10, 30, 50, 70, 90]) {
      const spot: [number, number] = [at, f(at)];
      const usual = { left: at > 55, up: spot[1] > 46, far: 0 };
      const now = covers(roomFor("Here it turns", spot, [line]), "Here it turns", spot, [line]);
      expect(now).toBeLessThanOrEqual(covers(usual, "Here it turns", spot, [line]));
      expect(now, `at ${at}`).toBeLessThan(80);
    }
  });
});

describe("the page's colours", () => {
  // the values behind the names, in both schemes
  const css = readFileSync("styles/globals.css", "utf8");
  const value = (name: string, dark: boolean) => {
    const all = [...css.matchAll(new RegExp(`--color-${name}: (#[0-9a-f]{6})`, "g"))].map((m) => m[1]);
    return all[dark ? all.length - 1 : 0];
  };
  it.each([
    ["ink", 7],
    ["ink-2", 7],
    ["muted", 4.5],
    ["pen", 4.5],
    ["blue", 4.5],
    ["green", 4.5],
  ] as const)("%s reads at %f:1 or better, by day and by night", (name, least) => {
    for (const dark of [false, true]) expect(contrast(value(name, dark), value("desk", dark)), dark ? "dark" : "light").toBeGreaterThanOrEqual(least);
  });
  it("code reads on its own ground too", () => {
    for (const dark of [false, true]) for (const name of ["code-ink", "code-faint", "code-out"]) expect(contrast(value(name, dark), value("code-bg", dark)), `${name}, ${dark ? "dark" : "light"}`).toBeGreaterThanOrEqual(4.5);
  });
  it("ink reads on the marker", () => {
    for (const dark of [false, true]) expect(contrast(value("ink", dark), value("sticky", dark))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the drawings", () => {
  it.each(Object.keys(SKETCHES) as Sketch[])("%s stays on its sheet", (name) => {
    const marks = sketch(name);
    expect(marks.length).toBeGreaterThan(2);
    for (const m of marks) {
      if (!("d" in m)) continue;
      expect(m.d).not.toMatch(/NaN|undefined/);
      const n = m.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      n.forEach((v, i) => {
        expect(v, m.d.slice(0, 60)).toBeGreaterThanOrEqual(-4);
        expect(v, m.d.slice(0, 60)).toBeLessThanOrEqual((i % 2 ? SHEET.h : SHEET.w) + 4);
      });
    }
  });
  it.each(Object.keys(SKETCHES) as Sketch[])("%s is the same drawing in fewer letters", (name) => {
    for (const m of sketch(name)) {
      if (!("d" in m)) continue;
      const small = slim(m.d);
      expect(small).not.toMatch(/NaN|undefined/);
      expect(small.length).toBeLessThan(m.d.length);
      // walk both: the pen ends every stroke in the same place, to a tenth of a unit
      const ends = [...m.d.matchAll(/[MLCQ]([^MLCQZ]*)/g)].map((x) => x[1].trim().split(/[\s,]+/).slice(-2).map(Number));
      let at = [0, 0];
      const walked = [...small.matchAll(/([mlcq])([^mlcqz]*)/g)].map((x) => {
        const v = x[2].match(/-?(\d+\.?\d*|\.\d+)/g)!.map(Number).slice(-2);
        return (at = [at[0] + v[0], at[1] + v[1]]);
      });
      expect(walked.length).toBe(ends.length);
      walked.forEach((w, i) => w.forEach((v, k) => expect(Math.abs(v - ends[i][k])).toBeLessThan(0.11)));
    }
  });
  it("comes out the same every time", () => {
    expect(JSON.stringify(sketch("network"))).toBe(JSON.stringify(sketch("network")));
  });
});

describe("colour formula", () => {
  const tones = Object.keys(HUES) as (keyof typeof HUES)[];
  it("converts OKLCH to the right sRGB", () => {
    expect(oklchHex(1, 0, 0)).toBe("#ffffff");
    expect(oklchHex(0, 0, 0)).toBe("#000000");
  });
  it.each(tones)("%s: ink on the cover reads at 7:1 or better", (t) => {
    expect(contrast(toneHex(t, "deep"), toneHex(t, "cover"))).toBeGreaterThanOrEqual(7);
  });
  it.each(tones)("%s: text on the light and dark cards reads at 4.5:1 or better", (t) => {
    expect(contrast("#1c1b19", toneHex(t, "card"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#f4f3ef", toneHex(t, "darkCard"))).toBeGreaterThanOrEqual(4.5);
  });
  it.each(tones)("%s: the cover stands out from its card", (t) => {
    expect(contrast(toneHex(t, "cover"), toneHex(t, "card"))).toBeGreaterThan(1.1);
  });
});
