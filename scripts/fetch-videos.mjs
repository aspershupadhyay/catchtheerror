#!/usr/bin/env node
// Pulls the YouTube channel feed and turns every video into a page's worth of structured data: the claim, the catch,
// the receipts. Run by `npm run videos` (and before every deploy). The feed only ever lists the latest 15 uploads, so
// the snapshot in content/videos.json is cumulative: videos are added and updated, never dropped, and a video keeps
// the slug it was first published under so links never break.
//
// Network failures are not build failures: the committed snapshot is the fallback, and the script exits 0.
//
// Locally, Node's fetch ignores HTTPS_PROXY; behind a proxy run it with NODE_USE_ENV_PROXY=1.

import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { XMLParser } from "fast-xml-parser";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHANNEL_ID = "UCPDS5Vb9o3zkFff8Ko-f-ng";
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const SNAPSHOT = join(ROOT, "content/videos.json");
const THUMBS = join(ROOT, "public/v");
const ID = /^[A-Za-z0-9_-]{11}$/; // a YouTube video id; anything else is rejected before it touches a path or a URL

const log = (...a) => console.log("[videos]", ...a);

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function get(url, as = "text") {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": "catchtheerror-site-build" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return as === "buffer" ? Buffer.from(await res.arrayBuffer()) : res.text();
}

// ---------------------------------------------------------------- parsing

export function cleanTitle(t) {
  return t.replace(/\s*#\w+/g, "").replace(/\s+/g, " ").trim();
}

// "Mac gaming solved? The SteamOS catch" -> "Mac gaming solved?"; "... (What's the Catch?)" -> "..."
export function claimOf(title) {
  const c = cleanTitle(title)
    .replace(/\s*\((?:what'?s the )?catch\??\)\s*$/i, "")
    .replace(/\s*(?:here'?s )?the(?: [\w-]+)? catch\??\s*$/i, "")
    .replace(/\s*\(what'?s the catch\?\)\s*$/i, "")
    .trim();
  return c || cleanTitle(title);
}

export function slugify(s) {
  const base = s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (base.length <= 64) return base;
  return base.slice(0, 64).replace(/-[^-]*$/, "");
}

// Sources come as "a; b (c; d); e", as "- a\n- b", or as "a · b". Split on the separator in use, and on ";" only at
// parenthesis depth 0, so "(a; b)" stays one source.
function splitSources(s) {
  if (/^\s*[-•]\s/m.test(s)) return s.split("\n").map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean);
  if (s.trim().includes("\n")) return s.split("\n").map((l) => l.trim()).filter(Boolean);
  if (s.includes(" · ")) return s.split(" · ").map((x) => x.trim()).filter(Boolean);
  const out = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
}

const CATCH = /^(?:so,?\s+)?(?:what'?s\s+)?the catch\b/i;
const ASK = /(?:^|(?<=[.!:]\s))((?:Would|Do|Could|Can|Should|Real or|Which|Where would|Will|Is it)\b[^]*$)/;

// A description reads: hook, context, "The catch: ...", advice, a question for the comments, "Sources: ...", tags.
export function parseDescription(desc) {
  const paras = desc.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const out = { hook: "", context: [], catch: "", after: [], question: "", sources: [], credits: [], tags: [] };
  let seenCatch = false;
  paras.forEach((p, i) => {
    const src = p.match(/^(?:([^]*?)\n)?sources?:\s*([^]*)$/im);
    if (/^(#[\p{L}\p{N}_]+\s*)+$/u.test(p)) {
      out.tags = p.split(/\s+/).map((t) => t.replace(/^#/, "")).filter((t) => t.toLowerCase() !== "shorts");
    } else if (src && /^sources?:/im.test(p)) {
      if (src[1]) out.credits.push(src[1].trim());
      out.sources = splitSources(src[2]);
    } else if (i === 0) {
      out.hook = p;
    } else if (!seenCatch && CATCH.test(p)) {
      seenCatch = true;
      // "The catch: x" and "The catch? x" drop the label; "The catch is in the card: x" reads fine as it is;
      // "What's the catch?\n1. ..." keeps the list.
      out.catch = p.replace(/^(?:so,?\s+)?(?:what'?s\s+)?the catch(?:\s*[:?]|\s*\?)\s*/i, "").trim() || p;
    } else if (seenCatch && !out.question && ASK.test(p) && /\?|comments|yes or no/i.test(p)) {
      const m = p.match(ASK);
      const before = p.slice(0, m.index).trim();
      if (before) out.after.push(before);
      out.question = m[1].trim();
    } else if (seenCatch) {
      out.after.push(p);
    } else {
      out.context.push(p);
    }
  });
  return out;
}

// ---------------------------------------------------------------- feed

function parseFeed(xml) {
  const doc = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" }).parse(xml);
  const entries = [].concat(doc?.feed?.entry ?? []);
  return entries
    .map((e) => {
      const id = String(e["yt:videoId"] ?? "");
      if (!ID.test(id)) return null;
      const g = e["media:group"] ?? {};
      const description = String(g["media:description"] ?? "");
      const href = String(e.link?.href ?? "");
      return {
        id,
        title: cleanTitle(String(e.title ?? "")),
        rawTitle: String(e.title ?? ""),
        published: String(e.published ?? ""),
        updated: String(e.updated ?? ""),
        short: href.includes("/shorts/"),
        description,
        views: Number(g["media:community"]?.["media:statistics"]?.views ?? 0) || 0,
      };
    })
    .filter(Boolean);
}

async function thumbnail(id) {
  const out = join(THUMBS, `${id}.webp`);
  if (await exists(out)) return;
  // Shorts have a full-height 9:16 frame at oar2; long videos fall back to the 16:9 frame.
  for (const name of ["oar2", "maxresdefault", "hqdefault"]) {
    try {
      const buf = await get(`https://i.ytimg.com/vi/${id}/${name}.jpg`, "buffer");
      await sharp(buf).resize({ width: 540, height: 960, fit: "cover" }).webp({ quality: 72 }).toFile(out);
      return;
    } catch {
      /* try the next size */
    }
  }
  log(`no thumbnail for ${id}`);
}

async function main() {
  const prev = JSON.parse(await readFile(SNAPSHOT, "utf8").catch(() => "[]"));
  const byId = new Map(prev.map((v) => [v.id, v]));

  let fresh = [];
  try {
    fresh = parseFeed(await get(FEED));
    log(`feed: ${fresh.length} videos`);
  } catch (err) {
    log(`feed unavailable (${err.message}); keeping the snapshot of ${prev.length} videos`);
    return;
  }

  const taken = new Set(prev.map((v) => v.slug));
  for (const v of fresh) {
    const old = byId.get(v.id);
    let slug = old?.slug;
    if (!slug) {
      slug = slugify(claimOf(v.rawTitle)) || v.id.toLowerCase();
      if (taken.has(slug)) slug = `${slug}-${v.id.toLowerCase().slice(0, 4)}`;
      taken.add(slug);
    }
    const { rawTitle, ...rest } = v;
    byId.set(v.id, { ...rest, slug, claim: claimOf(rawTitle), ...parseDescription(v.description) });
  }

  await mkdir(THUMBS, { recursive: true });
  // Re-parse every entry, old ones included, so a parser fix reaches the whole archive.
  const all = [...byId.values()]
    .map((v) => ({ ...v, claim: claimOf(v.title), ...parseDescription(v.description) }))
    .sort((a, b) => b.published.localeCompare(a.published));
  for (const v of all) await thumbnail(v.id);

  await writeFile(SNAPSHOT, JSON.stringify(all, null, 2) + "\n");
  log(`snapshot: ${all.length} videos -> content/videos.json`);
}

main().catch((err) => {
  log(`skipped: ${err.message}`);
});
