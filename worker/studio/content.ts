import { voice } from "@/lib/voice";
import {
  COVER_ARTS,
  TONES,
  checkCourse,
  checkLessonMeta,
  checkLibrary,
  metaBlock,
  parseLesson,
  SLUG,
  type CourseData,
  type FieldData,
  type GoalData,
  type LessonMeta,
  type LibraryData,
  type ModuleData,
  type Slot,
} from "../../lib/content-schema";
import { checkDrawings } from "../../lib/drawings/check";
import { drawingsFile } from "../../lib/drawings/format";
import type { Drawing, Drawings } from "../../lib/drawings/spec";
import { checkTerm, TERMS, termId, termsFile, withTerms, type TermRow } from "../../lib/glossary";
import snapshot from "../../content/snapshot.json";
import type { Env } from "./env";
import * as git from "./github";
import { RANK, type Role } from "./roles";

// Everything the studio can do to the content, in one place. The admin screens and the MCP server both call these,
// so a change made by a person and one made by Claude go through the same checks and end up the same way: a commit on
// a draft branch with a pull request. Nothing here writes to main; publish() merges a draft once its checks pass.

export type Actor = { email: string; name: string; role: Role; via: "studio" | "claude" };
export class ContentError extends Error {
  constructor(
    message: string,
    public status = 400,
    public problems: string[] = [],
  ) {
    super(message);
  }
}

export const can = (a: Actor, role: Role) => RANK[a.role] >= RANK[role];
const need = (a: Actor, role: Role, what: string) => {
  if (!can(a, role)) throw new ContentError(`Only ${role === "owner" ? "an owner" : "an editor or owner"} can ${what}.`, 403);
};

const today = () => new Date().toISOString().slice(0, 10);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40)
    .replace(/-$/, "");
const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
const branchFor = (kind: string, slug: string) => `studio/${today()}-${kind}-${slug}-${crypto.randomUUID().slice(0, 6)}`;

// ------------------------------------------------------------------------------------------------ reading
type Snapshot = { library: LibraryData; courses: Record<string, CourseData>; site: Record<string, unknown>; lessons: Record<string, LessonMeta>; health: Record<string, unknown>; bodies: Record<string, string>; drawings: Record<string, Drawings> };
const LIVE = snapshot as unknown as Snapshot;

/** What's live on the site right now (built into this Worker at deploy), plus the open drafts if GitHub is connected. */
export async function overview(env: Env) {
  const drafts = git.connected(env) ? await git.drafts(env).catch(() => []) : [];
  return {
    connected: git.connected(env),
    library: LIVE.library,
    courses: LIVE.library.courses.map((s) => LIVE.courses[s]),
    lessons: LIVE.lessons,
    health: LIVE.health,
    site: LIVE.site,
    drafts: drafts.map((d) => ({ number: d.number, title: d.title, url: d.url, updated: d.updated, touches: touches(d.body) })),
    options: { tones: TONES, covers: COVER_ARTS },
  };
}

/** The files a draft changes, as the studio wrote them into its description (one `- path` per line). */
const touches = (body: string) => [...body.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]);

async function readJson<T>(env: Env, path: string, ref: string) {
  const t = await git.readFile(env, path, ref);
  if (t === null) return null;
  return JSON.parse(t) as T;
}

/** A course as it stands on main or on a draft. */
export async function course(env: Env, slug: string, ref = "main") {
  if (!git.connected(env) && ref === "main") {
    const c = LIVE.courses[slug];
    if (!c) throw new ContentError(`There's no course called "${slug}".`, 404);
    return c;
  }
  const c = await readJson<CourseData>(env, `content/courses/${slug}.json`, ref);
  if (!c) throw new ContentError(`There's no course called "${slug}".`, 404);
  return c;
}

export async function lesson(env: Env, slug: string, ref = "main") {
  const src = git.connected(env) ? await git.readFile(env, `content/lessons/${slug}.mdx`, ref) : null;
  if (src === null) {
    const m = LIVE.lessons[slug];
    if (!m) throw new ContentError(`There's no lesson called "${slug}".`, 404);
    return { meta: m, body: (LIVE.bodies[slug] ?? null) as string | null, drawings: LIVE.drawings[slug] ?? {}, terms: wordsOf(m, TERMS) };
  }
  const l = parseLesson(src);
  return { ...l, drawings: (await readJson<Drawings>(env, drawingsPath(slug), ref)) ?? {}, terms: wordsOf(l.meta, await glossary(env, ref)) };
}

const drawingsPath = (slug: string) => `content/drawings/${slug}.json`;
const GLOSSARY = "content/glossary.json";
export const glossary = async (env: Env, ref = "main"): Promise<readonly TermRow[]> => (git.connected(env) ? await readJson<TermRow[]>(env, GLOSSARY, ref) : null) ?? TERMS.map(({ id: _, ...t }) => t);
/** the glossary's entries for a lesson's own words, in the lesson's order */
const wordsOf = (m: LessonMeta, all: readonly TermRow[]) => m.words.flatMap((id) => all.filter((t) => termId(t.term) === id).map(({ term, area, def, also, lesson }) => ({ term, area, def, ...(also ? { also } : {}), ...(lesson ? { lesson } : {}) })));

/** what comes with a lesson besides its settings and text: drawings by name (null takes one out), and words the glossary needs */
export type LessonExtras = { drawings?: Record<string, Drawing | null>; terms?: TermRow[] };

/** Everything that would stop a lesson being published, each in words that say how to put it right. Nothing is saved. */
export function checkWhole(meta: LessonMeta, body: string, drawings: Drawings, words: readonly TermRow[], added: readonly TermRow[] = [], how?: { looks?: boolean }): string[] {
  const known = new Set(words.map((t) => termId(t.term)));
  return [
    ...checkLessonMeta(meta),
    ...added.flatMap(checkTerm),
    ...(Array.isArray(meta.words) ? meta.words.filter((id) => !known.has(id)).map((id) => `“${id}” isn't in the glossary: send it in terms, with what it means`) : []),
    ...[...body.matchAll(/<Term id="([^"]*)"/g)].filter((m) => !known.has(m[1])).map((m) => `The text explains “${m[1]}” with <Term>, and it isn't in the glossary: send it in terms`),
    ...checkDrawings(drawings, body, how),
    ...(drawings.hero && Array.isArray(meta.words) ? inOrder(meta.words, body) : []),
  ];
}

/** what a careful reader would hear in it (lib/voice.ts). Advice, for the next edit */
const heard = (meta: LessonMeta, body: string) => {
  const said = voice(meta, body);
  return said.length ? { voice: said } : {};
};

/** a small change to a lesson's text: these exact words become those */
export type Edit = { find: string; put: string };
/** Makes small changes to a text, one after the other. Each has to be found exactly once, so it can never change the wrong place. */
export function edited(body: string, edits?: readonly Edit[]): string {
  const problems: string[] = [];
  let out = body;
  for (const { find, put } of edits ?? []) {
    const n = typeof find === "string" && find ? out.split(find).length - 1 : 0;
    const at = `“${String(find ?? "").slice(0, 70)}”`;
    if (typeof put !== "string") problems.push(`${at}: say what to put there`);
    else if (n === 0) problems.push(`${at} isn't in the text. Copy it exactly, with the curly quotes`);
    else if (n > 1) problems.push(`${at} is in the text ${n} times. Give more of the words round it`);
    else out = out.replace(find, () => put);
  }
  if (problems.length) throw new ContentError("Nothing was changed.", 422, problems);
  return out;
}

/** A label that touches a box mustn't cost anybody the lesson they've just written: it's kept, and they're told what to put right. What
 *  has to be right before it can be kept at all comes back as an error. */
function ready(problems: string[], must: string[], say: string) {
  if (must.length) throw new ContentError(say, 422, problems);
  return problems.length ? { problems, note: "It's saved. These have to be put right before it can be published: send only the drawings that change." } : {};
}

/** in a lesson told the new way, each of its words is explained where it turns up, and the list at the end is in that order */
export function inOrder(words: readonly string[], body: string): string[] {
  const met = [...new Set([...body.matchAll(/<Term id="([^"]*)"/g)].map((m) => m[1]))].filter((id) => words.includes(id));
  const missing = words.filter((id) => !met.includes(id));
  if (missing.length) return [`The text never explains ${missing.map((id) => `“${id}”`).join(", ")}: put <Term id="${missing[0]}">…</Term> round it where it first turns up, or leave it out of words`];
  return met.join() === words.join() ? [] : [`words should be in the order the text explains them: ${met.join(", ")}`];
}

/** a lesson's drawings and the glossary, with the changes that came with it, and the files they make */
async function extras(env: Env, ref: string, slug: string, x: LessonExtras) {
  const cur = (await readJson<Drawings>(env, drawingsPath(slug), ref)) ?? {};
  const drawings = Object.fromEntries(Object.entries({ ...cur, ...(x.drawings ?? {}) }).filter((e): e is [string, Drawing] => !!e[1]));
  const before = await glossary(env, ref);
  // a new word is taught by the lesson it came with, unless it says otherwise
  const terms = (x.terms ?? []).map((t) => ({ lesson: before.find((o) => termId(o.term) === termId(t.term ?? ""))?.lesson ?? slug, ...t }));
  const words = terms.length && !terms.flatMap(checkTerm).length ? withTerms(before, terms) : before;
  const files: Record<string, string | null> = {};
  if (x.drawings) files[drawingsPath(slug)] = Object.keys(drawings).length ? drawingsFile(drawings) : null;
  if (terms.length) files[GLOSSARY] = termsFile(words);
  return { drawings, words, terms, files };
}
const came = (x: LessonExtras) => [x.drawings && `${Object.keys(x.drawings).length} drawings`, x.terms?.length && `${x.terms.length} glossary words`].filter(Boolean).join(" and ");

// ------------------------------------------------------------------------------------------------ writing
type Change = { title: string; summary: string; files: Record<string, string | null>; draft?: number; kind: string; slug: string };

/** The branch a draft lives on, or main: where to read a course or lesson from. */
export async function refFor(env: Env, draft?: number) {
  return (await base(env, draft)).ref;
}

/** Where a change starts from: main, or the branch of the draft it continues. */
async function base(env: Env, draft?: number) {
  if (!draft) return { ref: "main", branch: null as string | null };
  const p = await git.draft(env, draft);
  if (p.state && p.state !== "open") throw new ContentError(`Draft #${draft} is closed.`, 409);
  return { ref: p.head.ref, branch: p.head.ref };
}

/**
 * Checks the whole library as it would be after the change, then commits it to a draft and returns the draft.
 * `state` is the library, courses and lesson slugs after the change.
 */
async function save(env: Env, actor: Actor, c: Change, state: { library: LibraryData; courses: Record<string, CourseData>; lessons: Set<string> }) {
  const problems = checkLibrary(state.library, state.courses, state.lessons);
  if (problems.length) throw new ContentError("That change breaks the library's rules.", 422, problems);
  const { branch: existing } = await base(env, c.draft);
  const branch = existing ?? branchFor(c.kind, c.slug);
  const who = `${actor.name}${actor.via === "claude" ? " (via Claude)" : ""}`;
  await git.commit(env, { branch, message: `${c.title}\n\n${c.summary}\n\nMade in the studio by ${who}.`, files: c.files });
  const body = `${c.summary}\n\nMade in the studio by ${who}.\n\nFiles:\n${Object.keys(c.files)
    .map((f) => `- \`${f}\`${c.files[f] === null ? " (removed)" : ""}`)
    .join("\n")}\n\nNothing is live until this is published from the studio.`;
  const d = await git.openDraft(env, { branch, title: `Studio: ${c.title}`, body });
  if (existing) await git.comment(env, d.number, `${who}: ${c.title}`).catch(() => null);
  return { draft: d.number, url: d.url, branch, title: c.title };
}

/** The library, every course file and the lesson slugs, at a ref: the state a change is applied to. */
async function state(env: Env, ref: string) {
  const library = (await readJson<LibraryData>(env, "content/library.json", ref)) ?? { fields: [], goals: [], courses: [] };
  const names = await git.listDir(env, "content/courses", ref);
  const courses: Record<string, CourseData> = {};
  await Promise.all(names.filter((n) => n.endsWith(".json")).map(async (n) => (courses[n.slice(0, -5)] = (await readJson<CourseData>(env, `content/courses/${n}`, ref))!)));
  const lessons = new Set((await git.listDir(env, "content/lessons", ref)).filter((n) => n.endsWith(".mdx")).map((n) => n.slice(0, -4)));
  return { library, courses, lessons };
}

/** What a part can also have. A part with no drawing of its own borrows the course's where there has to be one: the home page and share images. */
type Extras = Pick<ModuleData, "sketch" | "side" | "also">;
const extrasOf = (p: Extras): Extras => ({ ...(p.sketch ? { sketch: p.sketch } : {}), ...(p.side ? { side: true } : {}), ...(p.also?.length ? { also: p.also } : {}) });

/** A replanned course keeps each part's extras: a part that doesn't mention them takes the ones it had, by title. */
export const keepExtras = (before: ModuleData[], after: ModuleData[]): ModuleData[] =>
  after.map((m) => {
    const old = before.find((o) => o.title === m.title);
    return { title: m.title, blurb: m.blurb, ...extrasOf({ sketch: m.sketch ?? old?.sketch, side: m.side ?? old?.side, also: m.also ?? old?.also }), lessons: m.lessons };
  });

export type CourseInput = {
  slug?: string;
  field: string;
  title: string;
  short: string;
  tagline: string;
  description: string;
  outcomes: string[];
  start: string;
  needs?: string[];
  sketch: CourseData["sketch"];
  tone: CourseData["tone"];
  art: CourseData["cover"]["art"];
  parts?: (Extras & { title: string; blurb: string; lessons?: { title: string; question: string }[] })[];
  /** 1-based place in the library; the end if left out */
  position?: number;
  draft?: number;
};

export async function createCourse(env: Env, actor: Actor, i: CourseInput) {
  need(actor, "editor", "create a course");
  const slug = i.slug?.trim() || slugify(i.short || i.title);
  if (!SLUG.test(slug)) throw new ContentError("Give the course a slug of lower-case words joined by hyphens.");
  const { ref } = await base(env, i.draft);
  const s = await state(env, ref);
  if (s.courses[slug]) throw new ContentError(`A course called "${slug}" already exists.`, 409);
  const parts = i.parts?.length ? i.parts : [{ title: "Part one", blurb: "The first ideas, in order.", lessons: [{ title: "The first lesson", question: "What is the one question this lesson answers?" }] }];
  const c: CourseData = {
    slug,
    field: i.field,
    title: i.title,
    short: i.short,
    tagline: i.tagline,
    description: i.description,
    outcomes: i.outcomes,
    start: i.start,
    ...(i.needs?.length ? { needs: i.needs } : {}),
    tone: i.tone,
    cover: { art: i.art },
    sketch: i.sketch,
    modules: parts.map((p) => ({ title: p.title, blurb: p.blurb, ...extrasOf(p), lessons: (p.lessons?.length || p.also?.length ? (p.lessons ?? []) : [{ title: "To be planned", question: "What will this lesson answer?" }]).map((l) => ({ planned: l.title, question: l.question })) })),
  };
  const problems = checkCourse(c);
  if (problems.length) throw new ContentError("The course isn't ready yet.", 422, problems);
  const order = [...s.library.courses];
  const at = i.position ? Math.max(0, Math.min(order.length, i.position - 1)) : order.length;
  order.splice(at, 0, slug);
  const library = { ...s.library, courses: order };
  return save(
    env,
    actor,
    {
      kind: "course",
      slug,
      draft: i.draft,
      title: `New course: ${c.title}`,
      summary: `Adds the course "${c.title}" (${c.modules.length} parts, ${c.modules.reduce((n, m) => n + m.lessons.length, 0)} planned lessons) at place ${at + 1} in the library, with the ${i.art} cover in ${i.tone}.`,
      files: { [`content/courses/${slug}.json`]: json(c), "content/library.json": json(library) },
    },
    { library, courses: { ...s.courses, [slug]: c }, lessons: s.lessons },
  );
}

/** Replaces a course's file with a whole new version: the way to rename, reword, re-colour, re-cover or re-plan it. */
export async function saveCourse(env: Env, actor: Actor, slug: string, next: CourseData, draft?: number, note?: string) {
  if (next.slug !== slug) throw new ContentError("A course's slug can't change: its address would break.");
  const { ref } = await base(env, draft);
  const s = await state(env, ref);
  const prev = s.courses[slug];
  if (!prev) throw new ContentError(`There's no course called "${slug}".`, 404);
  // writers can plan and reword, but where a course sits, its colour and cover, and removing written lessons are editor
  // decisions
  if (!can(actor, "editor")) {
    if (prev.field !== next.field) need(actor, "editor", "move a course to another field");
    if (!!prev.archived !== !!next.archived) need(actor, "editor", "archive a course or bring it back");
    if (prev.tone !== next.tone || prev.cover.art !== next.cover.art) need(actor, "editor", "change a course's colour or cover");
    const written = (c: CourseData) => c.modules.flatMap((m) => m.lessons.filter((l): l is string => typeof l === "string"));
    if (written(prev).some((l) => !written(next).includes(l))) need(actor, "editor", "take a written lesson out of a course");
  }
  return save(
    env,
    actor,
    { kind: "course", slug, draft, title: `Edit course: ${next.title}`, summary: note ?? describeCourseChange(prev, next), files: { [`content/courses/${slug}.json`]: json(next) } },
    { ...s, courses: { ...s.courses, [slug]: next } },
  );
}

function describeCourseChange(a: CourseData, b: CourseData) {
  const out: string[] = [];
  for (const k of ["title", "short", "tagline", "description", "field", "start", "sketch", "tone"] as const) if (a[k] !== b[k]) out.push(`${k}: "${a[k]}" → "${b[k]}"`);
  if (!!a.archived !== !!b.archived) out.push(b.archived ? "archived: off every list, its pages stay" : "back from the archive");
  if (a.cover.art !== b.cover.art) out.push(`cover: ${a.cover.art} → ${b.cover.art}`);
  if (JSON.stringify(a.outcomes) !== JSON.stringify(b.outcomes)) out.push(`what you can do at the end: ${b.outcomes.join("; ")}`);
  if (JSON.stringify(a.needs ?? []) !== JSON.stringify(b.needs ?? [])) out.push(`courses to take first: ${b.needs?.join(", ") || "none"}`);
  const count = (c: CourseData) => `${c.modules.length} parts, ${c.modules.reduce((n, m) => n + m.lessons.length, 0)} lessons`;
  if (JSON.stringify(a.modules) !== JSON.stringify(b.modules)) out.push(`plan: ${count(a)} → ${count(b)}`);
  return out.length ? `Changes ${b.title}:\n${out.map((x) => `- ${x}`).join("\n")}` : `No visible change to ${b.title}.`;
}

export async function setCover(env: Env, actor: Actor, slug: string, a: { art?: string; tone?: string; draft?: number }) {
  need(actor, "editor", "change a course's colour or cover");
  const c = await course(env, slug, (await base(env, a.draft)).ref);
  return saveCourse(env, actor, slug, { ...c, cover: { art: (a.art ?? c.cover.art) as CourseData["cover"]["art"] }, tone: (a.tone ?? c.tone) as CourseData["tone"] }, a.draft);
}

export async function moveCourse(env: Env, actor: Actor, slug: string, position: number, draft?: number) {
  need(actor, "editor", "reorder the library");
  const { ref } = await base(env, draft);
  const s = await state(env, ref);
  const order = s.library.courses.filter((c) => c !== slug);
  if (order.length === s.library.courses.length) throw new ContentError(`There's no course called "${slug}".`, 404);
  order.splice(Math.max(0, Math.min(order.length, position - 1)), 0, slug);
  const library = { ...s.library, courses: order };
  return save(env, actor, { kind: "order", slug, draft, title: `Move ${s.courses[slug].title} to place ${position}`, summary: `New order: ${order.join(", ")}.`, files: { "content/library.json": json(library) } }, { ...s, library });
}

export async function deleteCourse(env: Env, actor: Actor, slug: string, draft?: number) {
  need(actor, "owner", "delete a course");
  const { ref } = await base(env, draft);
  const s = await state(env, ref);
  const c = s.courses[slug];
  if (!c) throw new ContentError(`There's no course called "${slug}".`, 404);
  // it leaves the goals it was part of too, and a goal with nothing left goes with it
  const goals = s.library.goals.map((g) => ({ ...g, courses: g.courses.filter((x) => x !== slug) })).filter((g) => g.courses.length);
  const library = { ...s.library, goals, courses: s.library.courses.filter((x) => x !== slug) };
  const courses = { ...s.courses };
  delete courses[slug];
  // and no other course goes on asking for it first
  const files: Record<string, string | null> = { [`content/courses/${slug}.json`]: null, "content/library.json": json(library) };
  for (const [k, x] of Object.entries(courses)) {
    if (!x.needs?.includes(slug)) continue;
    const { needs, ...rest } = x;
    const left = needs.filter((n) => n !== slug);
    courses[k] = left.length ? { ...x, needs: left } : rest;
    files[`content/courses/${k}.json`] = json(courses[k]);
  }
  return save(
    env,
    actor,
    { kind: "remove", slug, draft, title: `Remove course: ${c.title}`, summary: `Takes "${c.title}" out of the library. Its written lessons stay in content/lessons and can be moved to another course.`, files },
    { ...s, library, courses },
  );
}

/** Replaces the library's fields, its goals, or both. A field with courses in it can't go until they've moved. */
export async function updateLibrary(env: Env, actor: Actor, a: { fields?: FieldData[]; goals?: GoalData[]; draft?: number }) {
  need(actor, "editor", "change the library's fields and goals");
  if (!a.fields && !a.goals) throw new ContentError("Give the fields, the goals, or both.");
  const { ref } = await base(env, a.draft);
  const s = await state(env, ref);
  const library: LibraryData = { fields: a.fields ?? s.library.fields, goals: a.goals ?? s.library.goals, courses: s.library.courses };
  const what = [a.fields && `Fields: ${library.fields.map((f) => f.title).join(", ")}.`, a.goals && `Goals: ${library.goals.map((g) => `${g.title} (${g.courses.join(", ")})`).join("; ")}.`].filter(Boolean).join("\n");
  return save(env, actor, { kind: "library", slug: "shelves", draft: a.draft, title: "Edit fields and goals", summary: what, files: { "content/library.json": json(library) } }, { ...s, library });
}

/** Adds a planned lesson (a title and the question it will answer) to a part of a course. */
export async function planLesson(env: Env, actor: Actor, a: { course: string; part: number; title: string; question: string; position?: number; draft?: number }) {
  const { ref } = await base(env, a.draft);
  const c = structuredClone(await course(env, a.course, ref));
  const m = c.modules[a.part - 1];
  if (!m) throw new ContentError(`${c.title} has ${c.modules.length} parts; there's no part ${a.part}.`);
  const at = a.position ? Math.max(0, Math.min(m.lessons.length, a.position - 1)) : m.lessons.length;
  m.lessons.splice(at, 0, { planned: a.title, question: a.question });
  return saveCourse(env, actor, a.course, c, a.draft, `Plans "${a.title}" in ${c.title}, part ${a.part} (${m.title}), place ${at + 1}: ${a.question}`);
}

export type LessonInput = Omit<LessonMeta, "slug" | "published" | "updated"> & { slug?: string };

/**
 * Writes a new lesson and puts it in a course: it replaces the planned slot with the same title or question (or the one at
 * `replace`), or goes at `position` in the part.
 */
export async function writeLesson(env: Env, actor: Actor, a: { course: string; part: number; meta: LessonInput; body: string; replace?: number; position?: number; draft?: number } & LessonExtras) {
  const { ref } = await base(env, a.draft);
  const s = await state(env, ref);
  const c = structuredClone(s.courses[a.course]);
  if (!c) throw new ContentError(`There's no course called "${a.course}".`, 404);
  const m = c.modules[a.part - 1];
  if (!m) throw new ContentError(`${c.title} has ${c.modules.length} parts; there's no part ${a.part}.`);
  const slug = a.meta.slug?.trim() || slugify(a.meta.title);
  if (s.lessons.has(slug)) throw new ContentError(`A lesson called "${slug}" already exists. Use update_lesson to change it.`, 409);
  const meta = { ...a.meta, slug, published: today() };
  const more = await extras(env, ref, slug, a);
  const short = !a.body || a.body.trim().length < 200 ? ["the lesson body is too short to publish (under 200 characters)"] : [];
  const check = (how?: { looks: boolean }) => [...checkWhole(meta, a.body ?? "", more.drawings, more.words, more.terms, how), ...short];
  const left = ready(check(), check({ looks: false }), "The lesson isn't ready yet.");
  const same = (x: string, y: string) => x.trim().toLowerCase() === y.trim().toLowerCase();
  const planned = (l: Slot) => typeof l !== "string" && (same(l.planned, meta.title) || same(l.question, meta.question));
  let at = a.replace ? a.replace - 1 : m.lessons.findIndex(planned);
  if (at >= 0 && at < m.lessons.length && typeof m.lessons[at] !== "string") m.lessons[at] = slug;
  else {
    at = a.position ? Math.max(0, Math.min(m.lessons.length, a.position - 1)) : m.lessons.length;
    m.lessons.splice(at, 0, slug);
  }
  const kept = await save(
    env,
    actor,
    {
      kind: "lesson",
      slug,
      draft: a.draft,
      title: `New lesson: ${meta.title}`,
      summary: `Writes "${meta.title}" (${meta.minutes} min, ${meta.level}) into ${c.title}, part ${a.part}, place ${at + 1}${came(a) ? `, with ${came(a)}` : ""}.\n\nQuestion: ${meta.question}`,
      files: { [`content/lessons/${slug}.mdx`]: `${metaBlock(meta)}\n${a.body.trim()}\n`, [`content/courses/${a.course}.json`]: json(c), ...more.files },
    },
    { ...s, courses: { ...s.courses, [a.course]: c }, lessons: new Set([...s.lessons, slug]) },
  );
  return { ...kept, ...left, ...heard(meta, a.body) };
}

export async function updateLesson(env: Env, actor: Actor, slug: string, a: { meta?: Partial<LessonInput>; body?: string; edits?: Edit[]; draft?: number } & LessonExtras) {
  const { ref } = await base(env, a.draft);
  const src = await git.readFile(env, `content/lessons/${slug}.mdx`, ref);
  if (src === null) throw new ContentError(`There's no lesson called "${slug}".`, 404);
  const cur = parseLesson(src);
  const meta: LessonMeta = { ...cur.meta, ...(a.meta ?? {}), slug, published: cur.meta.published, updated: today() };
  const body = edited(a.body ?? cur.body, a.edits);
  const more = await extras(env, ref, slug, a);
  const check = (how?: { looks: boolean }) => checkWhole(meta, body, more.drawings, more.words, more.terms, how);
  const left = ready(check(), check({ looks: false }), "That change breaks the lesson's rules.");
  const s = await state(env, ref);
  const kept = await save(
    env,
    actor,
    { kind: "lesson", slug, draft: a.draft, title: `Edit lesson: ${meta.title}`, summary: `Updates "${meta.title}"${a.body ? " (text and settings)" : a.edits?.length ? ` (${a.edits.length} small changes to the text)` : a.meta ? " (settings)" : ""}${came(a) ? `, with ${came(a)}` : ""}.`, files: { [`content/lessons/${slug}.mdx`]: `${metaBlock(meta)}\n${body.trim()}\n`, ...more.files } },
    s,
  );
  return { ...kept, ...left, ...heard(meta, body) };
}

/** Adds words to the glossary, or changes what they mean, on their own. A lesson can bring its words with it. */
export async function updateGlossary(env: Env, actor: Actor, a: { terms: TermRow[]; draft?: number }) {
  if (!a.terms?.length) throw new ContentError("Which words? Give each as {term, area, def}.");
  const problems = a.terms.flatMap(checkTerm);
  if (problems.length) throw new ContentError("Some of those words aren't ready.", 422, problems);
  const { ref } = await base(env, a.draft);
  const words = withTerms(await glossary(env, ref), a.terms);
  const names = a.terms.map((t) => t.term).join(", ");
  return save(env, actor, { kind: "glossary", slug: "words", draft: a.draft, title: "Edit the glossary", summary: `Words: ${names}.`, files: { [GLOSSARY]: termsFile(words) } }, await state(env, ref));
}

const SITE_KEYS = ["site", "startLesson", "nav", "footer"] as const;

/** Merges changes into content/site.json: the menu, footer, channels, taglines and the start lesson. */
export async function updateSite(env: Env, actor: Actor, patch: Record<string, unknown>, draft?: number) {
  need(actor, "owner", "change the site's own text");
  const bad = Object.keys(patch).filter((k) => !(SITE_KEYS as readonly string[]).includes(k));
  if (bad.length) throw new ContentError(`Unknown setting: ${bad.join(", ")}. Allowed: ${SITE_KEYS.join(", ")}.`);
  const { ref } = await base(env, draft);
  const cur = (await readJson<Record<string, unknown>>(env, "content/site.json", ref)) ?? {};
  const merge = (a: unknown, b: unknown): unknown =>
    b && typeof b === "object" && !Array.isArray(b) && a && typeof a === "object" && !Array.isArray(a)
      ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in (b as object) ? merge((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]) : (a as Record<string, unknown>)[k]]))
      : b;
  const next = merge(cur, patch) as Record<string, unknown>;
  const s = await state(env, ref);
  if (typeof next.startLesson !== "string" || !s.lessons.has(next.startLesson)) throw new ContentError("startLesson must be a written lesson's slug.", 422);
  const site = next.site as { url?: string; name?: string };
  if (site?.url !== "https://catchtheerror.com") throw new ContentError("The site's address can't be changed from the studio.", 422);
  return save(env, actor, { kind: "site", slug: "settings", draft, title: "Edit site settings", summary: `Changes ${Object.keys(patch).join(", ")} in content/site.json.`, files: { "content/site.json": json(next) } }, s);
}

// ------------------------------------------------------------------------------------------------ drafts
export async function listDrafts(env: Env) {
  const ds = await git.drafts(env);
  return Promise.all(
    ds.map(async (d) => {
      const p = await git.draft(env, d.number);
      const c = await git.checks(env, p.head.sha).catch(() => ({ state: "unknown" as const, runs: [] }));
      return { number: d.number, title: d.title, url: d.url, updated: d.updated, checks: c.state, files: touches(d.body) };
    }),
  );
}

export async function publish(env: Env, actor: Actor, n: number) {
  need(actor, "editor", "publish");
  const p = await git.draft(env, n);
  if (p.state !== "open") throw new ContentError(`Draft #${n} isn't open.`, 409);
  const c = await git.checks(env, p.head.sha);
  if (c.state === "running" || c.state === "none") throw new ContentError(`Draft #${n}'s checks are still running. Try again in a few minutes.`, 409);
  if (c.state === "failed") throw new ContentError(`Draft #${n} failed its checks, so it can't be published. Open it to see why.`, 409, c.runs.filter((r) => r.conclusion !== "success").map((r) => `${r.name}: ${r.conclusion}`));
  if (p.mergeable === false) throw new ContentError(`Draft #${n} conflicts with a newer change. Discard it and make it again.`, 409);
  const r = await git.merge(env, n, p.head.sha, p.title);
  return { published: r.merged, title: p.title, note: "Live in about five minutes, once the deploy finishes." };
}

export async function discard(env: Env, actor: Actor, n: number) {
  need(actor, "editor", "discard a draft");
  const p = await git.draft(env, n);
  if (p.state !== "open") throw new ContentError(`Draft #${n} isn't open.`, 409);
  await git.discard(env, n, p.head.ref);
  return { discarded: true, title: p.title };
}
