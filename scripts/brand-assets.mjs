#!/usr/bin/env node
// Renders every raster brand asset from the vector logo, so they never drift from it: app icons, the maskable PWA
// icon, the Apple touch icon, and the social avatar and channel banner. Run `npm run brand` after changing the logo.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const INK = "#1C1B19", PAPER = "#F4F3EF", RED = "#E5372A";

const svg = await readFile(join(ROOT, "public/brand/mark.svg"), "utf8");
const [, vb] = svg.match(/viewBox="([^"]+)"/);
const [, , W, H] = vb.split(" ").map(Number);
const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const lock = await readFile(join(ROOT, "public/brand/lockup-light.svg"), "utf8");

// the mark, scaled to `h` and centred in a `size` square on `bg`, optionally a circle-safe or rounded tile
function tile(size, markH, { bg = INK, rx = 0, parens = PAPER } = {}) {
  const s = markH / H, w = W * s, x = (size - w) / 2, y = (size - markH) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" rx="${rx}" fill="${bg}"/>
<g transform="translate(${x} ${y}) scale(${s})"><path fill="${parens}" d="${ds[0]}"/><path fill="${RED}" d="${ds[1]}"/></g></svg>`;
}

async function png(svgText, out) {
  await sharp(Buffer.from(svgText)).png({ compressionLevel: 9 }).toFile(join(ROOT, out));
  console.log("wrote", out);
}

await png(tile(180, 104), "app/apple-icon.png");
await png(tile(192, 112, { rx: 0 }), "public/brand/icon-192.png");
await png(tile(512, 300, { rx: 0 }), "public/brand/icon-512.png");
await png(tile(512, 220), "public/brand/maskable-512.png"); // the mark inside the 80% safe zone
await png(tile(1080, 560), "public/brand/avatar.png"); // reads in a circle crop

// channel banner: YouTube shows the centre 1546 x 423 on every device, so the lockup sits there
const [, lvb] = lock.match(/viewBox="([^"]+)"/);
const [, , LW, LH] = lvb.split(" ").map(Number);
const inner = lock.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const bw = 2560, bh = 1440, lh = 210, ls = lh / LH, lw = LW * ls;
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}">
<rect width="${bw}" height="${bh}" fill="${INK}"/>
<g transform="translate(${(bw - lw) / 2} ${(bh - lh) / 2}) scale(${ls})">${inner}</g></svg>`;
await png(banner, "public/brand/banner.png");
