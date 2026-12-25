import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { check, numberIn, sumsIn } from "@/lib/check-answer";

const is = (typed: string, ...bold: string[]) => check(typed, sumsIn("", bold)).is;

describe("a number somebody types", () => {
  it("is read the way people write it", () => {
    for (const [typed, value] of [["12", 12], ["1,300", 1300], ["1 300", 1300], ["7,5", 7.5], ["€7.50", 7.5], ["−4", -4], ["- 4", null], ["+0.4", 0.4], [".5", 0.5], ["3/4", 0.75], ["87%", 87], ["8 million", 8e6], ["12 metres", 12], ["= 9", 9], ["yes", null], ["", null], ["1/0", null]] as const)
      expect(numberIn(typed)?.value ?? null, typed).toBe(value);
  });
  it("is right if it's the number, however it's written or rounded", () => {
    for (const [typed, bold] of [["12", "12 metres a second"], ["7.5", "7.50 dollars"], ["0.87", "87%"], ["82%", "0.82"], ["8000000", "8 million"], ["8", "8 million"], ["-0.1", "−0.1"], ["0.4", "+0.4"], ["5.1", "5.06"], ["0.4737", "0.47"], ["1/3", "0.33"], ["14.6", "about 15"]] as const) expect(is(typed, bold), `${typed} for ${bold}`).toBe("right");
  });
  it("and if it isn't, it's told what kind of wrong it is", () => {
    for (const [typed, bold, kind] of [["4", "−4", "sign"], ["373", "372", "close"], ["0.45", "0.47", "close"], ["120", "12", "point"], ["5", "5.06", "close"], ["30", "12", "no"], ["12.4", "12", "close"], ["no idea", "12", "none"]] as const) expect(is(typed, bold), `${typed} for ${bold}`).toBe(kind);
  });
  it("a number from the question isn't one to find", () => {
    expect(sumsIn("What’s 30% of 1,200?", ["1,200", "360", "360"]).map((s) => s.value)).toEqual([360]);
    expect(sumsIn("", ["5 and 6", "the first", "1 of 8", "(3, 7)", "x = 2"])).toEqual([]);
  });
});

it("every exercise with a number to find says yes to its own answer", () => {
  let sums = 0;
  for (const f of readdirSync("content/lessons")) {
    for (const [, question, words, answer] of readFileSync(`content/lessons/${f}`, "utf8").matchAll(/<Try>([\s\S]*?)<Answer( words)?>([\s\S]*?)<\/Answer>/g)) {
      if (words) continue;
      const all = sumsIn(question.replace(/<[^>]+>/g, ""), [...answer.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]));
      for (const s of all) {
        const v = check(s.shown.replace(/^\D*?(?=[+−-]?\d)/, ""), all);
        expect(v.is === "right" && all[v.at].value, `${f}: ${s.shown}`).toBe(s.value);
        sums++;
      }
    }
  }
  expect(sums).toBeGreaterThan(500);
});
