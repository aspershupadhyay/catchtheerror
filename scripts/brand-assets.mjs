#!/usr/bin/env node
// Renders every raster brand asset from the vector logo, so they never drift from it: app icons, the maskable PWA
// icon, the Apple touch icon, and the social avatar and channel banner. Run `npm run brand` after changing the logo
// (scripts/logo-paths.py draws that).
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const INK = "#1C1B19";

// an svg file -> its viewBox size and the markup inside it
async function load(file) {
  const svg = await readFile(join(ROOT, file), "utf8");
  const [, x, y, w, h] = svg.match(/viewBox="(\S+) (\S+) (\S+) (\S+)"/).map(Number);
  return { x, y, w, h, inner: svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "") };
}
const mark = await load("public/brand/mark-light.svg");
const word = await load("public/brand/wordmark-light.svg");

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

await png(tile(180, 124), "app/apple-icon.png");
// /favicon.ico, which is what search engines and old programs ask for first: a 48-pixel PNG with the header that makes it an .ico
{
  const small = await sharp(Buffer.from(tile(48, 34, { rx: 8 }))).png().toBuffer();
  const top = Buffer.alloc(22);
  top.writeUInt16LE(1, 2);
  top.writeUInt16LE(1, 4);
  top.set([48, 48], 6);
  top.writeUInt16LE(1, 10);
  top.writeUInt16LE(32, 12);
  top.writeUInt32LE(small.length, 14);
  top.writeUInt32LE(22, 18);
  await writeFile(join(ROOT, "app/favicon.ico"), Buffer.concat([top, small]));
  console.log("wrote app/favicon.ico");
}
await png(tile(192, 132), "public/brand/icon-192.png");
await png(tile(512, 352), "public/brand/icon-512.png");
await png(tile(512, 290), "public/brand/maskable-512.png"); // the mark inside the 80% safe zone
await png(tile(1080, 640), "public/brand/avatar.png"); // reads in a circle crop

// channel banner: YouTube shows the centre 1546 x 423 on every device, so the name sits there
const bw = 2560, bh = 1440, lw = 1180, ls = lw / word.w, lh = word.h * ls;
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}">
<rect width="${bw}" height="${bh}" fill="${INK}"/>
<g transform="translate(${(bw - lw) / 2 - word.x * ls} ${(bh - lh) / 2 - word.y * ls}) scale(${ls})">${word.inner}</g></svg>`;
await png(banner, "public/brand/banner.png");
