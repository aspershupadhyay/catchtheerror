import type { LessonMeta } from "@/lib/content-schema";
import { lessonStats, outlineOf } from "@/lib/lesson-rules";

// How a lesson should sound, as far as a program can hear it. Used by scripts/check-lesson.mjs and by the MCP server's check_lesson, so
// that whoever writes a lesson hears the same thing. It's advice: nothing here stops a draft from being saved.

/** words and habits that make writing sound like nobody wrote it */
const HABITS: [RegExp, string][] = [
  [/—/g, "a long dash: use a comma, a full stop or brackets"],
  [/\b(delve|crucial|pivotal|leverag\w+|seamless\w*|robust(?! accuracy)|cutting-edge|game.chang\w+|unlock\w*|harness(?:ing|es|ed)?(?= (?:the|its|their|your)\b)|elevate\w*|realm|tapestry|testament|landscape|embark|empower\w*|supercharg\w+|revolutioni[sz]\w+|groundbreaking|utili[sz]e\w*|myriad|plethora)\b/gi, "a word nobody says out loud"],
  [/\b(in this lesson|in conclusion|it'?s worth noting|it is important to note|let'?s dive|dive in|deep dive|buckle up|without further ado|in today'?s|ever-evolving|at its core|think of it as|simply put|the bottom line)\b/gi, "filler"],
  [/\bnot (just|only|merely)\b[^.!?\n]{2,60}\b(but|it'?s|also)\b/gi, "“not just X but Y”: say the thing itself"],
  [/(^|[\s(])'[A-Za-z]|[A-Za-z]'(s|t|re|ll|ve|d|m)\b/g, "a straight apostrophe: use ’"],
  [/\b(TODO|TBD|FIXME|lorem|[A-Z]+_HERE)\b/g, "unfinished"],
];

/** the running text, as paragraphs of sentences: no code, no blocks, no headings */
const paragraphs = (body: string) =>
  body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\n\s*\n|\n(?=<)|(?<=>)\n/)
    .map((p) => p.trim())
    .filter((p) => /^[A-Z“*[]/.test(p) && !/^[^.]{0,40}=/.test(p))
    .map((p) => p.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").split(/(?<=[.!?]”?)\s+(?=[A-Z“])/));

const list = (all: string[], n: number) => all.slice(0, n).map((x) => `“${x}”`).join(", ");

/** everything that sounds wrong in a lesson, each in words that say what to do about it */
export function voice(meta: Partial<LessonMeta>, body: string): string[] {
  const out: string[] = [];
  const { title = "", line = "" } = meta;
  // the title is the topic and nothing else; the line under it is a statement
  if (/[?]|^(how|why|what|when|which)\b/i.test(title) && !/^When to\b|^What a network sees$/.test(title)) out.push(`the title “${title}” asks or explains: name the topic, and leave the rest to the line under it`);
  if (/[?:;]|^(how to|learn|why|discover)\b/i.test(line)) out.push(`the line “${line}” should say plainly what the thing is or does`);
  for (const h of outlineOf(body)) {
    if (h.length > 64) out.push(`the heading “${h}” is ${h.length} characters: keep it to 64`);
    if (/^\d+[.:)]|^(one|two|three|four|five|step \d+):/i.test(h)) out.push(`the heading “${h}” numbers itself: the page does that`);
    if (/[.!:;]$/.test(h)) out.push(`the heading “${h}” ends in punctuation`);
  }
  // a quip to close a paragraph is fine once or twice, and a tic after that
  const quips = paragraphs(body).filter((p) => p.length > 1 && p[p.length - 1].split(/\s+/).length <= 4);
  if (quips.length > 2) out.push(`${quips.length} paragraphs end on a very short sentence. Two is the most: join the others to the sentence before. ${list(quips.map((p) => p[p.length - 1]), 6)}`);
  // the words people read: no code, no addresses, no attribute names
  const prose = [body.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ").replace(/\]\([^)]*\)/g, "]").replace(/(href|src|code|f|tex)="[^"]*"/g, " ").replace(/(code|src|f): "[^"]*"/g, " ").replace(/<M tex=[^>]*>/g, " "), title, meta.description, meta.question, meta.answer, ...(Array.isArray(meta.learn) ? meta.learn : [])].filter(Boolean).join("\n");
  for (const [re, why] of HABITS) {
    const hits = [...new Set([...prose.matchAll(re)].map((m) => m[0].trim()))];
    if (hits.length) out.push(`${why}: ${list(hits, 5)}`);
  }
  // the notes are numbered from the list of words, so the list follows the text and the words that aren't marked in it come last:
  // nobody should meet note 3 before note 1, or look for a note 5 that isn't there
  const listed = meta.words ?? [];
  const met = [...new Set([...body.matchAll(/<Term id="([^"]*)"/g)].map((m) => m[1]!))].filter((w) => listed.includes(w));
  const wanted = [...met, ...listed.filter((w) => !met.includes(w))];
  if (listed.join() !== wanted.join()) out.push(`its words are listed out of order: put them the way the text meets them, and any that aren't marked in it last: ${wanted.join(", ")}`);
  const { words } = lessonStats(body);
  if (words < 420) out.push(`only ${words} words: too thin to teach it`);
  if (words > 1900) out.push(`${words} words: two lessons, or cut it`);
  const open = body.trim().split(/\n\s*\n/)[0] ?? "";
  if (/\b(1[5-9]|20)\d\d\b/.test(open)) out.push("the first paragraph has a year in it: open on the topic, not on something that happened");
  if (/\?/.test(open)) out.push("the first paragraph asks a question: say what the thing is");
  return out;
}
