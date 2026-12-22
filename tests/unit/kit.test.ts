import { splitRaised } from "@/lib/mdx/raised.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TERMS } from "@/lib/glossary";
import { byX, domain, fenceMeta, lineSet, num, overlapNote, pct, softmax, ticks } from "@/lib/mdx/kit";

// The maths the lesson kit draws with. A chart or a lab that shows a wrong number is worse than none.
describe("softmax", () => {
  it("matches the worked example in the Softmax lesson", () => {
    const p = softmax([3.2, 2.1, 1.6, -0.5]).map((x) => +(x * 100).toFixed(1));
    expect(p).toEqual([64.1, 21.3, 12.9, 1.6]);
  });
  it("adds up to 1, whatever the scores", () => {
    for (const z of [[0], [1, 2, 3], [-5, 0, 5, 50], [1000, 999]]) expect(softmax(z).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });
  it("doesn't overflow on big scores, and doesn't care about a shift", () => {
    const big = softmax([1000, 999]);
    expect(big.every(Number.isFinite)).toBe(true);
    expect(big[0]).toBeCloseTo(0.7311, 4);
    expect(softmax([13.2, 12.1, 11.6, 9.5])).toEqual(softmax([3.2, 2.1, 1.6, -0.5]).map((x) => expect.closeTo(x, 12)));
  });
  it("temperature: low sharpens, high evens out", () => {
    const z = [3.2, 2.1, 1.6, -0.5];
    expect(softmax(z, 0.1)[0]).toBeGreaterThan(0.999);
    expect(softmax(z, 3)[0]).toBeCloseTo(0.389, 3);
    expect(softmax(z, 0)[0]).toBe(1);
  });
});

describe("chart scales", () => {
  it("ticks land on round numbers", () => {
    expect(ticks(0, 100, 4)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(ticks(0.1, 3, 5)).toEqual([0.5, 1, 1.5, 2, 2.5, 3]);
    expect(ticks(2, 2)).toEqual([2]);
  });
  it("domains widen to whole ticks, unless fixed", () => {
    expect(domain([1.3, 3.8])).toEqual([1, 4]);
    expect(domain([1.3, 3.8], 0, 10)).toEqual([0, 10]);
  });
  it("positions clamp to the box", () => {
    expect(pct(5, [0, 10])).toBe(50);
    expect(pct(-1, [0, 10])).toBe(0);
    expect(pct(11, [0, 10])).toBe(100);
  });
});

describe("benchmark verdicts", () => {
  it("calls overlapping error bars a tie, and names who's clearly behind", () => {
    expect(
      overlapNote([
        { label: "A", value: 71.2, ci: 2.1 },
        { label: "B", value: 69.8, ci: 2.3 },
        { label: "C", value: 63.5, ci: 2 },
      ]),
    ).toBe("A and B overlap: no real lead. C is clearly behind.");
  });
  it("calls a clear gap a lead", () => {
    expect(overlapNote([{ label: "A", value: 80, ci: 1 }, { label: "B", value: 70, ci: 1 }])).toBe("A is clearly ahead of B.");
  });
  it("says nothing without error bars", () => {
    expect(overlapNote([{ label: "A", value: 80 }, { label: "B", value: 70 }])).toBeNull();
  });
});

describe("code fences", () => {
  it("read file names, marks and quoted values", () => {
    expect(fenceMeta('file=softmax.py mark=4 title="Two words"')).toEqual({ file: "softmax.py", mark: "4", title: "Two words" });
    expect(fenceMeta("")).toEqual({});
  });
  it("read line ranges", () => {
    expect([...lineSet("1,4-6")]).toEqual([1, 4, 5, 6]);
    expect([...lineSet("x, 3")]).toEqual([3]);
  });
});

describe("numbers and lines as words", () => {
  it("writes a true minus, and never minus nothing", () => {
    expect(num(-1.25, 2)).toBe("−1.25");
    expect(num(-0.001, 2)).toBe("0.00");
    expect(num(0, 0)).toBe("0");
  });
  it("puts lines with different stops in one table without mixing them up", () => {
    expect(byX([{ data: [[0, 1], [10, 3]] }, { data: [[0, 5], [5, 6], [10, 7]] }])).toEqual([[0, 1, 5], [5, undefined, 6], [10, 3, 7]]);
  });
});

describe("lessons use the kit correctly", () => {
  const bodies = readdirSync("content/lessons").map((f) => [f, readFileSync(`content/lessons/${f}`, "utf8")] as const);
  it("every <Term> points at a glossary entry", () => {
    const ids = new Set(TERMS.map((t) => t.id));
    const missing = bodies.flatMap(([f, b]) => [...b.matchAll(/<Term id="([^"]+)"/g)].filter((m) => !ids.has(m[1])).map((m) => `${f}: ${m[1]}`));
    expect(missing).toEqual([]);
  });
  it("every checkpoint's answer is one of its options", () => {
    const bad = bodies.flatMap(([f, b]) =>
      [...b.matchAll(/<(?:Checkpoint|Quiz)[\s\S]*?options=\{\[([\s\S]*?)\]\}[\s\S]*?answer=\{(\d+)\}/g)]
        .filter((m) => Number(m[2]) >= (m[1].match(/"[^"]*"/g) ?? []).length)
        .map((m) => `${f}: answer ${m[2]}`),
    );
    expect(bad).toEqual([]);
  });
});

describe("raised digits", () => {
  it("splits them out, back in normal digits", () => {
    expect(splitRaised("0.98³⁵ ≈ 0.49")).toEqual([
      { text: "0.98", up: false },
      { text: "35", up: true },
      { text: " ≈ 0.49", up: false },
    ]);
    expect(splitRaised("pⁿ")[1]).toEqual({ text: "n", up: true });
    expect(splitRaised("no powers")).toEqual([{ text: "no powers", up: false }]);
  });
});
