const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export const day = (iso: string) => DAY.format(new Date(iso));
export const month = (iso: string) => MONTH.format(new Date(iso));
export const isoDay = (iso: string) => new Date(iso).toISOString().slice(0, 10);

// First sentence, cut at a word boundary: for meta descriptions and diagnostics.
export function sentence(text: string, max = 158) {
  const first = text.replace(/\s+/g, " ").match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  if (first.length <= max) return first;
  return first.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

export function clip(text: string, max = 158) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

// "it runs on your usage" -> "It runs on your usage" (catches lose their "The catch:" label when parsed)
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
