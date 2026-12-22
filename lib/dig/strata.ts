// The rock, from the grass down. A course's layers take these in order, however many there are; side tunnels, which
// aren't on the way down, have colours of their own. Text on each is ink or cream, whichever reads better.

const DOWN = ["#f6c987", "#f0a25c", "#e8764a", "#b23c45", "#93375a", "#652f63", "#40295c", "#2b2c6b", "#1f4280", "#1b5a80", "#17616b", "#13504a", "#1d3a35", "#1c1a26"];
const ASIDE = ["#f291ab", "#6cc5c1"];
export const INK = "#1c1b19";
export const CREAM = "#fff3dc";
/** what's at the very bottom, where it talks */
export const CORE = "#ffc933";

const channel = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const light = (hex: string) => [1, 3, 5].map((i, k) => channel(parseInt(hex.slice(i, i + 2), 16) / 255) * [0.2126, 0.7152, 0.0722][k]).reduce((a, b) => a + b);
/** WCAG contrast between two colours */
export const contrastOf = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export type Rock = { bg: string; fg: string };
const rock = (bg: string): Rock => ({ bg, fg: contrastOf(bg, INK) >= contrastOf(bg, CREAM) ? INK : CREAM });
/** one layer's rock on its own, counting down from 0, for a band that isn't in a course */
export const rockAt = (depth: number) => rock(DOWN[depth]);

/** a colour for a course's band in a list of courses: neighbours never match, and it comes round again after a while */
const BANDS = [2, 10, 7, 4, 1, 9, 5, 11, 3, 8, 6];
export const bandRock = (i: number) => rockAt(BANDS[i % BANDS.length]);

/** a colour for every layer, in order: `sides[i]` says whether layer i is a side tunnel */
export function strata(sides: readonly boolean[]): Rock[] {
  let down = 0;
  let aside = 0;
  return sides.map((side) => rock(side ? ASIDE[aside++ % ASIDE.length] : DOWN[Math.min(down++, DOWN.length - 1)]));
}
