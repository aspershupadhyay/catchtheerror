import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";
import rehypeRaised from "./lib/mdx/raised.mjs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests: the data, the maths and the build scripts, run in Node. Lessons are real MDX, compiled the same way
// Next compiles them, so a broken lesson fails here before it fails a build.
export default defineConfig({
  plugins: [mdx({ remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaised], providerImportSource: "@mdx-js/react" })],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
});
