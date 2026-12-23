// Checks lessons the way an editor would, one line for each thing to fix: the settings and the house rules (the same ones
// the Studio uses), the plain-text version, glossary words, the voice, and with --links every address in it.
//
// Usage: node --no-warnings scripts/check-lesson.mjs [--links] <slug…>   (no slug: all of them)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? pathToFileURL(join(root, name.endsWith(".json") ? name.slice(2) : `${name.slice(2)}.ts`)).href : /^\.\.?\/[\w/-]+$/.test(name) ? `${name}.ts` : name, context),
});
const { checkLessonMeta, parseLesson } = await import("../lib/content-schema.ts");
const { houseRules } = await import("../lib/lesson-rules.ts");
const { voice } = await import("../lib/voice.ts");
const { plainLesson } = await import("../lib/markdown.ts");
const { TERMS } = await import("../lib/glossary.ts");
const { checkDrawings } = await import("../lib/drawings/check.ts");

const args = process.argv.slice(2);
const slugs = args.filter((a) => !a.startsWith("--"));
// LESSON_DIR looks somewhere else, for drafts
const dir = process.env.LESSON_DIR ?? join(root, "content/lessons");
const all = [...new Set([...readdirSync(join(root, "content/lessons")), ...readdirSync(dir)])].map((f) => f.replace(/\.mdx$/, ""));
const terms = new Set(TERMS.map((t) => t.id));

let wrong = 0;
const links = new Map();
for (const slug of slugs.length ? slugs : all) {
  const say = (what) => (wrong++, console.log(`✗ ${slug}: ${what}`));
  const file = join(dir, `${slug}.mdx`);
  if (!existsSync(file)) {
    say("no such file");
    continue;
  }
  let meta, body;
  try {
    ({ meta, body } = parseLesson(readFileSync(file, "utf8")));
  } catch (e) {
    say(`can't be read: ${e.message}`);
    continue;
  }
  if (meta.slug !== slug) say(`the slug in its settings is "${meta.slug}"`);
  for (const p of checkLessonMeta(meta)) say(p);
  for (const r of houseRules(meta, body)) if (!r.ok) say(`${r.label}. ${r.hint}`);
  for (const v of voice(meta, body)) say(v);
  for (const w of meta.words) if (!TERMS.some((t) => t.id === w)) say(`the word "${w}" isn't in content/glossary.json`);
  // its drawings, looked at the way a reader would: nothing off the sheet, nothing on top of anything
  const own = join(root, "content/drawings", `${slug}.json`);
  if (existsSync(own)) for (const p of checkDrawings(JSON.parse(readFileSync(own, "utf8")), body)) say(p);
  else if (/<Drawing /.test(body)) say(`uses drawings, and there's no content/drawings/${slug}.json`);
  try {
    plainLesson(body, (p) => p);
  } catch (e) {
    say(e.message);
  }
  for (const m of body.matchAll(/<Term id="([^"]*)"/g)) if (!terms.has(m[1])) say(`"${m[1]}" isn't in the glossary`);
  for (const m of body.matchAll(/\]\(\/learn\/[\w-]+\/([\w-]+)/g)) if (!all.includes(m[1])) say(`links to a lesson that isn't there: ${m[1]}`);
  for (const m of body.matchAll(/src: "(\/lessons\/[^"]+)"/g)) if (!existsSync(join(root, "public", m[1]))) say(`no picture at public${m[1]}`);
  for (const [i, block] of body.split(/^```/m).entries()) if (i % 2 && !/^(\w+)?[^\n]*\n[\s\S]/.test(block)) say("an empty code block");
  if (/\bsource=/.test(body.replace(/```[\s\S]*?```/g, ""))) say("a `source`: say in the caption what we ran it on, or use `credit` where a licence asks for a name");
  if (/^\[?[^\n]*\]\(https?:/m.test(body.split(/\n\s*\n/).at(-1) ?? "")) say("ends on a link to somebody else's page");
  for (const m of body.matchAll(/https?:\/\/[^\s)"'<>]+/g)) (links.get(m[0]) ?? links.set(m[0], new Set()).get(m[0])).add(slug);
}

if (args.includes("--links")) {
  const queue = [...links].filter(([u]) => !/example\.com|localhost|127\.0\.0\.1/.test(u));
  const look = async ([url, where]) => {
    const get = (method) => fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; link check)" } });
    try {
      let r = await get("HEAD");
      if (r.status >= 400) r = await get("GET");
      // some sites turn every program away, whether or not the page is there
      if ([401, 403, 405, 406, 418, 429, 503, 999].includes(r.status)) console.log(`? ${[...where].join(", ")}: ${url} won’t say (${r.status}), look at it yourself`);
      else if (r.status >= 400) (wrong++, console.log(`✗ ${[...where].join(", ")}: ${url} answers ${r.status}`));
    } catch (e) {
      console.log(`? ${[...where].join(", ")}: ${url} didn’t answer (${e.cause?.code ?? e.name})`);
    }
  };
  await Promise.all(Array.from({ length: 12 }, async () => { while (queue.length) await look(queue.pop()); }));
  console.log(`${links.size} addresses`);
}
console.log(wrong ? `${wrong} to fix` : "nothing to fix");
process.exit(wrong ? 1 : 0);
