import { describe, expect, it } from "vitest";
import { softmax } from "@/lib/mdx/kit";
import { alike, blank, combine, descend, dot, draw, formula, keep, land, move, shortlist, slide, slopeAt, surprise, tryOnce } from "@/lib/mdx/maths";

// What the tools in a lesson work out in the reader's browser. A tool that shows a wrong number is worse than none.

describe("formulas written as text", () => {
  it.each([
    ["x^2 - 3x + 1", 4, 5],
    ["-x^2", 3, -9],
    ["2^-x", 2, 0.25],
    ["3(x+1)/2", 1, 3],
    ["2x*x", 3, 18],
    ["(x-1)(x+1)", 3, 8],
    ["exp(x)", 1, Math.E],
    ["e^x", 1, Math.E],
    ["max(0, x)", -2, 0],
    ["relu(x) - 0.5", 2, 1.5],
    ["sigmoid(x)", 0, 0.5],
    ["log2(x)", 8, 3],
    ["-ln(x)", 1, -0],
    ["x^2^2", 2, 16],
    ["sin(pi*x)", 0.5, 1],
    ["1 − x", 3, -2],
  ])("%s at %d", (text, x, y) => expect(formula(text)(x)).toBeCloseTo(y, 9));
  it.each(["x +", "(x", "foo(x)", "alert(1)", "x..2", "2 3", ""])("says no to %s", (text) => expect(() => formula(text)).toThrow());
  it("finds slopes", () => {
    expect(slopeAt(formula("x^2"), 3)).toBeCloseTo(6, 5);
    expect(slopeAt(formula("exp(x)"), 0)).toBeCloseTo(1, 5);
  });
  it("rolls downhill, or flies off when the steps are too big", () => {
    const f = formula("x^2");
    expect(descend(f, 4, 0.1, 50).at(-1)).toBeCloseTo(0, 3);
    expect(descend(f, 4, 0.1, 1)[1]).toBeCloseTo(3.2, 6);
    const wild = descend(f, 1, 1.2, 12);
    expect(Math.abs(wild.at(-1)!)).toBeGreaterThan(Math.abs(wild[0]));
  });
});

describe("grids", () => {
  it("multiplies rows by columns", () => {
    expect(combine([[1, 2], [3, 4]], [[5, 6], [7, 8]], "dot").map((r) => r.map((c) => c.value))).toEqual([[19, 22], [43, 50]]);
    expect(combine([[1, 2, 3]], [[1], [2], [3]], "dot")[0][0]).toMatchObject({ value: 14, parts: [[1, 1], [2, 2], [3, 3]] });
    expect(() => combine([[1, 2]], [[1, 2]], "dot")).toThrow();
  });
  it("goes cell by cell, stretching a side of one", () => {
    expect(combine([[1, 2], [3, 4]], [[10, 20]], "plus").map((r) => r.map((c) => c.value))).toEqual([[11, 22], [13, 24]]);
    expect(combine([[1], [2]], [[3, 4]], "times").map((r) => r.map((c) => c.value))).toEqual([[3, 4], [6, 8]]);
    expect(() => combine([[1, 2, 3]], [[1, 2]], "plus")).toThrow();
  });
  it("slides a window", () => {
    expect(slide([[0, 0, 1], [0, 0, 1], [0, 0, 1]], [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])).toEqual([[3]]);
    expect(slide([[1, 2, 3, 4], [5, 6, 7, 8]], [[1, 0], [0, 1]], 2)).toEqual([[7, 11]]);
  });
  it("compares arrows", () => {
    expect(dot([3, 1], [1, 3])).toBe(6);
    expect(alike([2, 0], [5, 0])).toBeCloseTo(1);
    expect(alike([2, 0], [0, 5])).toBeCloseTo(0);
    expect(alike([0, 0], [1, 1])).toBe(0);
  });
});

describe("picking the next word", () => {
  const odds = softmax([3.2, 2.1, 1.6, -0.5]);
  it("keeps the best few and shares 100% again", () => {
    expect(shortlist(odds, 1)).toEqual([1, 0, 0, 0]);
    const two = shortlist(odds, 2);
    expect(two[0] + two[1]).toBeCloseTo(1);
    expect(two[2]).toBe(0);
    // 64.1% alone is short of 80%, and 64.1 + 21.3 is past it
    expect(shortlist(odds, Infinity, 0.8).filter(Boolean)).toHaveLength(2);
    expect(shortlist(odds, Infinity, 0.5).filter(Boolean)).toHaveLength(1);
    shortlist(odds).forEach((v, i) => expect(v).toBeCloseTo(odds[i]));
  });
  it("lands where the roll says", () => {
    expect(draw([0.5, 0.3, 0.2], 0)).toBe(0);
    expect(draw([0.5, 0.3, 0.2], 0.6)).toBe(1);
    expect(draw([0.5, 0.5, 0], 0.999999999999)).toBe(1);
  });
});

describe("what a wrong guess costs", () => {
  it("is entropy, cross-entropy and the gap between them", () => {
    expect(surprise([0.5, 0.5], [0.5, 0.5])).toEqual({ cross: 1, least: 1, extra: 0 });
    const a = surprise([0.5, 0.5], [0.99, 0.01]);
    const b = surprise([0.99, 0.01], [0.5, 0.5]);
    expect(a.extra).toBeCloseTo(2.329, 3);
    expect(b.extra).toBeCloseTo(0.919, 3); // not the same both ways round
    expect(surprise([0.5, 0.5], [1, 0]).extra).toBe(Infinity);
    expect(surprise([1, 0], [0.25, 0.75], Math.E).cross).toBeCloseTo(Math.log(4));
  });
});

describe("numbers in fewer bits", () => {
  it("keeps what the hardware keeps", () => {
    const f32 = new Float32Array(1);
    for (const v of [0.1, 1 / 3, -2.75, 1e-7, 65504, 123456.789, 3e38]) {
      f32[0] = v;
      expect(keep(v, "fp32").value).toBe(f32[0]);
      expect(parseInt(keep(v, "fp32").bits, 2)).toBe(new Uint32Array(f32.buffer)[0]);
    }
    expect(keep(0.1, "fp16").value).toBeCloseTo(0.0999755859375, 12);
    expect(keep(0.1, "bf16").value).toBeCloseTo(0.10009765625, 12);
    expect(keep(65504, "fp16").value).toBe(65504);
    expect(keep(70000, "fp16").value).toBe(Infinity);
    expect(keep(70000, "bf16").value).toBe(70144);
    expect(keep(2 ** -24, "fp16").value).toBe(2 ** -24);
    expect(keep(0, "fp16").bits).toBe("0".repeat(16));
  });
  it("shares the integers out evenly", () => {
    expect(keep(1, "int8", 1)).toEqual({ bits: "01111111", value: 1 });
    expect(keep(0.5, "int4", 1).value).toBeCloseTo(4 / 7);
    expect(keep(-1, "int8", 1).bits).toBe("10000001");
    expect(keep(9, "int8", 1).value).toBe(1);
  });
});

describe("learning from rewards", () => {
  const yard = land(["...o", ".#.x", "S..."]);
  it("reads the map and obeys it", () => {
    expect(yard.start).toEqual([2, 0]);
    expect(move(yard, [0, 2], 1)).toEqual({ to: [0, 3], pay: 1, over: true });
    expect(move(yard, [1, 0], 1)).toEqual({ to: [1, 0], pay: -0.04, over: false }); // rock
    expect(move(yard, [2, 0], 3)).toEqual({ to: [2, 0], pay: -0.04, over: false }); // the edge
    expect(() => land(["...", "..."])).toThrow();
    expect(() => land(["S?o"])).toThrow();
  });
  it("learns the way to dinner", () => {
    let seed = 7;
    const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const q = blank(yard);
    for (let i = 0; i < 300; i++) tryOnce(yard, q, 0.2, roll);
    const after = Array.from({ length: 50 }, () => tryOnce(yard, q, 0, roll));
    expect(after.every((t) => t.won)).toBe(true);
    expect(after[0].path).toHaveLength(6); // five moves is the shortest there is
  });
});
