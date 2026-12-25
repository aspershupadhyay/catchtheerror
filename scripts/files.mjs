// Post-build, last: leaves out what no reader asks for, and says how long a browser may keep what's left.
//
//   node scripts/files.mjs out
//
// 1. Next writes each page's data in three files, for its own links. Ours (lib/nav.ts) need one, so everything a page change takes goes into
//    <page>.page.json: the page's data, and the drawings on it (lib/once.ts). The three are taken out. The studio's stay, because it's an app.
// 2. Every built file the public pages name, and every font, gets a line in _headers: keep it for a year. By name, so a file that isn't there never gets
//    it (public/_headers says why). Cloudflare takes 100 rules.
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";

const out = process.argv[2] ?? "out";
const all = (await readdir(out, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => relative(out, join(e.parentPath, e.name)));
const ours = (f) => !/^admin([./]|$)/.test(f);

const pages = new Set(all.filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)));
const data = all.filter((f) => ours(f) && f.endsWith(".txt") && (/(^|\/)__next\./.test(f) || pages.has(f.slice(0, -4))));
const pieces = new Set(await readdir(".next/once"));
const once = new Map();
const piece = async (key) => {
  if (!once.has(key)) once.set(key, await readFile(join(".next/once", key), "utf8"));
  return once.get(key);
};
let changes = 0;
let heaviest = 0;
for (const f of data.filter((f) => pages.has(f.slice(0, -4)) && !/^(404|_not-found)/.test(f))) {
  const page = await readFile(join(out, f), "utf8");
  const keys = [...new Set([...page.matchAll(/"k":"([0-9a-z]+-[0-9a-z]+)"/g)].map((m) => m[1]).filter((k) => pieces.has(k)))];
  const file = JSON.stringify({ page, once: Object.fromEntries(await Promise.all(keys.map(async (k) => [k, await piece(k)]))) });
  // every drawing that's in the page has to be in its file, or somebody would find an empty place
  const html = await readFile(join(out, `${f.slice(0, -4)}.html`), "utf8");
  for (const [, k] of html.matchAll(/ data-once="([^"]+)"/g)) if (!keys.includes(k)) throw new Error(`files: ${k} is on ${f.slice(0, -4)} and not in the file for changing to it`);
  await writeFile(join(out, `${f.slice(0, -4)}.page.json`), file);
  changes++;
  heaviest = Math.max(heaviest, gzipSync(file).length);
}
if (changes < 100) throw new Error(`files: only ${changes} pages can be changed to in place`);
await Promise.all(data.map((f) => rm(join(out, f))));

const named = new Set();
for (const f of all.filter((f) => f.endsWith(".html") && ours(f))) for (const m of (await readFile(join(out, f), "utf8")).matchAll(/\/_next\/static\/[\w./~-]+\.(?:js|css|woff2)/g)) named.add(m[0]);
// a style sheet names the fonts
for (const f of [...named].filter((f) => f.endsWith(".css"))) for (const m of (await readFile(join(out, f), "utf8")).matchAll(/\/_next\/static\/media\/[\w.~-]+\.woff2/g)) named.add(m[0]);

for (const f of all.filter((f) => /^fonts\/.+\.woff2$/.test(f))) named.add(`/${f}`);
// the Python behind the Run buttons: its folder is named after its version (scripts/runs.mjs)
for (const f of all.filter((f) => f.startsWith("python/lib/"))) named.add(`/${f}`);
// pdf.js's worker, for a paper arXiv only has as a PDF: its version is in the address, and no page names it
for (const f of all.filter((f) => f.startsWith("pdfjs/"))) named.add(`/${f}`);

const head = await readFile(join(out, "_headers"), "utf8");
const rules = [...named].sort().map((f) => `${f}\n  Cache-Control: public, max-age=31536000, immutable\n`);
const count = rules.length + head.split("\n").filter((l) => l.startsWith("/")).length;
if (!rules.length) throw new Error("files: no built files found in the pages");
if (count > 95) throw new Error(`files: ${count} rules in _headers, and Cloudflare takes 100. Give the files that change least one rule together.`);
// The thread that Python runs in may load that Python and the lessons' files, and nothing else: not a page, not the studio, no other site.
const { site } = JSON.parse(await readFile(new URL("../content/site.json", import.meta.url), "utf8"));
const at = (path) => new URL(path, site.url).toString();
const worker = `/python/worker.mjs\n  Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src ${at("/python/")} ${at("/lessons/")}\n`;
await writeFile(join(out, "_headers"), `${head.trimEnd()}\n\n# written by scripts/files.mjs\n${rules.join("")}${worker}/*.page.json\n  X-Robots-Tag: noindex\n`);
console.log(`files: ${changes} pages can be changed to in place, ${Math.round(heaviest / 1024)} KB at the most; ${data.length} of Next's data files left out, ${rules.length} built files kept for a year, ${count} header rules`);
