import { COVER_ARTS, LEVELS, PLAN_LIMITS, TITLE_MAX, TONES, checkLessonMeta } from "../../lib/content-schema";
import { BLOCKS, LABS, houseRules } from "../../lib/lesson-rules";
import * as content from "./content";
import { ContentError, type Actor } from "./content";
import { store, type Env } from "./env";
import { GitHubError } from "./github";
import { inviteMail, send } from "./mail";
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
// a part is a layer of the dig on the course page: one thing wrong with the AI, with a skeleton buried in it
const layerFields = {
  says: s("What the AI says at this depth, 3 to 90 characters, with {braces} round the part that's wrong: They ate {doors}. Nailed it."),
  dino: s("The dinosaur buried in this layer, drawn from the spelling: one lower-case name of 4 to 20 letters, like triceratops"),
  side: { type: "boolean", description: "true for a side tunnel: worth digging, but the course goes on without it" },
};
const partSchema = {
  type: "object",
  properties: {
    title: s("The part's name, 3 to 60 characters: the thing that's wrong with the AI, like It loses the thread."),
    blurb: s("One line on how you fix it, under 140 characters."),
    ...layerFields,
    lessons: {
      type: "array",
      description: `Planned lessons, in order (1 to ${PLAN_LIMITS.lessons}).`,
      items: { type: "object", properties: { title: s(`A short working title, the topic in plain words, 3 to ${TITLE_MAX} characters ("Tokens", "How DNS works")`), question: s("The one question the lesson will answer") }, required: ["title", "question"] },
    },
  },
  required: ["title", "blurb"],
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
    slug: s("Its address under the course, lower-case-with-hyphens. Made from the short title if left out."),
    title: s(`The topic in plain words, 3 to ${TITLE_MAX} characters ("Tokens", "How HTTP works"); the question carries the hook`),
    short: s("A short title for menus, 2 to 32 characters"),
    description: s("For search results and cards, 40 to 160 characters"),
    question: s("The one question the lesson answers"),
    myth: s("The common belief it corrects"),
    minutes: { type: "integer", minimum: 1, maximum: 60, description: "Reading time; about 200 words a minute" },
    level: s("Level", { enum: LEVELS }),
    cover: coverSchema,
  },
  ...(all ? { required: ["title", "short", "description", "question", "myth", "minutes", "level"] } : {}),
});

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
    description: "Every course in order, with its parts and lessons (written lessons by slug, planned ones by title and question), the site settings, and the drafts waiting to be published. Start here.",
    role: "writer",
    read: true,
    input: {},
    run: async (env) => content.overview(env),
  },
  {
    name: "get_course",
    title: "Read a course",
    description: "One course's full file: title, short name, tagline, description, colour, cover and its plan of parts and lessons.",
    role: "writer",
    read: true,
    input: { slug: s("The course's slug, e.g. web"), draft },
    required: ["slug"],
    run: async (env, _a, x) => content.course(env, str(x.slug, "slug"), await content.refFor(env, num(x.draft))),
  },
  {
    name: "get_lesson",
    title: "Read a lesson",
    description: "A lesson's settings and its full text (MDX), plus how it does against the house rules.",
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
    description: "The colours, cover drawings, levels and building blocks (with snippets) a lesson or course can use, and the house rules every lesson is checked against. Read before writing.",
    role: "writer",
    read: true,
    input: {},
    run: async () => ({
      tones: TONES,
      covers: COVER_ARTS,
      levels: LEVELS,
      blocks: BLOCKS,
      labs: { names: LABS, note: "Labs are interactive components that already exist; use them by name. New ones are built in code, not here." },
      rules: houseRules({}, "").map(({ id, label, hint }) => ({ id, label, hint })),
      voice: "Plain words, short sentences, one idea per section. Every number has a source. Never invent statistics, quotes or sources.",
    }),
  },
  {
    name: "check_lesson",
    title: "Check a lesson before saving",
    description: "Runs a lesson's settings and text against the site's rules and the house rules without saving anything.",
    role: "writer",
    read: true,
    input: { meta: metaSchema(false), body: s("The lesson text (MDX)") },
    required: ["meta", "body"],
    run: async (_e, _a, x) => {
      const meta = { slug: "draft", published: "2026-01-01", ...((x.meta ?? {}) as Record<string, unknown>) };
      return { problems: checkLessonMeta(meta), rules: houseRules(meta as { description?: string; minutes?: number; cover?: unknown }, String(x.body ?? "")) };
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
    input: { course: s("Course slug"), part: n("Part number, from 1"), title: s(`A short working title, the topic in plain words, 3 to ${TITLE_MAX} characters ("Tokens", "How DNS works")`), question: s("The question it will answer"), position: n("Place in the part, from 1; the end if left out"), draft },
    required: ["course", "part", "title", "question"],
    run: (env, a, x) => content.planLesson(env, a, { course: str(x.course, "course"), part: need(x.part, "part"), title: str(x.title, "title"), question: str(x.question, "question"), position: num(x.position), draft: num(x.draft) }),
  },
  {
    name: "write_lesson",
    title: "Write a lesson",
    description:
      "Writes a new lesson into a course. It takes the place of the planned lesson with the same title (or the one at `replace`), or goes at `position`. Call writing_guide first and check_lesson before this. Saved as a draft.",
    role: "writer",
    input: { course: s("Course slug"), part: n("Part number, from 1"), meta: metaSchema(true), body: s("The lesson text in MDX, without the meta block"), replace: n("Place of the planned lesson to replace, from 1"), position: n("Place in the part, from 1"), draft },
    required: ["course", "part", "meta", "body"],
    run: (env, a, x) => content.writeLesson(env, a, { course: str(x.course, "course"), part: need(x.part, "part"), meta: x.meta as never, body: str(x.body, "body"), replace: num(x.replace), position: num(x.position), draft: num(x.draft) }),
  },
  {
    name: "update_lesson",
    title: "Edit a lesson",
    description: "Changes a written lesson's settings (any of them), its text, or both. Saved as a draft.",
    role: "writer",
    input: { slug: s("Lesson slug"), meta: metaSchema(false), body: s("The whole new text, if it changes"), draft },
    required: ["slug"],
    run: (env, a, x) => content.updateLesson(env, a, str(x.slug, "slug"), { meta: x.meta as never, body: typeof x.body === "string" ? x.body : undefined, draft: num(x.draft) }),
  },
  {
    name: "update_course",
    title: "Edit a course",
    description:
      "Renames or rewords a course, or replans it. Give only what changes. `parts`, if given, replaces the whole plan: keep written lessons by their slug (as strings) and planned ones as {planned, question}. A part keeps what its AI says and its dinosaur unless you give new ones. Writers can't change colour or cover. Saved as a draft.",
    role: "writer",
    input: {
      slug: s("Course slug"),
      title: s("3 to 60 characters"),
      short: s("One or two words for the cover and menus"),
      tagline: s("One line, 10 to 160 characters"),
      description: s("For search results, 40 to 160 characters"),
      parts: { type: "array", description: "The whole plan, replacing the current one.", items: { type: "object", properties: { title: s("Part name"), blurb: s("One line"), ...layerFields, lessons: { type: "array", items: {} } }, required: ["title", "blurb", "lessons"] } },
      draft,
    },
    required: ["slug"],
    run: async (env, a, x) => {
      const slug = str(x.slug, "slug");
      const c = await content.course(env, slug, await content.refFor(env, num(x.draft)));
      const next = { ...c };
      for (const k of ["title", "short", "tagline", "description"] as const) if (typeof x[k] === "string") next[k] = x[k] as string;
      if (Array.isArray(x.parts)) next.modules = content.keepLayers(c.modules, x.parts as never);
      return content.saveCourse(env, a, slug, next, num(x.draft));
    },
  },
  {
    name: "create_course",
    title: "Create a course",
    description: "Adds a new course to the library: name, short name, tagline, description, colour, cover drawing and a first plan of parts. Saved as a draft.",
    role: "editor",
    input: {
      title: s("3 to 60 characters"),
      short: s("One or two words, for the cover and menus"),
      tagline: s("One line, 10 to 160 characters"),
      description: s("For search results, 40 to 160 characters"),
      tone: s("Colour", { enum: TONES }),
      art: s("Cover drawing", { enum: Object.keys(COVER_ARTS) }),
      slug: s("Its address, /learn/<slug>; made from the short name if left out"),
      parts: { type: "array", description: `1 to ${PLAN_LIMITS.parts} parts`, items: partSchema },
      position: n("Place in the library, from 1; the end if left out"),
      draft,
    },
    required: ["title", "short", "tagline", "description", "tone", "art"],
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

async function call(env: Env, user: User, params: Record<string, unknown>, origin: string) {
  const tool = TOOLS.find((t) => t.name === params.name);
  if (!tool || RANK[user.role] < RANK[tool.role]) return textResult(`There's no tool called ${String(params.name)} for a ${user.role}.`, true);
  const actor: Actor = { email: user.email, name: user.name, role: user.role, via: "claude" };
  try {
    const r = await tool.run(env, actor, (params.arguments ?? {}) as Args, origin);
    if (!tool.read) {
      const o = (r ?? {}) as { title?: string; draft?: number };
      await store(env).log({ actor: user.email, via: "claude", action: tool.title.toLowerCase(), target: o.title, detail: o.draft ? `draft #${o.draft}` : undefined });
    }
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
  "Start with library_overview, and read writing_guide before writing a lesson. Group related edits into one draft by passing its number. " +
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
        serverInfo: { name: "catchtheerror-studio", title: "Catch the Error Studio", version: "1.0.0" },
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
