// The home page's sharing picture, photographed from the real first screen: node scripts/og-home.mjs [address]
// Run it against a built site (npm run build, then serve out/) whenever that screen changes. It writes
// app/opengraph-image.png and its alt text, which Next.js puts in the page's tags.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const at = process.argv[2] ?? "http://localhost:4310/";
const { site } = JSON.parse(readFileSync("content/site.json", "utf8"));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce", colorScheme: "light" });
await page.goto(at);
await page.evaluate(() => document.fonts.ready);
// a picture can't be typed in or clicked: no menu, no form, bigger words, and what the site is for
await page.evaluate((tagline) => {
  const css = document.createElement("style");
  css.textContent = `.site-bar > :not(:first-child), .stage form { display: none !important; }
    .stage .st-say { width: 600px !important; max-width: none !important; }
    .stage h1 { font-size: 78px !important; max-width: none !important; }
    .stage h1 + p { font-size: 29px !important; line-height: 1.32 !important; max-width: 470px !important; margin-top: 18px !important; }`;
  document.head.append(css);
  document.querySelector(".stage h1 + p").textContent = tagline;
}, site.tagline);
await page.waitForTimeout(1200);
// flat colours, so a small palette is enough: a third of the size
writeFileSync("app/opengraph-image.png", await sharp(await page.screenshot()).png({ palette: true, colours: 128, dither: 0 }).toBuffer());
const [title, name] = await page.evaluate(() => [document.querySelector(".stage h1").innerText.replace(/\s+/g, " "), document.querySelector(".st-name").getAttribute("aria-label") ?? document.querySelector(".st-name").textContent]);
writeFileSync("app/opengraph-image.alt.txt", `${title} A pink dinosaur tied in a knot, over the name ${name}, with the wrong letters marked in red.\n`);
await browser.close();
