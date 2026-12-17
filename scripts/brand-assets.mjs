#!/usr/bin/env node
// Renders every raster brand asset from the vector logo, so they never drift from it: app icons, the maskable PWA
// icon, the Apple touch icon, and the social avatar and channel banner. Run `npm run brand` after changing the logo.
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const INK = "#1C1B19";

// an svg file -> its viewBox size and the markup inside it
async function load(file) {
  const svg = await readFile(join(ROOT, file), "utf8");
  const [, , , w, h] = svg.match(/viewBox="(\S+) (\S+) (\S+) (\S+)"/).map(Number);
  return { w, h, inner: svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "") };
}
const mark = await load("public/brand/mark-light.svg");
const lock = await load("public/brand/lockup-light.svg");

// the mark, scaled to `markH` and centred in a `size` square of ink, with optional rounded corners
function tile(size, markH, { rx = 0 } = {}) {
  const s = markH / mark.h, x = (size - mark.w * s) / 2, y = (size - markH) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" rx="${rx}" fill="${INK}"/>
<g transform="translate(${x} ${y}) scale(${s})">${mark.inner}</g></svg>`;
}

async function png(svgText, out) {
  await sharp(Buffer.from(svgText)).png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 }).toFile(join(ROOT, out));
  console.log("wrote", out);
}

await png(tile(180, 112), "app/apple-icon.png");
await png(tile(192, 120), "public/brand/icon-192.png");
await png(tile(512, 320), "public/brand/icon-512.png");
await png(tile(512, 250), "public/brand/maskable-512.png"); // the mark inside the 80% safe zone
await png(tile(1080, 560), "public/brand/avatar.png"); // reads in a circle crop

// channel banner: YouTube shows the centre 1546 x 423 on every device, so the lockup sits there
const bw = 2560, bh = 1440, lh = 190, ls = lh / lock.h, lw = lock.w * ls;
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}">
<rect width="${bw}" height="${bh}" fill="${INK}"/>
<g transform="translate(${(bw - lw) / 2} ${(bh - lh) / 2}) scale(${ls})">${lock.inner}</g></svg>`;
await png(banner, "public/brand/banner.png");
