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
type Snapshot = { library: LibraryData; courses: Record<string, CourseData>; site: Record<string, unknown>; lessons: Record<string, LessonMeta>; health: Record<string, unknown>; bodies: Record<string, string> };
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
    return { meta: m, body: (LIVE.bodies[slug] ?? null) as string | null };
  }
  return parseLesson(src);
}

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

/** What makes a part a layer of the dig. All optional: a part without them is drawn from its title. */
type Layer = Pick<ModuleData, "fault" | "says" | "dino" | "side">;
const layerOf = (p: Layer): Layer => ({ ...(p.fault ? { fault: p.fault } : {}), ...(p.says ? { says: p.says } : {}), ...(p.dino ? { dino: p.dino } : {}), ...(p.side ? { side: true } : {}) });

/** A replanned course keeps each layer's extras: a part that doesn't mention them takes the ones it had, by title. */
export const keepLayers = (before: ModuleData[], after: ModuleData[]): ModuleData[] =>
  after.map((m) => {
    const old = before.find((o) => o.title === m.title);
    return { title: m.title, blurb: m.blurb, ...layerOf({ fault: m.fault ?? old?.fault, says: m.says ?? old?.says, dino: m.dino ?? old?.dino, side: m.side ?? old?.side }), lessons: m.lessons };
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
  dino: string;
  tone: CourseData["tone"];
  art: CourseData["cover"]["art"];
  parts?: (Layer & { title: string; blurb: string; lessons?: { title: string; question: string }[] })[];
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
    tone: i.tone,
    cover: { art: i.art },
    dino: i.dino,
    modules: parts.map((p) => ({ title: p.title, blurb: p.blurb, ...layerOf(p), lessons: (p.lessons?.length ? p.lessons : [{ title: "To be planned", question: "What will this lesson answer?" }]).map((l) => ({ planned: l.title, question: l.question })) })),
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
  for (const k of ["title", "short", "tagline", "description", "field", "start", "dino", "tone"] as const) if (a[k] !== b[k]) out.push(`${k}: "${a[k]}" → "${b[k]}"`);
  if (a.cover.art !== b.cover.art) out.push(`cover: ${a.cover.art} → ${b.cover.art}`);
  if (JSON.stringify(a.outcomes) !== JSON.stringify(b.outcomes)) out.push(`what you can do at the end: ${b.outcomes.join("; ")}`);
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
  return save(
    env,
    actor,
    { kind: "remove", slug, draft, title: `Remove course: ${c.title}`, summary: `Takes "${c.title}" out of the library. Its written lessons stay in content/lessons and can be moved to another course.`, files: { [`content/courses/${slug}.json`]: null, "content/library.json": json(library) } },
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

/** An emptied search title means "use the lesson's own". */
const tidy = (m: LessonMeta): LessonMeta => {
  const { seo, ...rest } = m;
  return seo?.trim() ? { ...rest, seo } : rest;
};

export type LessonInput = Omit<LessonMeta, "slug" | "published" | "updated"> & { slug?: string };

/**
 * Writes a new lesson and puts it in a course: it replaces the planned slot with the same title (or the one at
 * `replace`), or goes at `position` in the part.
 */
export async function writeLesson(env: Env, actor: Actor, a: { course: string; part: number; meta: LessonInput; body: string; replace?: number; position?: number; draft?: number }) {
  const { ref } = await base(env, a.draft);
  const s = await state(env, ref);
  const c = structuredClone(s.courses[a.course]);
  if (!c) throw new ContentError(`There's no course called "${a.course}".`, 404);
  const m = c.modules[a.part - 1];
  if (!m) throw new ContentError(`${c.title} has ${c.modules.length} parts; there's no part ${a.part}.`);
  const slug = a.meta.slug?.trim() || slugify(a.meta.short || a.meta.title);
  if (s.lessons.has(slug)) throw new ContentError(`A lesson called "${slug}" already exists. Use update_lesson to change it.`, 409);
  const meta = tidy({ ...a.meta, slug, published: today() });
  const problems = checkLessonMeta(meta);
  if (!a.body || a.body.trim().length < 200) problems.push("the lesson body is too short to publish (under 200 characters)");
  if (problems.length) throw new ContentError("The lesson isn't ready yet.", 422, problems);
  const planned = (l: Slot) => typeof l !== "string" && l.planned.toLowerCase() === meta.title.toLowerCase();
  let at = a.replace ? a.replace - 1 : m.lessons.findIndex(planned);
  if (at >= 0 && at < m.lessons.length && typeof m.lessons[at] !== "string") m.lessons[at] = slug;
  else {
    at = a.position ? Math.max(0, Math.min(m.lessons.length, a.position - 1)) : m.lessons.length;
    m.lessons.splice(at, 0, slug);
  }
  return save(
    env,
    actor,
    {
      kind: "lesson",
      slug,
      draft: a.draft,
      title: `New lesson: ${meta.title}`,
      summary: `Writes "${meta.title}" (${meta.minutes} min, ${meta.level}) into ${c.title}, part ${a.part}, place ${at + 1}.\n\nQuestion: ${meta.question}`,
      files: { [`content/lessons/${slug}.mdx`]: `${metaBlock(meta)}\n${a.body.trim()}\n`, [`content/courses/${a.course}.json`]: json(c) },
    },
    { ...s, courses: { ...s.courses, [a.course]: c }, lessons: new Set([...s.lessons, slug]) },
  );
}

export async function updateLesson(env: Env, actor: Actor, slug: string, a: { meta?: Partial<LessonInput>; body?: string; draft?: number }) {
  const { ref } = await base(env, a.draft);
  const src = await git.readFile(env, `content/lessons/${slug}.mdx`, ref);
  if (src === null) throw new ContentError(`There's no lesson called "${slug}".`, 404);
  const cur = parseLesson(src);
  const meta = tidy({ ...cur.meta, ...(a.meta ?? {}), slug, published: cur.meta.published, updated: today() });
  const problems = checkLessonMeta(meta);
  if (problems.length) throw new ContentError("That change breaks the lesson's rules.", 422, problems);
  const body = a.body ?? cur.body;
  const s = await state(env, ref);
  return save(
    env,
    actor,
    { kind: "lesson", slug, draft: a.draft, title: `Edit lesson: ${meta.title}`, summary: `Updates "${meta.title}"${a.body ? " (text and settings)" : " (settings)"}.`, files: { [`content/lessons/${slug}.mdx`]: `${metaBlock(meta)}\n${body.trim()}\n` } },
    s,
  );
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
