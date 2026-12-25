// Post-build: give every exported HTML page a strict Content-Security-Policy.
//
// The site is static, so there is no server to mint a nonce. Instead we hash each page's inline scripts (Next's
// hydration payload) and allow exactly those hashes, plus same-origin script files. The policy goes in a <meta> tag at
// the top of <head>, because the hashes differ per page and Cloudflare's _headers caps lines at 2,000 characters.
// The parts a <meta> policy can't carry (frame-ancestors) are sent as headers from public/_headers.
//
// Usage: node scripts/csp.mjs [dir=out]. It fails the build if a page has no <head> or already has a policy, so a
// silent miss can't ship.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const dir = process.argv[2] ?? "out";

const BASE = {
  "default-src": ["'self'"],
  "style-src": ["'self'", "'unsafe-inline'"], // React style props (chart bar heights, etc.); no inline script risk
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "frame-src": ["'none'"],
  "media-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "manifest-src": ["'self'"],
  "worker-src": ["'self'"], // the Python behind the Run buttons (public/python/worker.mjs), which has a stricter policy of its own
};

// Cloudflare Web Analytics: Cloudflare adds this script to every page as it's sent, and it reports to /cdn-cgi/rum on our own address, which
// Cloudflare answers itself. The version comes after the last slash, so that slash has to stay. What it counts is on /privacy.
// The studio isn't counted: its addresses say what's being written.
const COUNTER = "https://static.cloudflareinsights.com/beacon.min.js/";
const counted = (file) => !/^admin(\.html$|[\\/])/.test(relative(dir, file));

// The one page that shows other people's papers: it asks arXiv for them from the reader's own browser, and for nothing else.
const READER = "papers/read.html";
const ARXIV = "https://arxiv.org";

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

function policy(html, file) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(SCRIPT)) {
    if (/\bsrc\s*=/i.test(attrs)) continue; // external file, covered by 'self'
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attrs)?.[1]?.toLowerCase();
    if (type && type !== "text/javascript" && type !== "module" && type !== "speculationrules") continue; // data blocks (JSON-LD) never execute
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  const p = { ...BASE, "script-src": ["'self'", ...hashes, ...(counted(file) ? [COUNTER] : [])] };
  if (relative(dir, file).replaceAll("\\", "/") === READER) {
    p["connect-src"] = ["'self'", ARXIV];
    p["img-src"] = [...BASE["img-src"], "blob:", ARXIV];
  }
  return Object.entries(p)
    .map(([k, v]) => `${k} ${v.join(" ")}`)
    .join("; ");
}

async function* walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let n = 0;
for await (const file of walk(dir)) {
  const html = await readFile(file, "utf8");
  if (/http-equiv="Content-Security-Policy"/i.test(html)) throw new Error(`${file}: already has a CSP meta tag`);
  const at = html.search(/<meta charSet="utf-8"\s*\/?>/i);
  const head = html.indexOf("<head>");
  if (head < 0) throw new Error(`${file}: no <head>`);
  // After <meta charset> (which must stay in the first 1024 bytes), before any script or stylesheet.
  const insertAt = at >= 0 ? html.indexOf(">", at) + 1 : head + "<head>".length;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(html, file)}"/>`;
  await writeFile(file, html.slice(0, insertAt) + meta + html.slice(insertAt));
  n++;
}
if (!n) throw new Error(`no HTML files found in ${dir}`);
console.log(`csp: ${n} pages`);
