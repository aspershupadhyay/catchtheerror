// Before a deploy: keep the files the live pages still use.
//
//   node scripts/keep-live.mjs out
//
// A deploy replaces every file at once, but not everywhere at the same moment, and somebody may have a page open from before it. Their
// page asks for scripts and style sheets by names the new version doesn't have. So the ones the live pages name are put into out/ next
// to the new ones. They're only ever the last version's: a page of the new version doesn't name them, so the next deploy drops them.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const out = process.argv[2] ?? "out";
const site = process.env.SITE ?? "https://catchtheerror.com";
const FILE = /(?:\/_next\/)?static\/(?:chunks|css|media)\/[\w.~/-]+\.(?:js|css|woff2)/g;

const get = async (path) => {
  const r = await fetch(site + path, { signal: AbortSignal.timeout(15_000) });
  return r.ok ? r : null;
};
/** a few at a time */
const each = async (list, n, f) => {
  const todo = [...list];
  await Promise.all(Array.from({ length: n }, async () => { while (todo.length) await f(todo.shift()); }));
};

const map = (await (await get("/sitemap.xml"))?.text()) ?? "";
const pages = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (!pages.length) throw new Error("the live site has no sitemap to read");

const seen = new Set();
const kept = [];
let queue = new Set();
const note = (text) => {
  for (const m of text.match(FILE) ?? []) {
    const path = m.startsWith("/_next/") ? m : `/_next/${m}`;
    if (!seen.has(path)) queue.add(path), seen.add(path);
  }
};
await each(pages, 12, async (p) => note((await (await get(p))?.text()) ?? ""));
while (queue.size) {
  const now = queue;
  queue = new Set(); // a script can name others
  await each(now, 12, async (path) => {
    const to = join(out, path);
    if (existsSync(to)) return;
    const r = await get(path);
    if (!r || /text\/html/.test(r.headers.get("content-type") ?? "")) return;
    const body = Buffer.from(await r.arrayBuffer());
    await mkdir(dirname(to), { recursive: true });
    await writeFile(to, body);
    kept.push(path);
    if (/\.(js|css)$/.test(path)) note(body.toString("utf8"));
  });
}
console.log(`${pages.length} live pages use ${seen.size} files; kept ${kept.length} the new version doesn't have`);
