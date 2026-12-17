import type { Env } from "./studio/env";

// The site is static files. Requests reach code only for the studio (/admin/api, /admin/oauth, /admin/mcp) and for
// the data files Next.js fetches when you move between pages without a reload. Their names can hold two characters
// that Cloudflare's asset server and browsers disagree about, and each disagreement loops until the browser gives up:
// - "$" (`__next.learn.$d$course.__PAGE__.txt`): the asset server redirects a raw "$" to "%24", and browsers turn
//   "%24" back into "$". Here we ask for the "%24" form directly.
// - "!" (`__next.!KHNpdGUp.txt`, a route group's name in base64): browsers send "%21", the asset server redirects it
//   to a raw "!", and the browser sends "%21" again. Here we ask for the raw "!" form directly.
export function assetPath(pathname: string) {
  return pathname.replaceAll("$", "%24").replace(/%21/gi, "!");
}

export function serveSite(request: Request, env: Env) {
  const url = new URL(request.url);
  const path = assetPath(url.pathname);
  if (path !== url.pathname) url.pathname = path;
  return env.ASSETS.fetch(new Request(url, request));
}
