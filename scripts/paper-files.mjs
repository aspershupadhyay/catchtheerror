// The files /papers hands out, put where the build will find them: pdf.js's worker (for a paper arXiv only has as a PDF) and the PDF of
// each daily paper. Both are copies, so neither folder is kept in git.
//
// Usage: node scripts/paper-files.mjs
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const lib = join(root, "node_modules", "pdfjs-dist");
const { version } = JSON.parse(readFileSync(join(lib, "package.json"), "utf8"));

const worker = join(root, "public", "pdfjs", version);
rmSync(join(root, "public", "pdfjs"), { recursive: true, force: true });
mkdirSync(worker, { recursive: true });
copyFileSync(join(lib, "legacy", "build", "pdf.worker.min.mjs"), join(worker, "pdf.worker.min.mjs"));

const daily = join(root, "content", "papers", "daily");
const out = join(root, "public", "papers");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const folder of readdirSync(daily)) {
  const pdf = join(daily, folder, "explained.pdf");
  // <date>-<slug>
  if (existsSync(pdf)) copyFileSync(pdf, join(out, `${folder.slice(11)}.pdf`));
}
