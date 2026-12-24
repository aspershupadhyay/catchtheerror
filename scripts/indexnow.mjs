// Tells Bing and the other search engines that take part in IndexNow (https://www.indexnow.org) which pages have just
// changed, so a new lesson is found in minutes instead of whenever they next come by. AI assistants that search with
// Bing's index see it sooner too. Runs after a deploy (.github/workflows/deploy.yml); a failure here never fails it.
//
// The key isn't a secret: it's served at /<key>.txt to show that whoever sends this list also runs the site.
//
//   node scripts/indexnow.mjs [out] [--all] [--before=old-sitemap.xml]
//
// --all sends every page, whenever it changed. --before takes the sitemap from before the deploy, and also sends the
// addresses that weren't in it and the ones that are gone from it: a page that moved is new here and a redirect there.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith("--")) ?? "out";
const file = readdirSync(out).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!file) throw new Error(`No IndexNow key in ${out}/`);
const key = file.slice(0, -4);

// the last two days, so a page dated in one time zone and shipped in another isn't missed
const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
const pages = [...readFileSync(join(out, "sitemap.xml"), "utf8").matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)];
const before = args.find((a) => a.startsWith("--before="))?.slice(9);
const were = new Set(before && existsSync(before) ? [...readFileSync(before, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url) : []);
const are = new Set(pages.map(([, url]) => url));
const urlList = [
  ...pages.filter(([, url, day]) => args.includes("--all") || (day && day.slice(0, 10) >= since) || (were.size && !were.has(url))).map(([, url]) => url),
  ...[...were].filter((url) => !are.has(url)),
];

if (!urlList.length) console.log("indexnow: nothing has changed");
else {
  const origin = new URL(urlList[0]);
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: origin.host, key, keyLocation: `${origin.origin}/${file}`, urlList }),
    signal: AbortSignal.timeout(20_000),
  });
  console.log(`indexnow: ${urlList.length} pages, answered ${r.status}`);
  if (!r.ok) process.exitCode = 1;
}
