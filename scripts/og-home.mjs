// The home page's sharing picture, photographed from the real first screen: node scripts/og-home.mjs [address]
// Run it against a built site (npm run build, then serve out/) whenever that screen changes. It writes
// app/opengraph-image.png and its alt text, which Next.js puts in the page's tags.
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const at = process.argv[2] ?? "http://localhost:4310/";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce", colorScheme: "light" });
await page.goto(at);
await page.evaluate(() => document.fonts.ready);
// a picture can't be clicked: no menu, no button and nothing about tapping
await page.evaluate(() => {
  const css = document.createElement("style");
  css.textContent = `.site-bar > :not(:first-child), .hero .go-row, .hero .or, .next-word figcaption { display: none !important; }
    .hero ~ * { visibility: hidden !important; }
    .hero { padding-top: 60px !important; }`;
  document.head.append(css);
});
await page.waitForTimeout(900);
// flat colours, so a small palette is enough: a third of the size
writeFileSync("app/opengraph-image.png", await sharp(await page.screenshot()).png({ palette: true, colours: 128, dither: 0 }).toBuffer());
const title = await page.evaluate(() => document.querySelector(".hero h1").innerText.replace(/\s+/g, " "));
writeFileSync("app/opengraph-image.alt.txt", `${title} Beside it, a sentence with the words that could come next and how likely each one is.\n`);
await browser.close();
