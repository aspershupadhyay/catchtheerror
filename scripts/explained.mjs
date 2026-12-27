// Writes what's taken away from each daily paper: README.md (to read on GitHub) from its paper.json, and explained.pdf, which is the
// built page printed. Run it after writing or changing a daily paper, and commit what it writes.
//
// Usage: npm run build && node scripts/explained.mjs [slug]
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..");
const out = join(root, "out");
const daily = join(root, "content", "papers", "daily");
const site = JSON.parse(readFileSync(join(root, "content", "site.json"), "utf8")).site;
const host = new URL(site.url).host;

/** the same words as markdown. `pdf` is where the PDF is from there */
export function markdown(p, pdf = "explained.pdf") {
  const { paper } = p;
  const page = `${site.url}/papers/daily/${p.slug}`;
  const body = p.body.map((b) => ("h" in b ? `## ${b.h}` : "sum" in b ? `\`\`\`\n${b.sum}\n\`\`\`` : "p" in b ? b.p : `*Drawing: ${p.drawings[b.draw].alt}*`));
  return [
    `# ${p.title}`,
    p.line,
    `**${paper.title}**  \n${paper.authors.join(", ")}${paper.venue ? ` · ${paper.venue}` : ""} · arXiv ${paper.id}v${paper.version}`,
    `[Read it on ${host}](${page}) · [Original paper](https://arxiv.org/abs/${paper.id}v${paper.version}) · [PDF with the drawings](${pdf})`,
    ...body,
    "## Words used here",
    p.words.map(([t, m]) => `- **${t}.** ${m}`).join("\n"),
    "## References",
    p.refs.map(([t, about, href], i) => `${i + 1}. [${t}](${href})  \n   ${about}`).join("\n"),
    `---\n\nWritten by [${site.name}](${site.url}). The words and drawings are ours; the paper is its authors’ work.`,
    "",
  ].join("\n\n");
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\.])+/, "");
    const file = [join(out, path), join(out, `${path}.html`)].find((f) => existsSync(f) && statSync(f).isFile());
    if (!file) return void res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

const rule = (s) => `<div style="width:100%;margin:0 16mm;display:flex;justify-content:space-between;font:8px Georgia,serif;color:#69675f">${s}</div>`;

async function main() {
  const only = process.argv[2];
  const folders = readdirSync(daily).filter((f) => existsSync(join(daily, f, "paper.json")) && (!only || f.endsWith(`-${only}`)));
  const server = await serve();
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, colorScheme: "light", reducedMotion: "reduce" });
  for (const folder of folders) {
    const p = JSON.parse(readFileSync(join(daily, folder, "paper.json"), "utf8"));
    writeFileSync(join(daily, folder, "README.md"), markdown(p));
    await page.goto(`http://127.0.0.1:${server.address().port}/papers/daily/${p.slug}`, { waitUntil: "networkidle" });
    // a link in the file must work wherever the file ends up
    await page.evaluate((url) => {
      for (const a of document.querySelectorAll("a[href^='/']")) a.href = new URL(a.getAttribute("href"), url).href;
    }, site.url);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: join(daily, folder, "explained.pdf"),
      format: "A4",
      printBackground: true,
      margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" },
      displayHeaderFooter: true,
      headerTemplate: rule(`<span>${site.name}</span><span>${p.paper.by} · arXiv ${p.paper.id}v${p.paper.version}</span>`),
      footerTemplate: rule(`<span>${host}/papers/daily/${p.slug}</span><span><span class="pageNumber"></span> of <span class="totalPages"></span></span>`),
    });
    console.log(`explained: ${folder}`);
  }
  await browser.close();
  server.close();
}

if (import.meta.filename === process.argv[1]) await main();
