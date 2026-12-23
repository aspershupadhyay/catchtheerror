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
const { houseRules, lessonStats, outlineOf } = await import("../lib/lesson-rules.ts");
const { plainLesson } = await import("../lib/markdown.ts");
const { TERMS } = await import("../lib/glossary.ts");
const { checkDrawings } = await import("../lib/drawings/check.ts");

const args = process.argv.slice(2);
const slugs = args.filter((a) => !a.startsWith("--"));
// LESSON_DIR looks somewhere else, for drafts
const dir = process.env.LESSON_DIR ?? join(root, "content/lessons");
const all = [...new Set([...readdirSync(join(root, "content/lessons")), ...readdirSync(dir)])].map((f) => f.replace(/\.mdx$/, ""));
const terms = new Set(TERMS.map((t) => t.id));

// Words and habits that make writing sound like nobody wrote it
const VOICE = [
  [/—/g, "a long dash: use a comma, a full stop or brackets"],
  [/\b(delve|crucial|pivotal|leverag\w+|seamless\w*|robust(?! accuracy)|cutting-edge|game.chang\w+|unlock\w*|harness\w*|elevate\w*|realm|tapestry|testament|landscape|embark|empower\w*|supercharg\w+|revolutioni[sz]\w+|groundbreaking|utili[sz]e\w*|myriad|plethora)\b/gi, "a word nobody says out loud"],
  [/\b(in this lesson|in conclusion|it'?s worth noting|it is important to note|let'?s dive|dive in|deep dive|buckle up|without further ado|in today'?s|ever-evolving|at its core|think of it as|simply put|the bottom line)\b/gi, "filler"],
  [/\bnot (just|only|merely)\b[^.!?\n]{2,60}\b(but|it'?s|also)\b/gi, "“not just X but Y”: say the thing itself"],
  [/(^|[\s(])'[A-Za-z]|[A-Za-z]'(s|t|re|ll|ve|d|m)\b/g, "a straight apostrophe: use ’"],
  [/\b(TODO|TBD|FIXME|lorem|[A-Z]+_HERE)\b/g, "unfinished"],
];

/** the running text, as paragraphs of sentences: no code, no blocks, no headings */
const paragraphs = (body) =>
  body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\n\s*\n|\n(?=<)|(?<=>)\n/)
    .map((p) => p.trim())
    .filter((p) => /^[A-Z“*[]/.test(p) && !/^[^.]{0,40}=/.test(p))
    .map((p) => p.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").split(/(?<=[.!?]”?)\s+(?=[A-Z“])/));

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
  // the title is the topic and nothing else; the line under it is a statement
  if (/[?]|^(how|why|what|when|which)\b/i.test(meta.title) && !/^When to\b|^What a network sees$/.test(meta.title)) say(`the title “${meta.title}” asks or explains: name the topic, and leave the rest to the line under it`);
  if (/[?:;]|^(how to|learn|why|discover)\b/i.test(meta.line)) say(`the line “${meta.line}” should say plainly what the thing is or does`);
  for (const w of meta.words) if (!TERMS.some((t) => t.id === w)) say(`the word "${w}" isn't in content/glossary.json`);
  for (const h of outlineOf(body)) {
    if (h.length > 64) say(`the heading “${h}” is ${h.length} characters: keep it to 64`);
    if (/^\d+[.:)]|^(one|two|three|four|five|step \d+):/i.test(h)) say(`the heading “${h}” numbers itself: the page does that`);
    if (/[.!:;]$/.test(h)) say(`the heading “${h}” ends in punctuation`);
  }
  // a quip to close a paragraph is fine once or twice, and a tic after that
  const quips = paragraphs(body).filter((p) => p.length > 1 && p.at(-1).split(/\s+/).length <= 4);
  if (quips.length > 2) say(`${quips.length} paragraphs end on a very short sentence: ${quips.slice(0, 4).map((p) => `“${p.at(-1)}”`).join(" ")}`);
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
  // the words people read: no code, no addresses, no attribute names
  const prose = [body.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ").replace(/\]\([^)]*\)/g, "]").replace(/(href|src|code|f|tex)="[^"]*"/g, " ").replace(/(code|src|f): "[^"]*"/g, " ").replace(/<M tex=[^>]*>/g, " "), meta.title, meta.description, meta.question, meta.answer, ...(meta.learn ?? [])].join("\n");
  for (const [re, why] of VOICE) {
    const hits = [...prose.matchAll(re)].map((m) => m[0].trim());
    if (hits.length) say(`${why}: ${[...new Set(hits)].slice(0, 5).map((h) => `“${h}”`).join(", ")}`);
  }
  for (const [i, block] of body.split(/^```/m).entries()) if (i % 2 && !/^(\w+)?[^\n]*\n[\s\S]/.test(block)) say("an empty code block");
  const s = lessonStats(body);
  if (s.words < 420) say(`only ${s.words} words: too thin to teach it`);
  if (s.words > 1900) say(`${s.words} words: two lessons, or cut it`);
  const open = body.trim().split(/\n\s*\n/)[0] ?? "";
  if (/\b(1[5-9]|20)\d\d\b/.test(open)) say("the first paragraph has a year in it: open on the topic, not on something that happened");
  if (/\?/.test(open)) say("the first paragraph asks a question: say what the thing is");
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
