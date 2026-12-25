import art from "@/content/papers/art.json";
import { ROOM, svg, type Drawing, type Item } from "@/lib/drawings";
import { esc } from "@/lib/once";

// The sheet on a paper's card: its real first page as we'd sketch it. The title and who wrote it, a drawing in the site's pens, and
// the start of its own summary set small, the way a page looks from across a desk. It's one SVG, so it shrinks with the card.

const W = 170;
const H = 222;
const M = 12;
const IN = W - 2 * M;

/** words into lines of at most `most` letters; past `lines`, the last one ends in an ellipsis */
export function wrap(text: string, most: number, lines = Infinity) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= most || !line) line = next;
    else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  if (out.length <= lines) return out;
  const kept = out.slice(0, lines);
  if (lines > 0) kept[lines - 1] = `${kept[lines - 1].slice(0, most - 1).replace(/[\s,.;:]+$/, "")}…`;
  return kept;
}

/** a drawing made for 400 across is shown at 146: its strokes are made heavier, or they'd fade to nothing */
const heavier = (inner: string) => inner.replace(/stroke-width="([\d.]+)"/g, (_, w: string) => `stroke-width="${Math.round(Number(w) * 17) / 10}"`);

export function sheet({ name, title, by, abstract, art }: { name: string; title: string; by: string; abstract: string; art: readonly Item[] }) {
  const out: string[] = [];
  let y = 19;
  for (const l of wrap(title, 31, 3)) {
    out.push(`<text class="ps-t" x="${W / 2}" y="${y}">${esc(l)}</text>`);
    y += 10.4;
  }
  out.push(`<text class="ps-a" x="${W / 2}" y="${y - 1.5}">${esc(by)}</text>`);
  y += 6;
  const drawn = svg(art, name, ROOM.card);
  const [, , , tall] = drawn.box.split(" ").map(Number);
  const height = Math.round(Math.min(94, (tall * IN) / ROOM.card) * 10) / 10;
  out.push(`<svg x="${M}" y="${y}" width="${IN}" height="${height}" viewBox="${drawn.box}">${heavier(drawn.inner)}</svg>`);
  y += height + 11;
  out.push(`<text class="ps-h" x="${W / 2}" y="${y}">Abstract</text>`);
  y += 8;
  const room = Math.max(0, Math.floor((H - 7 - y) / 6) + 1);
  const lines = wrap(abstract, 68, room);
  lines.forEach((l, i) => {
    // every full line reaches both sides, as in print
    const full = i < lines.length - 1 && l.length > 52;
    out.push(`<text class="ps-b" x="${M}" y="${Math.round((y + i * 6) * 10) / 10}"${full ? ` textLength="${IN}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(l)}</text>`);
  });
  return `<svg class="ps" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out.join("")}</svg>`;
}

const ART = art as unknown as readonly { name: string; words: string; drawing: Drawing }[];
const about = ART.map((a) => ({ ...a, find: a.words ? new RegExp(`\\b(${a.words})`, "i") : null }));

/**
 * What's drawn on a new paper's sheet: what it's about, from content/papers/art.json. The title is asked first, then the start of the
 * summary; the list is in order, the narrower subjects before the wider ones.
 */
export function subjectArt(title: string, abstract: string): Item[] {
  const found = about.find((a) => a.find?.test(title)) ?? about.find((a) => a.find?.test(abstract));
  return (found ?? about[about.length - 1]).drawing.wide;
}
