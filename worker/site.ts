import type { Env } from "./studio/env";

// The site is static files, and the public pages never come here. The studio is an app: when you move between its screens, Next.js
// fetches data files whose names can hold two characters
// that Cloudflare's asset server and browsers disagree about, and each disagreement loops until the browser gives up:
// - "$" (`__next.learn.$d$course.__PAGE__.txt`): the asset server redirects a raw "$" to "%24", and browsers turn
//   "%24" back into "$". Here we ask for the "%24" form directly.
// - "!" (`__next.!KHNpdGUp.txt`, a route group's name in base64): browsers send "%21", the asset server redirects it
//   to a raw "!", and the browser sends "%21" again. Here we ask for the raw "!" form directly.
export function assetPath(pathname: string) {
  return pathname.replaceAll("$", "%24").replace(/%21/gi, "!");
}

/** One of the studio's data files, or the 404 page, which nobody may keep: it could be there a moment later, while a version is going out. */
export async function serveSite(request: Request, env: Env) {
  const url = new URL(request.url);
  url.pathname = assetPath(url.pathname);
  const res = await env.ASSETS.fetch(new Request(url, request));
  if (res.status !== 404) return res;
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "no-store");
  headers.delete("ETag");
  return new Response(res.body, { status: 404, headers });
}
