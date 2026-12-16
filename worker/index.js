// The site is static files. This tiny Worker only sees requests whose path holds a "$": the data files Next.js
// fetches when you move between course and lesson pages are named like `__next.learn.$d$course.__PAGE__.txt`.
// Cloudflare's asset server answers a raw "$" with a redirect to "%24", and browsers turn "%24" back into "$",
// so without this the request loops until the browser gives up. Here we ask for the "%24" form directly.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.includes("$")) url.pathname = url.pathname.replaceAll("$", "%24");
    return env.ASSETS.fetch(new Request(url, request));
  },
};
