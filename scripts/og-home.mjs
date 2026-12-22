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
// a picture can't be clicked: no menu and no button, and bigger words
await page.evaluate(() => {
  const css = document.createElement("style");
  css.textContent = `.site-bar > :not(:first-child), .hero .go-row { display: none !important; }
    .sky.hero { height: 630px !important; }
    .sky.hero h1 { font-size: 66px !important; }
    .sky.hero p { font-size: 29px !important; line-height: 1.36 !important; max-width: 560px !important; margin-top: 22px !important; }`;
  document.head.append(css);
  dispatchEvent(new Event("resize"));
});
await page.waitForTimeout(1200);
// flat colours, so a small palette is enough: a third of the size
writeFileSync("app/opengraph-image.png", await sharp(await page.screenshot()).png({ palette: true, colours: 128, dither: 0 }).toBuffer());
const title = await page.evaluate(() => document.querySelector(".hero h1").innerText.replace(/\s+/g, " "));
writeFileSync("app/opengraph-image.alt.txt", `${title} A row of dinosaurs walks along the bottom, one for each course.\n`);
await browser.close();
