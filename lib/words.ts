// Small helpers for the site's own sentences, whose words live in content/words.json.

/** fills {braces} in a sentence */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k: string) => String(values[k] ?? all));
/** "1 lesson", "4 lessons" */
export const many = (n: number, one: string, more = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : more}`;

/** two digits, so that numbers stand under one another: 03 */
export const two = (n: number) => String(n).padStart(2, "0");
