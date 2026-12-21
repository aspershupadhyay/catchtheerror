import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, HUES, oklchHex, toneHex } from "@/lib/color";

// The design rules in docs/design-system.md, enforced. Drawings (lesson covers, course art, the home desk) are
// illustrations, scaled with their container, so they may use their own sizes.
const DRAWINGS = ["components/Cover.tsx", "components/CourseArt.tsx", "components/home/Artifacts.tsx"];
const files = globSync(["app/**/*.tsx", "components/**/*.tsx", "mdx-components.tsx"]).filter((f) => !DRAWINGS.includes(f));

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
  it("keeps the hero size to the home page's first screen", () => {
    expect(offenders(/\btext-hero\b/g).filter((o) => !o.startsWith("components/home/Draw.tsx"))).toEqual([]);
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
