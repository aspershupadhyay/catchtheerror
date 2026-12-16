import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";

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
  it("keeps the hero size to the home page", () => {
    expect(offenders(/\btext-hero\b/g).filter((o) => !o.startsWith("app/page.tsx"))).toEqual([]);
  });
});
