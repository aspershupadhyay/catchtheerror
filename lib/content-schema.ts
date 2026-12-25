// The shape of everything the studio can edit, and the checks it must pass. Shared by the build (lib/courses.ts),
// the unit tests, the studio's API and the MCP server (worker/), so a course that the admin or Claude writes is held
// to exactly the rules the site is built with. No imports: this file runs in Node, the browser and a Worker.

export const TONES = ["sky", "butter", "rose", "sage", "lilac", "clay"] as const;
export type Tone = (typeof TONES)[number];

/** The drawings a cover can carry. Each is a halftone print of one idea (lib/covers.ts draws them). */
export const COVER_ARTS = {
  globe: "a request arcing over a globe",
  network: "a network with one route lit to the answer",
  branch: "a branch that leaves and comes back",
  rings: "rings of defence around a keyhole",
  stack: "a stack of servers, one light red",
  pieces: "a sentence cut into pieces",
  bars: "bars with their noise",
  decay: "bars shrinking step by step",
  shares: "scores turned into shares of one whole",
  page: "a page with one line that gives orders",
  route: "four stops on a route",
  exchange: "a request and its answer",
  plain: "a soft fade, no drawing",
} as const;
export type CoverArt = keyof typeof COVER_ARTS;

/** The drawings a course or one of its parts can have (lib/sketches.ts draws them). Each is the idea itself. */
export const SKETCHES = {
  words: "a sentence and the words that could come next",
  letters: "a short formula, and the number that goes in for its letter",
  dice: "a curve of chances with one part shaded",
  slope: "a ball on a hill, with the line that touches it",
  network: "circles in layers, wired up",
  tensor: "a block of numbers",
  filter: "a window sliding over a picture",
  flow: "boxes joined by arrows",
  attention: "words joined by lines, some thicker",
  layers: "a tall stack of layers",
  tune: "sliders set by hand",
  reward: "an agent, a world and the loop between them",
  scales: "bars with their margins of error",
  tools: "a loop of steps with a tool in it",
  pipeline: "a line of machines, one after another",
  servers: "one request, and the machines behind it",
  request: "a browser asking and a server answering",
  code: "a page of code with one line marked",
  branch: "a branch that leaves and comes back",
  table: "a table with one row picked out",
  lock: "a wall with one way in",
} as const;
export type Sketch = keyof typeof SKETCHES;
const SKETCH_NAMES = Object.keys(SKETCHES) as unknown as readonly Sketch[];

export const LEVELS = ["Starter", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];

export type PlannedSlot = { planned: string; question: string };
/** a written lesson's slug, or a planned lesson: its working title and the question it will answer */
export type Slot = string | PlannedSlot;
export type ModuleData = {
  /** the topic, the way you'd look it up: "Transformers" */
  title: string;
  blurb: string;
  lessons: Slot[];
  /** the drawing beside it: one of lib/sketches.ts */
  sketch?: Sketch;
  /** optional: worth doing, but the course goes on without it */
  side?: boolean;
  /** lessons of other courses that belong here too, by slug: the course page lists them after this part's own, each at its own address */
  also?: string[];
};
export type CourseData = {
  slug: string;
  /** the field it belongs to: a slug from library.json's fields */
  field: string;
  title: string;
  /** one or two words, for the cover and menus */
  short: string;
  tagline: string;
  /** the meta description: under 160 characters */
  description: string;
  /** what somebody can do at the end, each finishing the sentence "You can…" */
  outcomes: string[];
  /** what you need to know before lesson one */
  start: string;
  /** the courses to take before this one, in order: slugs. They make the path from beginner to advanced */
  needs?: string[];
  tone: Tone;
  cover: { art: CoverArt };
  /** the drawing that stands for the course: one of lib/sketches.ts */
  sketch: Sketch;
  /** put away: off every list, menu and search, with its pages still there for whoever has the address */
  archived?: boolean;
  modules: ModuleData[];
};
/** a subject, like AI or Security: a shelf that courses go on */
export type FieldData = { slug: string; title: string; blurb: string };
/** a reason to be here, and the courses that get you there, in order */
export type GoalData = { slug: string; title: string; text: string; courses: string[] };
export type LibraryData = { fields: FieldData[]; goals: GoalData[]; courses: string[] };

/** What kind of lesson it is, which decides what it can't do without (TEMPLATES in lib/lesson-rules.ts). */
export const TEMPLATE_NAMES = ["idea", "build", "case"] as const;
export type Template = (typeof TEMPLATE_NAMES)[number];

export type LessonCover = { art: CoverArt; tone: Tone; title: string; kicker: string };
export type LessonMeta = {
  slug: string;
  /** the topic, in as few words as it takes: "Derivatives", "RAG" */
  title: string;
  /** one plain line under the title: what the thing is or does */
  line: string;
  /** what the lesson's picture shows (lib/pictures), as the words under it */
  picture: string;
  /** the lesson's own glossary, in the order the words come up: ids in lib/glossary.ts */
  words: string[];
  /** under 160 characters: the meta description and the card text */
  description: string;
  /** the title in search results, where there's nothing round it to say what it's about: "Derivatives: how to measure the rate of change" */
  seo: string;
  /** the question the lesson answers */
  question: string;
  /** the answer in a sentence or two, for search engines and AI assistants */
  answer: string;
  /** what you can do afterwards, each finishing the sentence "You can…", for search engines and AI assistants */
  learn: string[];
  /** what kind of lesson it is */
  template: Template;
  minutes: number;
  level: Level;
  published: string;
  updated?: string;
  /** a shorter title for the list beside a lesson, if the title is too long for it */
  short?: string;
  cover?: LessonCover;
};

// ------------------------------------------------------------------------------------------------ checks
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Problems = string[];
const str = (p: Problems, v: unknown, name: string, min = 1, max = 400) => {
  if (typeof v !== "string") return void p.push(`${name} must be text`);
  const t = v.trim();
  if (!t.length && min > 0) p.push(`${name} is empty`);
  else if (t.length < min) p.push(`${name} is too short: at least ${min} characters (${t.length})`);
  if (t.length > max) p.push(`${name} is longer than ${max} characters (${t.length})`);
};
const oneOf = <T extends readonly string[]>(p: Problems, v: unknown, name: string, list: T) => {
  if (!list.includes(v as string)) p.push(`${name} must be one of: ${list.join(", ")}`);
};

const list = (p: Problems, v: unknown, name: string, [least, most]: readonly [number, number], [min, max]: readonly [number, number]) => {
  if (!Array.isArray(v) || v.length < least || v.length > most) return void p.push(`${name}: give ${least} to ${most}`);
  v.forEach((x, i) => str(p, x, `${name} ${i + 1}`, min, max));
};

/** How big a course's plan may be: parts, and lessons in each part. Everything that edits a plan reads these. */
export const PLAN_LIMITS = { parts: 16, lessons: 16 } as const;
/** A lesson's title is its topic and nothing else. What it's about goes in the line under it, and in `seo` for search results. */
export const TITLE_MAX = 34;
/** A planned lesson has no line under it yet, so its title may say more. */
export const PLANNED_MAX = 60;
/** How many courses one course may ask for first. Each of those can ask for others. */
export const NEEDS_MAX = 3;
/** How many things a course, and a lesson, says you'll be able to do. */
export const OUTCOMES = [3, 6] as const;
export const LEARNS = [2, 4] as const;

export function checkCourse(v: unknown): Problems {
  const p: Problems = [];
  const c = v as Partial<CourseData>;
  if (!c || typeof c !== "object") return ["a course must be an object"];
  if (typeof c.slug !== "string" || !SLUG.test(c.slug) || c.slug.length > 40) p.push("slug must be lower-case words joined by hyphens, up to 40 characters");
  str(p, c.title, "title", 3, 60);
  str(p, c.short, "short", 1, 16);
  str(p, c.tagline, "tagline", 10, 160);
  str(p, c.description, "description", 40, 160);
  if (typeof c.field !== "string" || !SLUG.test(c.field)) p.push("field must be one of the library's fields");
  list(p, c.outcomes, "what you can do at the end", OUTCOMES, [8, 90]);
  str(p, c.start, "what you need first", 8, 160);
  if (c.needs !== undefined && (!Array.isArray(c.needs) || c.needs.length > NEEDS_MAX || c.needs.some((x) => typeof x !== "string" || !SLUG.test(x)))) p.push(`courses to take first: up to ${NEEDS_MAX} course slugs`);
  oneOf(p, c.sketch, "drawing", SKETCH_NAMES);
  if (c.archived !== undefined && typeof c.archived !== "boolean") p.push("archived must be true or false");
  oneOf(p, c.tone, "tone", TONES);
  if (!c.cover || typeof c.cover !== "object") p.push("cover is missing");
  else oneOf(p, c.cover.art, "cover.art", Object.keys(COVER_ARTS) as unknown as readonly string[]);
  if (!Array.isArray(c.modules) || c.modules.length < 1 || c.modules.length > PLAN_LIMITS.parts) p.push(`a course has 1 to ${PLAN_LIMITS.parts} parts`);
  else
    c.modules.forEach((m, i) => {
      const at = `part ${i + 1}`;
      str(p, m?.title, `${at} title`, 3, 60);
      str(p, m?.blurb, `${at} summary`, 3, 140);
      if (m?.sketch !== undefined) oneOf(p, m.sketch, `${at}, drawing`, SKETCH_NAMES);
      if (m?.side !== undefined && typeof m.side !== "boolean") p.push(`${at}, optional must be true or false`);
      const also = m?.also ?? [];
      if (!Array.isArray(also) || also.length > PLAN_LIMITS.lessons || also.some((s) => typeof s !== "string" || !SLUG.test(s))) return void p.push(`${at}, lessons from other courses: up to ${PLAN_LIMITS.lessons} lesson slugs`);
      if (!Array.isArray(m?.lessons) || (!m.lessons.length && !also.length) || m.lessons.length > PLAN_LIMITS.lessons) return void p.push(`${at} has 1 to ${PLAN_LIMITS.lessons} lessons`);
      m.lessons.forEach((s, j) => {
        if (typeof s === "string") {
          if (!SLUG.test(s)) p.push(`${at}, lesson ${j + 1}: "${s}" is not a lesson slug`);
        } else {
          str(p, s?.planned, `${at}, lesson ${j + 1} title`, 3, PLANNED_MAX);
          str(p, s?.question, `${at}, lesson ${j + 1} question`, 8, 200);
        }
      });
    });
  return p;
}

/** The longest name that fits on one line of the contents list. */
const SHORT_MAX = 26;

export function checkLessonMeta(v: unknown): Problems {
  const p: Problems = [];
  const m = v as Partial<LessonMeta>;
  if (!m || typeof m !== "object") return ["meta must be an object"];
  if (typeof m.slug !== "string" || !SLUG.test(m.slug) || m.slug.length > 60) p.push("slug must be lower-case words joined by hyphens");
  str(p, m.title, "title", 2, TITLE_MAX);
  str(p, m.line, "line under the title", 20, 95);
  str(p, m.picture, "words under the picture", 20, 160);
  list(p, m.words, "words", [3, 10], [1, 60]);
  if (m.short !== undefined) str(p, m.short, "short title", 2, SHORT_MAX);
  else if (typeof m.title === "string" && m.title.length > SHORT_MAX) p.push(`title is longer than ${SHORT_MAX} characters, so the contents list needs a "short" one as well`);
  str(p, m.description, "description", 40, 160);
  str(p, m.seo, "title in search results", 12, 60);
  str(p, m.question, "question", 8, 200);
  str(p, m.answer, "short answer", 40, 320);
  list(p, m.learn, "what you can do afterwards", LEARNS, [8, 90]);
  oneOf(p, m.template, "kind of lesson", TEMPLATE_NAMES);
  if (typeof m.minutes !== "number" || m.minutes < 1 || m.minutes > 60) p.push("minutes must be 1 to 60");
  oneOf(p, m.level, "level", LEVELS);
  if (typeof m.published !== "string" || !DATE.test(m.published)) p.push("published must be a date, YYYY-MM-DD");
  if (m.updated !== undefined && (typeof m.updated !== "string" || !DATE.test(m.updated))) p.push("updated must be a date, YYYY-MM-DD");
  if (m.cover) {
    oneOf(p, m.cover.art, "cover.art", Object.keys(COVER_ARTS) as unknown as readonly string[]);
    oneOf(p, m.cover.tone, "cover.tone", TONES);
    str(p, m.cover.title, "cover title", 1, 24);
    str(p, m.cover.kicker, "cover kicker", 1, 40);
  }
  return p;
}

/** Checks the fields and goals on their own: the part of the library an owner edits. */
export function checkShelves(lib: LibraryData): Problems {
  const p: Problems = [];
  const unique = (what: string, xs: { slug: string }[]) => {
    const seen = new Set<string>();
    for (const x of xs) {
      if (typeof x?.slug !== "string" || !SLUG.test(x.slug)) p.push(`${what} "${x?.slug}" needs a slug of lower-case words joined by hyphens`);
      if (seen.has(x?.slug)) p.push(`${what} "${x.slug}" is there twice`);
      seen.add(x?.slug);
    }
  };
  if (!Array.isArray(lib.fields) || !lib.fields.length) return ["the library needs at least one field"];
  if (!Array.isArray(lib.goals)) return ["goals must be a list"];
  unique("field", lib.fields);
  unique("goal", lib.goals);
  for (const f of lib.fields) {
    str(p, f.title, `field "${f.slug}" title`, 2, 32);
    str(p, f.blurb, `field "${f.slug}" summary`, 8, 140);
  }
  for (const g of lib.goals) {
    str(p, g.title, `goal "${g.slug}" title`, 3, 48);
    str(p, g.text, `goal "${g.slug}" text`, 10, 200);
    if (!Array.isArray(g.courses) || !g.courses.length) p.push(`goal "${g.slug}" needs at least one course`);
    else for (const c of g.courses) if (!lib.courses.includes(c)) p.push(`goal "${g.slug}" names "${c}", which isn't a course`);
  }
  return p;
}

/** Everything to take before a course, right back to the beginning, in the order to take it. */
export function before(slug: string, courses: Record<string, unknown>, seen: string[] = [slug]): string[] {
  const needs = (courses[slug] as CourseData | undefined)?.needs;
  const out: string[] = [];
  for (const n of Array.isArray(needs) ? needs : []) {
    if (seen.includes(n)) {
      out.push(n);
      continue;
    }
    for (const x of [...before(n, courses, [...seen, n]), n]) if (!out.includes(x)) out.push(x);
  }
  return out;
}

/** Checks the library as a whole: every course listed exists, and every lesson a course names is written. */
export function checkLibrary(lib: LibraryData, courses: Record<string, unknown>, lessons: Set<string>): Problems {
  const p: Problems = checkShelves(lib);
  const seen = new Set<string>();
  const homes = new Map<string, string>();
  for (const slug of lib.courses) {
    if (seen.has(slug)) p.push(`${slug} is listed twice`);
    seen.add(slug);
    const c = courses[slug] as CourseData | undefined;
    if (!c) {
      p.push(`${slug} is listed but has no file`);
      continue;
    }
    if (c.slug !== slug) p.push(`${slug}.json says its slug is ${c.slug}`);
    for (const e of checkCourse(c)) p.push(`${slug}: ${e}`);
    if (!lib.fields?.some((f) => f.slug === c.field)) p.push(`${slug}: there's no field called "${c.field}"`);
    for (const n of Array.isArray(c.needs) ? c.needs : []) {
      if (!lib.courses.includes(n)) p.push(`${slug}: asks for "${n}" first, which isn't a course`);
      else if (before(n, courses).includes(slug)) p.push(`${slug} and ${n} each ask for the other first`);
    }
    for (const m of c.modules ?? [])
      for (const s of m.lessons ?? []) {
        if (typeof s !== "string") continue;
        if (!lessons.has(s)) p.push(`${slug}: lesson "${s}" has no file`);
        // a lesson has one address, so it lives in one course
        if (homes.has(s)) p.push(`${slug}: lesson "${s}" is already in ${homes.get(s)}`);
        homes.set(s, slug);
      }
  }
  // a borrowed lesson has to be written, and at home somewhere else
  for (const slug of lib.courses)
    for (const m of (courses[slug] as CourseData | undefined)?.modules ?? [])
      for (const s of Array.isArray(m.also) ? m.also : []) {
        if (!homes.has(s)) p.push(`${slug}: "${s}", listed from another course, isn't a written lesson in any`);
        else if (homes.get(s) === slug) p.push(`${slug}: "${s}" is this course's own lesson, so it can't be listed from another`);
      }
  for (const slug of Object.keys(courses)) if (!seen.has(slug)) p.push(`${slug}.json is not listed in library.json`);
  return p;
}

/** Writes a lesson's meta block the way the .mdx files have it, so a lesson the studio makes reads like one a person wrote. */
export function metaBlock(m: LessonMeta) {
  const q = (s: string) => JSON.stringify(s);
  const lines = [
    `  slug: ${q(m.slug)},`,
    `  title: ${q(m.title)},`,
    `  line: ${q(m.line)},`,
    `  picture: ${q(m.picture)},`,
    `  words: [${m.words.map(q).join(", ")}],`,
    `  seo: ${q(m.seo)},`,
    `  description: ${q(m.description)},`,
    `  question: ${q(m.question)},`,
    `  answer:\n    ${q(m.answer)},`,
    `  learn: [\n${m.learn.map((x) => `    ${q(x)},`).join("\n")}\n  ],`,
    `  template: ${q(m.template)},`,
    `  minutes: ${m.minutes},`,
    `  level: ${q(m.level)},`,
    `  published: ${q(m.published)},`,
    ...(m.updated ? [`  updated: ${q(m.updated)},`] : []),
    ...(m.short ? [`  short: ${q(m.short)},`] : []),
    ...(m.cover ? [`  cover: { art: ${q(m.cover.art)}, tone: ${q(m.cover.tone)}, title: ${q(m.cover.title)}, kicker: ${q(m.cover.kicker)} },`] : []),
  ];
  return `export const meta = {\n${lines.join("\n")}\n};\n`;
}

/**
 * Splits an .mdx lesson into its meta and its body without running any code: the meta block is read as a plain
 * object literal (strings, numbers, booleans, nested objects and arrays). Throws on anything else.
 */
export function parseLesson(source: string): { meta: LessonMeta; body: string } {
  const start = source.indexOf("export const meta = {");
  if (start < 0) throw new Error("no meta block");
  let i = start + "export const meta = ".length;
  const s = source;
  const ws = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  const value = (): unknown => {
    ws();
    const c = s[i];
    if (c === "{") {
      i++;
      const o: Record<string, unknown> = {};
      for (;;) {
        ws();
        if (s[i] === "}") return i++, o;
        let key: string;
        if (s[i] === '"') key = value() as string;
        else {
          const m = /^[A-Za-z_$][\w$]*/.exec(s.slice(i));
          if (!m) throw new Error(`bad key at ${i}`);
          key = m[0];
          i += key.length;
        }
        ws();
        if (s[i++] !== ":") throw new Error(`expected : at ${i}`);
        o[key] = value();
        ws();
        if (s[i] === ",") i++;
      }
    }
    if (c === "[") {
      i++;
      const a: unknown[] = [];
      for (;;) {
        ws();
        if (s[i] === "]") return i++, a;
        a.push(value());
        ws();
        if (s[i] === ",") i++;
      }
    }
    if (c === '"') {
      let j = i + 1;
      while (s[j] !== '"') j += s[j] === "\\" ? 2 : 1;
      const str = JSON.parse(s.slice(i, j + 1));
      i = j + 1;
      return str;
    }
    const m = /^(-?\d+(?:\.\d+)?|true|false|null)/.exec(s.slice(i));
    if (!m) throw new Error(`unexpected "${s.slice(i, i + 12)}" in meta`);
    i += m[0].length;
    return JSON.parse(m[0]);
  };
  const meta = value() as LessonMeta;
  ws();
  if (s[i] === ";") i++;
  return { meta, body: s.slice(i).replace(/^\s*\n/, "") };
}
