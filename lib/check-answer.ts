// Checks a number that a reader typed against the ones in an exercise's own answer. Nobody writes the right number down a second time: it's
// the bold one in the worked answer, which is on the page already. Everything here runs in the reader's browser.

/** a bold number in an answer: "**7.50 dollars**", "**about 34**", "**−0.1**", "**8 million**", "**87%**" */
export type Sum = { shown: string; value: number; places: number; loose: boolean; also: number[] };

const BOLD = /^(about |around |roughly |nearly |just |only |over )?[€$£]?([+−-]?\d[\d,]*(?:\.\d+)?)( ?%| [^\d()=×÷+]{1,24})?$/;
const TIMES: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9 };
const plain = (s: string) => Number(s.replace(/,/g, "").replace(/−/g, "-"));

/** The numbers a reader has to find: the bold ones in the answer that aren't in the question already. */
export function sumsIn(question: string, bold: string[]): Sum[] {
  const given = new Set((question.match(/[−-]?\d[\d,]*(?:\.\d+)?/g) ?? []).map(plain));
  const out: Sum[] = [];
  for (const text of bold) {
    const shown = text.trim().replace(/[.,]$/, "");
    const m = shown.match(BOLD);
    if (!m) continue;
    const value = plain(m[2]);
    if (!Number.isFinite(value) || given.has(value) || out.some((s) => s.value === value)) continue;
    const unit = (m[3] ?? "").trim();
    const times = TIMES[unit.split(" ")[0]];
    const also = [];
    if (times) also.push(value * times);
    if (unit === "%") also.push(value / 100); // 87% is 0.87
    else if (!unit && value > 0 && value < 1) also.push(value * 100);
    out.push({ shown, value, places: m[2].split(".")[1]?.length ?? 0, loose: !!m[1], also });
  }
  return out;
}

/** What somebody typed, as a number: "1,300", "7,5", "€8", "12 m", "3/4", "−4", "8 million". Null if there's no number in it. */
export function numberIn(typed: string): { value: number; places: number } | null {
  let s = typed.trim().toLowerCase().replace(/[−–]/g, "-").replace(/^[=€$£~\s]+/, "");
  const part = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (part) return Number(part[2]) ? { value: Number(part[1]) / Number(part[2]), places: 9 } : null;
  // a comma with one or two figures after it, and no point: how most of the world writes a decimal
  if (/^[+-]?\d+,\d{1,2}(?!\d|,)/.test(s) && !s.includes(".")) s = s.replace(",", ".");
  const m = s.match(/^([+-]?(?:\d[\d,\s]*)?(?:\.\d+)?)\s*([a-z%]*)/);
  const digits = m?.[1].replace(/[,\s]/g, "") ?? "";
  if (!m || !/\d/.test(digits)) return null;
  const value = Number(digits) * (TIMES[m[2]] ?? 1);
  return Number.isFinite(value) ? { value, places: digits.split(".")[1]?.length ?? 0 } : null;
}

const off = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);

/** The same number, as somebody who has worked it out would write it: rounded a little more or a little less than the answer is. */
function same(mine: { value: number; places: number }, right: number, places: number, loose: boolean) {
  if (off(mine.value, right) < 1e-9 || mine.value === right) return true;
  if (loose && off(mine.value, right) <= 0.05) return true;
  if (off(mine.value, right) > 0.02) return false;
  const least = Math.min(mine.places, places);
  if (mine.places === places || (places > 0 && mine.places === 0)) return false; // 373 isn't 372, and 5 isn't 5.06
  return Math.abs(Number(mine.value.toFixed(least)) - Number(right.toFixed(least))) < 1e-9;
}

export type Verdict = { is: "right"; at: number } | { is: "close" | "sign" | "point" | "no" | "none" };

export function check(typed: string, sums: Sum[]): Verdict {
  const mine = numberIn(typed);
  if (!mine) return { is: "none" };
  const any = (test: (right: number, s: Sum) => boolean) => sums.findIndex((s) => [s.value, ...s.also].some((v) => test(v, s)));
  const at = any((v, s) => same(mine, v, v === s.value ? s.places : 9, s.loose));
  if (at >= 0) return { is: "right", at };
  if (mine.value && any((v) => off(-mine.value, v) < 1e-9) >= 0) return { is: "sign" };
  if (any((v) => v !== 0 && off(mine.value, v) <= 0.05) >= 0) return { is: "close" };
  if (mine.value && any((v) => v !== 0 && [0.001, 0.01, 0.1, 10, 100, 1000].some((k) => off(mine.value * k, v) < 1e-9)) >= 0) return { is: "point" };
  return { is: "no" };
}
