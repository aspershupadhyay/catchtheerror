import { ROOM } from "@/lib/drawings";
import { checkDrawing, KINDS, LIMITS } from "@/lib/drawings/check";
import { PENS, THINGS, type Drawing, type Drawings } from "@/lib/drawings/spec";
import { AREAS, TERMS } from "@/lib/glossary";
import { COVER_ARTS, LEARNS, LEVELS, NEEDS_MAX, OUTCOMES, PLAN_LIMITS, SKETCHES, TEMPLATE_NAMES, TITLE_MAX, TONES, checkLessonMeta } from "../../lib/content-schema";
import { BLOCKS, LABS, TEMPLATES, houseRules, starter } from "../../lib/lesson-rules";
import { voice } from "@/lib/voice";
import * as content from "./content";
import { ContentError, type Actor } from "./content";
import { store, type Env } from "./env";
import { GitHubError } from "./github";
import { inviteMail, send } from "./mail";
import { preview } from "./preview";
import { RANK, ROLES, type Role, type User } from "./roles";

// The studio's MCP server, at /admin/mcp. Claude (or any MCP client) connects with OAuth: the person signs in to the
// studio with two-factor and approves the connection, and from then on every tool runs as them, with their role.
// The role is read fresh on every call, so changing someone's role or removing them takes effect at once.
// Stateless Streamable HTTP: each POST is one JSON-RPC message, answered with JSON.

const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"];

type Args = Record<string, unknown>;
type Tool = {
  name: string;
  title: string;
  description: string;
  role: Role;
  /** true for tools that only read */
  read?: boolean;
  /** true for tools that can't be undone by discarding a draft */
  destructive?: boolean;
  input: Record<string, unknown>;
  required?: string[];
  run: (env: Env, a: Actor, args: Args, origin: string) => Promise<unknown>;
};

// ------------------------------------------------------------------------------------------------ schema helpers
const s = (description: string, extra: Record<string, unknown> = {}) => ({ type: "string", description, ...extra });
const n = (description: string) => ({ type: "integer", minimum: 1, description });
const draft = n("Continue an open draft (its number) instead of starting a new one. Group related edits into one draft.");
const confirm = { type: "boolean", description: "Must be true. Ask the person to confirm in the chat before you set it." };
const drawing = (description: string) => s(description, { enum: Object.keys(SKETCHES) });
const partFields = {
  sketch: drawing("The drawing beside this part on the course page. Left out, the part has none there, and the home page and share images use the course's."),
  side: { type: "boolean", description: "true if it's optional: worth doing, but the course goes on without it" },
  also: { type: "array", items: { type: "string" }, description: "Lessons of other courses that belong in this part too, by slug. The course page lists them after the part's own and links to where they are. A part can be nothing but these: give it `lessons: []`." },
};
const partSchema = {
  type: "object",
  properties: {
    title: s("The topic in the words somebody would search for, 3 to 60 characters: Transformers"),
    blurb: s("One line on what you'll learn in it, under 140 characters."),
    ...partFields,
    lessons: {
      type: "array",
      description: `Planned lessons, in order (1 to ${PLAN_LIMITS.lessons}).`,
      items: { type: "object", properties: { title: s(`A working title that names the topic in plain words, 3 to ${TITLE_MAX} characters ("How DNS finds a website")`), question: s("The one question the lesson will answer") }, required: ["title", "question"] },
    },
  },
  required: ["title", "blurb"],
};
const strings = (description: string, [min, max]: readonly [number, number]) => ({ type: "array", description, minItems: min, maxItems: max, items: { type: "string" } });
/** what a course says about itself, beyond its name and plan */
const courseFields = {
  field: s("The subject it belongs to: a field's slug from library_overview, like ai"),
  outcomes: strings(`What somebody can do at the end, ${OUTCOMES[0]} to ${OUTCOMES[1]} of them, each finishing "You can…" in 8 to 90 characters. Only what the lessons really teach; never promise a job.`, OUTCOMES),
  start: s("What you need to know before lesson one, 8 to 160 characters"),
  needs: { type: "array", description: `The courses to take before this one, in order: up to ${NEEDS_MAX} slugs from library_overview. Only the ones straight before it; theirs are worked out. An empty list for a course to start with.`, maxItems: NEEDS_MAX, items: { type: "string" } },
  sketch: drawing("The drawing that stands for the course wherever it is listed"),
};
const coverSchema = {
  type: "object",
  description: "The lesson's own cover: a drawing, a colour, a 1 to 24 character title and a short kicker.",
  properties: { art: s("Drawing", { enum: Object.keys(COVER_ARTS) }), tone: s("Colour", { enum: TONES }), title: s("Cover title"), kicker: s("Cover kicker, under 40 characters") },
  required: ["art", "tone", "title", "kicker"],
};
const metaSchema = (all: boolean) => ({
  type: "object",
  description: "The lesson's settings.",
  properties: {
    slug: s("Its address under the course, lower-case-with-hyphens. Made from the title if left out."),
    title: s(`The topic and nothing else, up to ${TITLE_MAX} characters: "Derivatives", "RAG". No question, no promise`),
    line: s("One plain line under the title that says what the thing is or does, 20 to 95 characters: \"How fast something is changing, right now.\""),
    picture: s("The words under the lesson's picture, 20 to 160 characters: what you're looking at, in the terms of the lesson's one real-life example. Lessons with a \"hero\" drawing show that and not these words, but search engines read them"),
    words: strings("The lesson's own glossary, in the order the words come up: 3 to 10 ids from writing_guide's glossary, or of new words you send in `terms`. Each is explained in the text with <Term id>, in the same order", [3, 10]),
    seo: s("The title in search results, 12 to 60 characters, where nothing round it says what it's about: \"Derivatives: how to measure the rate of change\""),
    short: s("A shorter title for menus, only if the title is over 22 characters"),
    description: s("For search results and cards, 40 to 160 characters: what the reader gets"),
    question: s("The one question the lesson answers"),
    answer: s("The answer in a sentence or two, 40 to 320 characters, for search engines and AI assistants. Readers don't see it, so the lesson has to say it too"),
    learn: strings(`What the reader can do afterwards, ${LEARNS[0]} to ${LEARNS[1]} of them, each finishing "You can…" in 8 to 90 characters`, LEARNS),
    template: s("The kind of lesson, which says what it can't do without (writing_guide lists them)", { enum: TEMPLATE_NAMES }),
    minutes: { type: "integer", minimum: 1, maximum: 60, description: "Reading time; about 200 words a minute" },
    level: s("Level", { enum: LEVELS }),
    cover: coverSchema,
  },
  ...(all ? { required: ["title", "line", "picture", "words", "seo", "description", "question", "answer", "learn", "template", "minutes", "level"] } : {}),
});

const items = { type: "array", minItems: 1, maxItems: LIMITS.items, items: { type: "object" } };
const drawingSchema = {
  type: "object",
  description: "One drawing: what it shows in words, what to draw on a page, and what to draw on a phone. writing_guide has the language it's written in.",
  properties: {
    alt: s(`What's in it, for somebody who can't see it: ${LIMITS.alt[0]} to ${LIMITS.alt[1]} characters`),
    say: s(`The one sentence typed under it when a reader opens it: what to notice, ${LIMITS.say[0]} to ${LIMITS.say[1]} characters`),
    wide: { ...items, description: `Instructions for a sheet ${ROOM.wide} across (the "card" drawing: ${ROOM.card} across)` },
    narrow: { ...items, description: `The same drawing laid out for a phone, ${ROOM.narrow} across. Needed unless the wide one already fits; never for "card"` },
  },
  required: ["alt", "wide"],
};
/** what can come with a lesson, so that nothing about it needs code */
const edits = {
  type: "array",
  description: "Small changes to the text it has now, one after the other: `find` is copied from it exactly and is there once, `put` takes its place.",
  items: { type: "object", properties: { find: s("The words as they are now"), put: s("The words that take their place; empty takes them out") }, required: ["find", "put"] },
};
const extraFields = {
  drawings: {
    type: "object",
    description: 'The lesson\'s drawings by name. "hero" is the big one at the top, "card" the small one for lists and sharing; every other one is put in the text with <Drawing name="…" />. When editing, give only the ones that change; null takes one out.',
    additionalProperties: { anyOf: [drawingSchema, { type: "null" }] },
  },
  terms: {
    type: "array",
    description: "Glossary words this lesson needs that aren't there yet, or whose meaning changes. meta.words and <Term id> then use their ids.",
    items: {
      type: "object",
      properties: { term: s("The word as you'd write it in a list: Byte-pair encoding"), area: s("What it's about", { enum: AREAS }), def: s("What it means, in a sentence or two of plain words, 20 to 260 characters"), also: s("Other words people search for it by"), lesson: s("The slug of the lesson that teaches it; this one if left out") },
      required: ["term", "area", "def"],
    },
  },
};
const given = (x: Args) => ({ ...(x.drawings ? { drawings: x.drawings as never } : {}), ...(Array.isArray(x.terms) ? { terms: x.terms as never } : {}) });
/** a tool's answer with a picture in it */
class Picture {
  constructor(
    public png: string,
    public said: unknown,
  ) {}
}

const str = (v: unknown, name: string) => {
  if (typeof v !== "string" || !v.trim()) throw new ContentError(`${name} is required.`);
  return v.trim();
};
const num = (v: unknown) => (v === undefined || v === null ? undefined : Number(v));
const need = (v: unknown, name: string) => {
  const x = num(v);
  if (!x || !Number.isInteger(x)) throw new ContentError(`${name} must be a whole number.`);
  return x;
};

// ------------------------------------------------------------------------------------------------ tools
const TOOLS: Tool[] = [
  // --- reading
  {
    name: "library_overview",
    title: "What's in the library",
    description: "The library's fields and goals, every course in order with its parts and lessons (written lessons by slug, planned ones by title and question), the site settings, and the drafts waiting to be published. Start here.",
    role: "writer",
    read: true,
    input: {},
    run: async (env) => content.overview(env),
  },
  {
    name: "get_course",
    title: "Read a course",
    description: "One course's full file: its field, title, short name, tagline, description, what you can do at the end, what you need first, its drawing, colour, cover and its plan of parts and lessons.",
    role: "writer",
    read: true,
    input: { slug: s("The course's slug, e.g. web"), draft },
    required: ["slug"],
    run: async (env, _a, x) => content.course(env, str(x.slug, "slug"), await content.refFor(env, num(x.draft))),
  },
  {
    name: "get_lesson",
    title: "Read a lesson",
    description: "A lesson's settings, its full text (MDX), its drawings and its glossary words, plus how it does against the house rules.",
    role: "writer",
    read: true,
    input: { slug: s("The lesson's slug, e.g. url-to-page"), draft },
    required: ["slug"],
    run: async (env, _a, x) => {
      const l = await content.lesson(env, str(x.slug, "slug"), await content.refFor(env, num(x.draft)));
      return { ...l, rules: l.body === null ? null : houseRules(l.meta, l.body) };
    },
  },
  {
    name: "writing_guide",
    title: "How lessons are written",
    description: "How a lesson is told, the language its drawings are written in, the kinds of lesson, the building blocks with snippets, the glossary, and the house rules every lesson is checked against. Read before writing.",
    role: "writer",
    read: true,
    input: {},
    run: async () => ({
      tones: TONES,
      covers: COVER_ARTS,
      levels: LEVELS,
      templates: Object.fromEntries(
        TEMPLATE_NAMES.map((k) => [k, { name: TEMPLATES[k].name, use: TEMPLATES[k].use, parts: TEMPLATES[k].parts.map((p) => `${p.label}: ${p.ask}`), start: starter(k) }]),
      ),
      blocks: BLOCKS,
      glossary: TERMS.map((t) => t.id),
      newWords: "A word that isn't in the glossary comes with the lesson, in `terms`.",
      labs: { names: LABS, note: "Labs are interactive components that already exist; use them by name. New ones are built in code, not here." },
      rules: houseRules({}, "").map(({ id, label, hint }) => ({ id, label, hint })),
      shape: [
        "It's one story, told by somebody who knows the thing and likes it. Read get_lesson tokens first: it's the standard, text and drawings.",
        "The hero drawing comes before the first sentence and holds the whole idea: everything in it, named. Then two short paragraphs: what the thing is, and what knowing it explains.",
        "Start with the simplest thing that could work, and let it break. Fix it, and let that break too. The real thing is what's left. That's what makes somebody read on.",
        "One example all the way through, from ordinary life, with small round numbers. Everybody in the world has to know it already. Never explain AI with AI.",
        "Then take the whole thing apart, a piece at a time: the hero again with one part picked out (<Drawing name=\"hero\" lit=\"pieces\" />), what that part does, and a close-up of it.",
        "A drawing about every 100 words, never more than three paragraphs without one. The text says one thing, the drawing shows it, the text goes on. Don't write \"as you can see\".",
        "Four to seven headings, each a few plain words for what's in it. No bullet points in the story, no bold labels, at most one table. Paragraphs of two to five sentences.",
        "Say the everyday word first and the real word right after, inside <Term id>: it gets a small number and its meaning beside it. Every word in meta.words is explained that way, once, in that order.",
        "Code only if somebody would really write it: one short block that gives the numbers they've already seen. Maths the same way: by hand first, then the formula.",
        "Teach one idea, then let them use it before the next one comes: a <Try> with a worked <Answer>, a tool, or a program. The first of those comes before halfway. Make a number that they have to find bold in the answer, and they can type theirs and have it checked (<Answer words> if a bold number there isn't what's asked). A Python program that runs in a browser gets a Run button by itself.",
        "Show a mistake where people make it, in the section it belongs to. Don't collect them in a list near the end.",
        "No two neighbours alike. Read the outlines of the lessons before and after with get_lesson, and give this one its own way to end: something they build, a surprise, a program to repair, or a few problems. The older lessons nearly all end on Where it goes wrong and Your turn, so don't copy that.",
        "The last paragraph hands them to the next lesson. No summary. The page adds the glossary by itself.",
      ],
      drawings: {
        how: `Drawings are content: a list of instructions, drawn by hand-like pens. The sheet is ${ROOM.wide} across on a page and ${ROOM.narrow} on a phone, 1 unit is 1 pixel, [0, 0] is the top left. Things are drawn in the order you give them. Use preview_drawing to see each one before you save it.`,
        kinds: Object.fromEntries(Object.entries(KINDS).map(([k, { use, can, example }]) => [k, { use, can: Object.keys(can), example }])),
        parts: "Any instruction can say part: \"pieces\". <Drawing name=\"hero\" lit=\"pieces\" /> then shows the same drawing with only that part in colour. whole: true leaves an instruction out of those.",
        pens: `${PENS.join(", ")}. Each colour means one thing in the whole lesson. Red is only for something gone wrong. soft (grey) is for what's not the point.`,
        things: Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [k, `${v.use} (${v.size} if you don't say)`])),
        rules: [
          `Words at least ${LIMITS.small}, 17 to 20 for most, and few of them: names, numbers, never sentences.`,
          "Names go beside the thing with a note, not in a list under the drawing.",
          "The same thing looks the same in every drawing of a lesson.",
          "Too small to see? Put a glass over it.",
          "Made of layers? Use layers, and lift one out at a time.",
        ],
      },
      voice: "Write for one bright person who has never met this. Short sentences, one idea in each, common words. Say the new word right after they've seen the thing it names, in bold, once. Never use a word before it's explained. No question as a heading or a title, no story before the subject, no clever last line, no long dashes, no “not just X but Y”. Never invent numbers, quotes or results: work them out, or run the code and print what it really printed. The full standard is docs/writing-lessons.md.",
    }),
  },
  {
    name: "check_lesson",
    title: "Check a lesson before saving",
    description: "Runs a whole lesson (settings, text, drawings, new glossary words) against everything that would stop it being published, without saving it. For a lesson that exists give its slug and only what changes. Empty problems and every rule ok means it can be saved. `voice` is what a careful reader would hear in it: put that right too.",
    role: "writer",
    read: true,
    input: { slug: s("A written lesson's slug, to check a change to it"), meta: metaSchema(false), body: s("The lesson text (MDX)"), edits, ...extraFields, draft },
    run: async (env, _a, x) => {
      const ref = await content.refFor(env, num(x.draft));
      const was = typeof x.slug === "string" ? await content.lesson(env, x.slug, ref) : { meta: { slug: "new-lesson", published: "2026-01-01" }, body: "", drawings: {} };
      const meta = { ...was.meta, ...((x.meta ?? {}) as object) } as Parameters<typeof content.checkWhole>[0];
      const body = content.edited(typeof x.body === "string" ? x.body : (was.body ?? ""), Array.isArray(x.edits) ? (x.edits as content.Edit[]) : undefined);
      const drawings = Object.fromEntries(Object.entries({ ...was.drawings, ...((x.drawings ?? {}) as Drawings) }).filter(([, d]) => d)) as Drawings;
      const terms = (Array.isArray(x.terms) ? x.terms : []) as never[];
      const words = [...(await content.glossary(env, ref)), ...terms];
      return { problems: content.checkWhole(meta, body, drawings, words, terms), rules: houseRules(meta, body), voice: voice(meta, body) };
    },
  },
  {
    name: "preview_drawing",
    title: "See a drawing",
    description: "Draws one drawing and sends back the picture, the page's version on the left and the phone's on the right, with anything that's wrong with it. Give the drawing itself, or a lesson's slug and the drawing's name. Nothing is saved. Look at every drawing before you save it.",
    role: "writer",
    read: true,
    input: { name: s('Its name: "hero", "card", or your own'), drawing: drawingSchema, slug: s("A lesson's slug, to see a drawing it already has"), lit: s("Pick out this part"), draft },
    required: ["name"],
    run: async (env, _a, x) => {
      const name = str(x.name, "name");
      const d = (x.drawing ?? (typeof x.slug === "string" ? (await content.lesson(env, x.slug, await content.refFor(env, num(x.draft)))).drawings[name] : undefined)) as Drawing | undefined;
      if (!d) throw new ContentError("Give the drawing, or the slug of a lesson that has one called that.");
      const problems = checkDrawing(name, d);
      // a drawing whose instructions don't make sense can't be drawn, only talked about
      if (problems.some((p) => /, line \d+/.test(p) || /is the list|a drawing is|alt says/.test(p))) return { problems };
      return new Picture(await preview(name, d, typeof x.lit === "string" ? x.lit : undefined), { problems });
    },
  },
  {
    name: "list_drafts",
    title: "Drafts waiting",
    description: "Open drafts (each a pull request), with the files they change and whether their checks have passed.",
    role: "writer",
    read: true,
    input: {},
    run: async (env) => ({ drafts: await content.listDrafts(env) }),
  },
  {
    name: "activity",
    title: "Recent activity",
    description: "Who did what in the studio, newest first: sign-ins, drafts, publishes, team changes.",
    role: "writer",
    read: true,
    input: {},
    run: async (env) => ({ items: await store(env).activity(50) }),
  },

  // --- drafting (every change is a draft; nothing goes live until it's published)
  {
    name: "plan_lesson",
    title: "Plan a lesson",
    description: "Adds a planned lesson (a working title and the question it will answer) to a part of a course. Saved as a draft.",
    role: "writer",
    input: { course: s("Course slug"), part: n("Part number, from 1"), title: s(`A working title that names the topic in plain words, 3 to ${TITLE_MAX} characters ("How DNS finds a website")`), question: s("The question it will answer"), position: n("Place in the part, from 1; the end if left out"), draft },
    required: ["course", "part", "title", "question"],
    run: (env, a, x) => content.planLesson(env, a, { course: str(x.course, "course"), part: need(x.part, "part"), title: str(x.title, "title"), question: str(x.question, "question"), position: num(x.position), draft: num(x.draft) }),
  },
  {
    name: "write_lesson",
    title: "Write a lesson",
    description:
      "Writes a new lesson into a course. It takes the place of the planned lesson with the same title or question (or the one at `replace`), or goes at `position`. It brings everything with it: text, drawings and new glossary words. Call writing_guide first, look at each drawing with preview_drawing, and run check_lesson before this. Saved as a draft.",
    role: "writer",
    input: { course: s("Course slug"), part: n("Part number, from 1"), meta: metaSchema(true), body: s("The lesson text in MDX, without the meta block"), ...extraFields, replace: n("Place of the planned lesson to replace, from 1"), position: n("Place in the part, from 1"), draft },
    required: ["course", "part", "meta", "body"],
    run: (env, a, x) => content.writeLesson(env, a, { course: str(x.course, "course"), part: need(x.part, "part"), meta: x.meta as never, body: str(x.body, "body"), replace: num(x.replace), position: num(x.position), draft: num(x.draft), ...given(x) }),
  },
  {
    name: "update_lesson",
    title: "Edit a lesson",
    description: "Changes a written lesson: any of its settings, its text, its drawings, its glossary words. For a sentence or two send `edits`, not the whole text. Give only what changes. Saved as a draft; if a drawing still needs work it's saved all the same, and `problems` says what to put right.",
    role: "writer",
    input: { slug: s("Lesson slug"), meta: metaSchema(false), body: s("The whole new text, if most of it changes"), edits, ...extraFields, draft },
    required: ["slug"],
    run: (env, a, x) => content.updateLesson(env, a, str(x.slug, "slug"), { meta: x.meta as never, body: typeof x.body === "string" ? x.body : undefined, edits: Array.isArray(x.edits) ? (x.edits as content.Edit[]) : undefined, draft: num(x.draft), ...given(x) }),
  },
  {
    name: "update_glossary",
    title: "Edit the glossary",
    description: "Adds words to the glossary or changes what they mean, when no lesson is being written. Saved as a draft.",
    role: "writer",
    input: { terms: extraFields.terms, draft },
    required: ["terms"],
    run: (env, a, x) => content.updateGlossary(env, a, { terms: (x.terms ?? []) as never, draft: num(x.draft) }),
  },
  {
    name: "update_course",
    title: "Edit a course",
    description:
      "Renames or rewords a course, or replans it. Give only what changes. `parts`, if given, replaces the whole plan: keep written lessons by their slug (as strings) and planned ones as {planned, question}. A part keeps its extras (sketch, side, also) unless you give new ones. Writers can't change its field, colour or cover. Saved as a draft.",
    role: "writer",
    input: {
      slug: s("Course slug"),
      title: s("3 to 60 characters"),
      short: s("One or two words for the cover and menus"),
      tagline: s("One line, 10 to 160 characters"),
      description: s("For search results, 40 to 160 characters"),
      ...courseFields,
      archived: { type: "boolean", description: "true puts the course away: off every list, goal, menu and search. Its pages stay at their addresses, so no link breaks, and false brings it back." },
      parts: { type: "array", description: "The whole plan, replacing the current one.", items: { type: "object", properties: { title: s("Part name"), blurb: s("One line"), ...partFields, lessons: { type: "array", items: {} } }, required: ["title", "blurb", "lessons"] } },
      draft,
    },
    required: ["slug"],
    run: async (env, a, x) => {
      const slug = str(x.slug, "slug");
      const c = await content.course(env, slug, await content.refFor(env, num(x.draft)));
      const next = { ...c };
      for (const k of ["title", "short", "tagline", "description", "field", "start"] as const) if (typeof x[k] === "string") next[k] = x[k] as string;
      if (typeof x.sketch === "string") next.sketch = x.sketch as typeof next.sketch;
      if (Array.isArray(x.outcomes)) next.outcomes = x.outcomes as string[];
      if (Array.isArray(x.needs)) {
        if (x.needs.length) next.needs = x.needs as string[];
        else delete next.needs;
      }
      if (x.archived === true) next.archived = true;
      if (x.archived === false) delete next.archived;
      if (Array.isArray(x.parts)) next.modules = content.keepExtras(c.modules, x.parts as never);
      return content.saveCourse(env, a, slug, next, num(x.draft));
    },
  },
  {
    name: "create_course",
    title: "Create a course",
    description: "Adds a new course to a field of the library: its name and wording, what you can do at the end, what you need first, its drawing, colour and cover, and a first plan of parts. It gets its page at once, marked as planned, and opens with its first written lesson. Saved as a draft.",
    role: "editor",
    input: {
      title: s("3 to 60 characters"),
      short: s("One or two words, for the cover and menus"),
      tagline: s("One line, 10 to 160 characters"),
      description: s("For search results, 40 to 160 characters"),
      ...courseFields,
      tone: s("Colour", { enum: TONES }),
      art: s("Cover drawing", { enum: Object.keys(COVER_ARTS) }),
      slug: s("Its address, /learn/<slug>; made from the short name if left out"),
      parts: { type: "array", description: `1 to ${PLAN_LIMITS.parts} parts`, items: partSchema },
      position: n("Place in the library, from 1; the end if left out"),
      draft,
    },
    required: ["title", "short", "tagline", "description", "field", "outcomes", "start", "sketch", "tone", "art"],
    run: (env, a, x) => content.createCourse(env, a, { ...(x as unknown as content.CourseInput), position: num(x.position), draft: num(x.draft) }),
  },
  {
    name: "set_course_cover",
    title: "Change a course's cover or colour",
    description: "Sets a course's cover drawing, its colour, or both. Saved as a draft.",
    role: "editor",
    input: { slug: s("Course slug"), art: s("Cover drawing", { enum: Object.keys(COVER_ARTS) }), tone: s("Colour", { enum: TONES }), draft },
    required: ["slug"],
    run: (env, a, x) => content.setCover(env, a, str(x.slug, "slug"), { art: x.art as string | undefined, tone: x.tone as string | undefined, draft: num(x.draft) }),
  },
  {
    name: "move_course",
    title: "Reorder the library",
    description: "Moves a course to a new place in the library. Saved as a draft.",
    role: "editor",
    input: { slug: s("Course slug"), position: n("New place, from 1"), draft },
    required: ["slug", "position"],
    run: (env, a, x) => content.moveCourse(env, a, str(x.slug, "slug"), need(x.position, "position"), num(x.draft)),
  },
  {
    name: "update_library",
    title: "Edit fields and goals",
    description:
      "Changes the library's fields (the subjects courses are grouped under) or its goals (the reasons to be here on the courses page, each with its courses in the order to take them). Give the whole list for whichever changes; read library_overview first. A field with courses in it can't be removed. Saved as a draft.",
    role: "editor",
    input: {
      fields: { type: "array", description: "Every field, in order", items: { type: "object", properties: { slug: s("Lower-case, like data"), title: s("2 to 32 characters"), blurb: s("One line, 8 to 140 characters") }, required: ["slug", "title", "blurb"] } },
      goals: { type: "array", description: "Every goal, in order", items: { type: "object", properties: { slug: s("Lower-case, like move-into-software"), title: s("3 to 48 characters"), text: s("Who it's for and what it gets them, 10 to 200 characters. Never promise a job."), courses: { type: "array", description: "Course slugs, in the order to take them", items: { type: "string" } } }, required: ["slug", "title", "text", "courses"] } },
      draft,
    },
    run: (env, a, x) => content.updateLibrary(env, a, { fields: x.fields as never, goals: x.goals as never, draft: num(x.draft) }),
  },
  {
    name: "publish_draft",
    title: "Publish a draft",
    description: "Publishes a draft to the live site once its checks have passed. Live in about five minutes. Ask the person first.",
    role: "editor",
    destructive: true,
    input: { number: n("The draft's number"), confirm },
    required: ["number", "confirm"],
    run: (env, a, x) => {
      if (x.confirm !== true) throw new ContentError("Ask the person to confirm, then call again with confirm: true.");
      return content.publish(env, a, need(x.number, "number"));
    },
  },
  {
    name: "discard_draft",
    title: "Discard a draft",
    description: "Closes a draft without publishing it and deletes its branch.",
    role: "editor",
    input: { number: n("The draft's number"), confirm },
    required: ["number", "confirm"],
    run: (env, a, x) => {
      if (x.confirm !== true) throw new ContentError("Ask the person to confirm, then call again with confirm: true.");
      return content.discard(env, a, need(x.number, "number"));
    },
  },

  // --- owners
  {
    name: "delete_course",
    title: "Remove a course",
    description: "Takes a course out of the library (its written lessons stay and can be moved). Saved as a draft. Ask the person first.",
    role: "owner",
    destructive: true,
    input: { slug: s("Course slug"), confirm, draft },
    required: ["slug", "confirm"],
    run: (env, a, x) => {
      if (x.confirm !== true) throw new ContentError("Ask the person to confirm, then call again with confirm: true.");
      return content.deleteCourse(env, a, str(x.slug, "slug"), num(x.draft));
    },
  },
  {
    name: "update_site_settings",
    title: "Edit the site's own text",
    description:
      "Changes content/site.json: `site` (name, tagline, description, socials), `startLesson`, `nav` and `footer`. Give only the keys that change; objects are merged. Read library_overview first for the current values. Saved as a draft.",
    role: "owner",
    input: { patch: { type: "object", description: "Keys: site, startLesson, nav, footer" }, draft },
    required: ["patch"],
    run: (env, a, x) => content.updateSite(env, a, (x.patch ?? {}) as Record<string, unknown>, num(x.draft)),
  },
  {
    name: "list_people",
    title: "Who's in the studio",
    description: "Everyone with an account, their role, and open invites.",
    role: "owner",
    read: true,
    input: {},
    run: async (env) => ({ people: (await store(env).users()).map(({ id, email, name, role }) => ({ id, email, name, role })), invites: await store(env).invites() }),
  },
  {
    name: "invite_person",
    title: "Invite someone",
    description: "Emails an invite to join the studio as a writer, editor or owner. They set their own password and two-factor. Ask the person first.",
    role: "owner",
    input: { email: s("Their email"), role: s("Role", { enum: ROLES }), confirm },
    required: ["email", "role", "confirm"],
    run: async (env, a, x, origin) => {
      if (x.confirm !== true) throw new ContentError("Ask the person to confirm, then call again with confirm: true.");
      const email = str(x.email, "email").toLowerCase();
      const role = String(x.role) as Role;
      const r = await store(env).invite({ email, role, by: a.email });
      if ("error" in r) throw new ContentError(r.error, r.status);
      const sent = await send(env, inviteMail(email, `${env.SITE_ORIGIN}/admin/invite#${r.token}`, a.name, role));
      return sent.sent ? { invited: email, role } : { invited: email, role, note: "Email isn't set up, so no message went out. Ask them to be invited again from the studio's Team page." };
    },
  },
  {
    name: "set_role",
    title: "Change someone's role",
    description: "Makes someone a writer, editor or owner. Ask the person first.",
    role: "owner",
    input: { email: s("Their email"), role: s("Role", { enum: ROLES }), confirm },
    required: ["email", "role", "confirm"],
    run: async (env, a, x) => {
      if (x.confirm !== true) throw new ContentError("Ask the person to confirm, then call again with confirm: true.");
      const u = (await store(env).users()).find((p) => p.email === str(x.email, "email").toLowerCase());
      if (!u) throw new ContentError("No one with that email.", 404);
      const r = await store(env).setRole({ id: u.id, role: String(x.role) as Role, by: a.email });
      if ("error" in r) throw new ContentError(r.error, r.status);
      return { email: u.email, role: x.role };
    },
  },
];

// ------------------------------------------------------------------------------------------------ JSON-RPC
type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };
const reply = (id: Rpc["id"], result: unknown) => ({ jsonrpc: "2.0", id, result });
const error = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

const describe = (t: Tool) => ({
  name: t.name,
  title: t.title,
  description: t.description,
  inputSchema: { type: "object", properties: t.input, ...(t.required ? { required: t.required } : {}), additionalProperties: false },
  annotations: { title: t.title, readOnlyHint: !!t.read, destructiveHint: !!t.destructive, idempotentHint: !!t.read, openWorldHint: false },
});

const textResult = (data: unknown, isError = false) => ({
  content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

/** Some apps send a list or an object as a piece of text, above all one that connected before a tool learned a new input. Read it for
 *  what it is, and say so plainly when it can't be read. */
function read(tool: Tool, given: Args): Args {
  const out: Args = { ...given };
  for (const [k, v] of Object.entries(given)) {
    const type = (tool.input[k] as { type?: string } | undefined)?.type;
    if (type === "integer" && typeof v === "string" && /^\d+$/.test(v.trim())) out[k] = Number(v);
    if (type !== "object" && type !== "array") continue;
    if (typeof v === "string") {
      try {
        out[k] = JSON.parse(v);
      } catch (e) {
        throw new ContentError(`${k} came as text that isn't good JSON: ${(e as Error).message}`);
      }
    }
    const got = out[k];
    if (got !== undefined && got !== null && (typeof got !== "object" || Array.isArray(got) !== (type === "array"))) throw new ContentError(`${k} has to be ${type === "array" ? "a list" : "an object, {…}"}`);
  }
  return out;
}

async function call(env: Env, user: User, params: Record<string, unknown>, origin: string) {
  const tool = TOOLS.find((t) => t.name === params.name);
  if (!tool || RANK[user.role] < RANK[tool.role]) return textResult(`There's no tool called ${String(params.name)} for a ${user.role}.`, true);
  const actor: Actor = { email: user.email, name: user.name, role: user.role, via: "claude" };
  try {
    const r = await tool.run(env, actor, read(tool, (params.arguments ?? {}) as Args), origin);
    if (!tool.read) {
      const o = (r ?? {}) as { title?: string; draft?: number };
      await store(env).log({ actor: user.email, via: "claude", action: tool.title.toLowerCase(), target: o.title, detail: o.draft ? `draft #${o.draft}` : undefined });
    }
    if (r instanceof Picture) return { content: [{ type: "image", data: r.png, mimeType: "image/png" }, { type: "text", text: JSON.stringify(r.said, null, 2) }] };
    return textResult(r);
  } catch (e) {
    if (e instanceof ContentError) return textResult({ error: e.message, problems: e.problems }, true);
    if (e instanceof GitHubError) return textResult({ error: e.message }, true);
    console.error("mcp tool", tool.name, e);
    return textResult({ error: "Something went wrong on the studio's side." }, true);
  }
}

const INSTRUCTIONS =
  "This is the studio for catchtheerror.com, a free library of plain-language lessons about technology. " +
  "Every change you make is saved as a draft (a pull request); nothing is live until it is published. " +
  "Start with library_overview, and read writing_guide before writing a lesson. A lesson brings its own drawings and glossary words, so nothing about it needs code; look at every drawing with preview_drawing. Group related edits into one draft by passing its number. " +
  "Never invent facts, numbers or sources. Ask the person before publishing, deleting or changing who has access.";

/** The MCP endpoint. `props.userId` comes from the OAuth grant; the person is looked up afresh on every request. */
export async function handleMcp(req: Request, env: Env, props: { userId?: string }) {
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  if (req.method === "GET") return new Response("This MCP server doesn't stream; POST JSON-RPC to it.", { status: 405, headers: { allow: "POST" } });
  if (req.method === "DELETE") return new Response(null, { status: 204 });
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });

  const user = props.userId ? await store(env).byId(props.userId) : null;
  if (!user) return new Response(JSON.stringify(error(null, -32001, "This connection's account no longer exists. Connect again.")), { status: 401, headers });

  let msg: Rpc;
  try {
    msg = (await req.json()) as Rpc;
  } catch {
    return new Response(JSON.stringify(error(null, -32700, "Parse error")), { status: 400, headers });
  }
  if (Array.isArray(msg) || !msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return new Response(JSON.stringify(error(null, -32600, "Invalid request")), { status: 400, headers });
  // notifications (no id) need no answer
  if (msg.id === undefined) return new Response(null, { status: 202 });

  const p = msg.params ?? {};
  let out: unknown;
  switch (msg.method) {
    case "initialize": {
      const asked = String(p.protocolVersion ?? "");
      out = reply(msg.id, {
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "catchtheerror-studio", title: "Catch the Error Studio", version: "2.0.0" },
        instructions: `${INSTRUCTIONS} You are acting as ${user.name}, whose role is ${user.role}.`,
      });
      break;
    }
    case "ping":
      out = reply(msg.id, {});
      break;
    case "tools/list":
      out = reply(msg.id, { tools: TOOLS.filter((t) => RANK[user.role] >= RANK[t.role]).map(describe) });
      break;
    case "tools/call":
      out = reply(msg.id, await call(env, user, p, new URL(req.url).origin));
      break;
    case "resources/list":
      out = reply(msg.id, { resources: [] });
      break;
    case "prompts/list":
      out = reply(msg.id, { prompts: [] });
      break;
    default:
      out = error(msg.id, -32601, `Unknown method: ${msg.method}`);
  }
  return new Response(JSON.stringify(out), { status: 200, headers });
}

export const TOOL_NAMES = TOOLS.map((t) => ({ name: t.name, role: t.role, read: !!t.read }));
