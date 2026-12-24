import createMDX from "@next/mdx";
import { execSync } from "node:child_process";
import { join } from "node:path";
import type { NextConfig } from "next";

// The site is fully static: `next build` writes plain files to out/, and Cloudflare serves them from its edge
// (wrangler.jsonc), with security headers from public/_headers and scripts/files.mjs.
// When we need server code (a newsletter form, an API), drop `output: "export"`, add @opennextjs/cloudflare and point
// wrangler at its worker: same app, same host, nothing to rewrite (README.md).

function commit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "local";
  }
}

const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { globalNotFound: true }, // app/global-not-found.tsx says why
  pageExtensions: ["ts", "tsx", "mdx"],
  env: {
    BUILD_COMMIT: commit(),
    BUILD_DATE: new Date().toISOString().slice(0, 10),
  },
};

// Turbopack needs plugins by name, not by import.
const withMDX = createMDX({ options: { remarkPlugins: ["remark-gfm"], rehypePlugins: [join(process.cwd(), "lib/mdx/rehype-code-meta.mjs"), join(process.cwd(), "lib/mdx/raised.mjs")] } });

export default withMDX(config);
