import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, HUES, oklchHex, toneHex } from "@/lib/color";
import { PLAN_LIMITS } from "@/lib/content-schema";
import { COURSES } from "@/lib/courses";
import { contrastOf, strata } from "@/lib/dig/strata";
import { planOf } from "@/lib/plan";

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
    expect(titles.length).toBeGreaterThanOrEqual(7); // four on a desktop, three of them again on a phone
    // half a step is only sharp on a phone's denser screen
    expect(titles.filter((s) => parseFloat(s.size) % 5.5 !== 0)).toEqual([]);
    expect(titles.slice(0, 4).filter((s) => parseFloat(s.size) % 11 !== 0)).toEqual([]);
  });
  it("draws every layer and animal from the data, never from a colour typed into a component", () => {
    expect(offenders(/#[0-9a-f]{6}\b/gi).filter((o) => /^(components\/dig|app\/\((site|reader)\))/.test(o))).toEqual([]);
  });
});

describe("the rock", () => {
  // as many layers as a course may have, plus both side tunnels
  const sides = [...Array(PLAN_LIMITS.parts).fill(false), true, true];
  it.each(strata(sides).map((r, i) => [i + 1, r] as const))("layer %i: its words read at 4.5:1 or better", (_, r) => {
    expect(contrastOf(r.fg, r.bg)).toBeGreaterThanOrEqual(4.5);
  });
  it("gives neighbouring layers different colours", () => {
    for (const c of COURSES) {
      const rocks = planOf(c.slug).layers.map((l) => l.rock);
      rocks.slice(1).forEach((r, i) => expect(r.bg, `${c.slug}, layer ${i + 2}`).not.toBe(rocks[i].bg));
    }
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
