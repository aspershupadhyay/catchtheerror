// Small helpers for the site's own sentences, whose words live in content/game.json and content/dig.json.

/** fills {braces} in a sentence */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k: string) => String(values[k] ?? all));
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** 1st, 2nd, 13th */
export const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th"));
/** "a" or "an" before a letter said out loud: an H, a U */
export const an = (letter: string) => ("aefhilmnorsx".includes(letter.toLowerCase()) ? "an" : "a");
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
export const count = (n: number) => COUNT[n] ?? String(n);
/** splits what the AI said into the parts that are right and the {parts} that aren't */
export const slipParts = (says: string) => says.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { text: p.slice(1, -1), wrong: true } : { text: p, wrong: false }));
