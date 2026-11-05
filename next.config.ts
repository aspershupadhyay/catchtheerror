import type { NextConfig } from "next";

// Today the site is fully static: `next build` writes plain files to out/, and Cloudflare serves them from its edge
// (wrangler.jsonc). When we need server code (a newsletter form, an API, pages per video), drop `output: "export"`,
// add @opennextjs/cloudflare and point wrangler at its worker: same app, same host, nothing to rewrite (README.md).
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
};

export default config;
