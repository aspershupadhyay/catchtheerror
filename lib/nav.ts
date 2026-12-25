// Moving from page to page without loading a new document. The frame stays, only what's different changes, and Python goes on running.
//
// Next's router does the changing. Left to itself it asks for a page in three requests, one of them with a name that Cloudflare can only
// serve by running our Worker, and that's what's billed. So scripts/files.mjs puts everything a page change needs in one file beside each
// page, `<page>.page.json`, and when the router asks, it's handed that. The file is there before the press: it's fetched when somebody
// points at a link or touches it. Files cost nothing to serve, any number of them (tests/unit/free.test.ts).
//
// Anything else is the browser's own business: another site, the studio, a file, a new tab. And if a page's file doesn't come, or the
// site has changed since this page was opened, the page is simply loaded.

/** a page as the router wants it, and the drawings on it by the keys lib/once.ts gave them */
type Page = { page: string; once: Record<string, string> };

/** Markup that's on a page once. The first page brings its own in the HTML; the others' comes with their file. */
export const markup = new Map<string, string>();

const pages = new Map<string, { page: Promise<Page | null>; at: number }>();
const FRESH = 600_000; // ms: after that it's asked for again, so that a page left open notices that the site has changed
const fileOf = (path: string) => `${path === "/" ? "/index" : path}.page.json`;

/** Gets a page's file, once. */
export function ready(path: string) {
  const had = pages.get(path);
  if (had && performance.now() - had.at < FRESH) return had.page;
  const page = fetch(fileOf(path), { priority: "low" })
    .then(async (r) => {
      if (!r.ok) return null;
      const file = (await r.json()) as Page;
      for (const [k, html] of Object.entries(file.once)) markup.set(k, html);
      return file;
    })
    .catch(() => null);
  pages.set(path, { page, at: performance.now() });
  // one that didn't come is asked for again the next time
  void page.then((file) => file ?? pages.delete(path));
  return page;
}

/** The page a link leads to, if it's one of ours that can be changed to in place. */
export function inside(a: HTMLAnchorElement | null | undefined): URL | null {
  // data-load: a page with its own security policy, which a change in place wouldn't bring with it (the paper reader)
  if (!a || typeof a.href !== "string" || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-load")) return null;
  const to = new URL(a.href, location.href);
  if (to.origin !== location.origin || /^\/admin(\/|$)/.test(to.pathname) || /\.\w+$/.test(to.pathname)) return null;
  return to.pathname === location.pathname ? null : to; // the browser goes to a place on the same page by itself
}

/** Hands the router the file that's already here, whenever it asks for a page's data. */
export function serveFromHere() {
  const real = window.fetch;
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin !== location.origin || !url.searchParams.has("_rsc") || !url.pathname.endsWith(".txt") || url.pathname.startsWith("/admin")) return real(input, init);
    const path = url.pathname.slice(0, -4).replace(/^\/index$/, "/");
    const page = await ready(path);
    // no page: the router loads the address itself
    return page ? new Response(page.page, { headers: { "content-type": "text/plain" } }) : new Response(null, { status: 404 });
  };
}
