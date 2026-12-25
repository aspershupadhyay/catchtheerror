// A paper that's been opened is kept by the reader's own browser, so it opens again at once, and arXiv is asked for it once.
// Only the reader's browser holds it: we don't keep a copy of anybody's paper.

const BOX = "cte-papers-1";
/** how many are kept, and how long before arXiv is asked whether a paper has changed */
const MOST = 40;
const FRESH = 14 * 86_400_000;

export type Page = { text: string; url: string };

async function ask(url: string, box: Cache | null, signal?: AbortSignal): Promise<Page | null> {
  const r = await fetch(url, { signal });
  if (!r.ok) return null;
  const text = await r.text();
  if (box) {
    try {
      await box.put(url, new Response(text, { headers: { "x-url": r.url, "x-at": String(Date.now()) } }));
      const held = await box.keys();
      // the oldest go first: a cache lists what it holds in the order it was put in
      await Promise.all(held.slice(0, Math.max(0, held.length - MOST)).map((k) => box.delete(k)));
    } catch {
      // a full disk: the paper is shown all the same
    }
  }
  return { text, url: r.url };
}

/** arXiv's web version of a paper, or null if it has none */
export async function paperPage(id: string, signal?: AbortSignal): Promise<Page | null> {
  const url = `https://arxiv.org/html/${id}`;
  const box = typeof caches === "undefined" ? null : await caches.open(BOX).catch(() => null);
  const held = await box?.match(url).catch(() => undefined);
  if (held) {
    const page = { text: await held.text(), url: held.headers.get("x-url") || url };
    // shown from what's here, and looked at again behind the reader's back if it's been a while
    if (Date.now() - Number(held.headers.get("x-at")) > FRESH) void ask(url, box).catch(() => null);
    return page;
  }
  return ask(url, box, signal).catch(() => null);
}
