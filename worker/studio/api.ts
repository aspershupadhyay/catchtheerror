import * as content from "./content";
import { ContentError, type Actor } from "./content";
import { sha256, same } from "./crypto";
import { store, type Env } from "./env";
import { GitHubError } from "./github";
import { inviteMail, resetMail, send } from "./mail";
import { RANK, ROLES, type Role, type User } from "./roles";

// The studio's HTTP API, under /admin/api/. The admin pages (static, from Next) call it with fetch.
//
// Security, in one place:
// - Sessions live in a __Host- cookie: HttpOnly, Secure, SameSite=Strict, path /. Only a hash of the token is stored.
// - Every write is a POST with a JSON body from this site's own origin (checked), so another site can't make one.
// - Sign-in, reset and setup are rate limited per address and per email; accounts lock after repeated failures.
// - Two-factor is required for everyone. Recovery codes are shown once and stored hashed.
// - Responses are never cached and carry their own security headers.

const COOKIE = "__Host-studio";
const MAX_BODY = 512 * 1024;

type Ctx = { req: Request; env: Env; url: URL; ip: string; body: Record<string, unknown> };
type Me = { user: User; token: string; session: string };

class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
    public extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};

export function json(data: unknown, status = 200, extra?: HeadersInit) {
  const h = new Headers(HEADERS);
  if (extra) new Headers(extra).forEach((v, k) => h.append(k, v));
  return new Response(JSON.stringify(data), { status, headers: h });
}

const cookieOf = (req: Request, name: string) =>
  (req.headers.get("cookie") ?? "")
    .split(/;\s*/)
    .map((c) => c.split("="))
    .find(([k]) => k === name)?.[1] ?? "";

const sessionCookie = (token: string, maxAge = 7 * 24 * 3600) => `${COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`;

const email = (v: unknown) => {
  const e = String(v ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) throw new HttpError("Enter a valid email address.");
  return e;
};
const text = (v: unknown, name: string, max = 200) => {
  const t = String(v ?? "");
  if (!t) throw new HttpError(`${name} is missing.`);
  if (t.length > max) throw new HttpError(`${name} is too long.`);
  return t;
};
const int = (v: unknown, name: string) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(`${name} must be a whole number.`);
  return n;
};
const optInt = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : int(v, "draft"));

/** Turns a store result ({error, status} or data) into data, or throws. */
function ok<T>(r: T): Exclude<T, { error: string }> {
  if (r && typeof r === "object" && "error" in r) {
    const f = r as { error: string; status?: number };
    throw new HttpError(f.error, f.status ?? 400);
  }
  return r as Exclude<T, { error: string }>;
}

async function limit(env: Env, key: string, n: number, minutes: number) {
  if (!(await store(env).hit(key, n, minutes * 60_000))) throw new HttpError("Too many tries. Wait a few minutes and try again.", 429);
}

export async function signedIn(req: Request, env: Env): Promise<Me | null> {
  const token = cookieOf(req, COOKIE);
  if (!token || token.length > 100) return null;
  const r = await store(env).whoIs(token);
  return r ? { user: r.user, token, session: r.session } : null;
}

const actorOf = (u: User): Actor => ({ email: u.email, name: u.name, role: u.role, via: "studio" });
function need(me: Me | null, role: Role = "writer"): Me {
  if (!me) throw new HttpError("Sign in to continue.", 401);
  if (RANK[me.user.role] < RANK[role]) throw new HttpError(`Only ${role === "owner" ? "an owner" : "an editor or owner"} can do that.`, 403);
  return me;
}

const link = (env: Env, path: string, token: string) => `${env.SITE_ORIGIN}${path}#${token}`; // a fragment never reaches logs or referrers

// ------------------------------------------------------------------------------------------------ routes
type Handler = (c: Ctx, me: Me | null) => Promise<Response | unknown>;
const GET: Record<string, Handler> = {};
const POST: Record<string, Handler> = {};

/** What the sign-in pages need to know before anyone is signed in. */
GET["state"] = async ({ env }, me) => ({
  setup: (await store(env).count()) === 0 && !!env.SETUP_CODE_HASH,
  mail: env.DEV_MAIL === "1" || !!env.RESEND_API_KEY,
  github: !!env.GITHUB_TOKEN,
  user: me?.user ?? null,
});

// --- signing in -------------------------------------------------------------------------------------------------
POST["auth/setup"] = async ({ env, body, ip }) => {
  await limit(env, `setup:${ip}`, 10, 60);
  if (!env.SETUP_CODE_HASH) throw new HttpError("Setup isn't open.", 403);
  if (!same(await sha256(String(body.code ?? "").trim()), env.SETUP_CODE_HASH.toLowerCase())) throw new HttpError("That setup code isn't right.", 403);
  const r = ok(await store(env).setupOwner({ email: email(body.email), name: text(body.name, "Name", 80), password: text(body.password, "Password", 200) }));
  return { step: "enroll", ticket: r.ticket };
};

POST["auth/login"] = async ({ env, body, ip }) => {
  const e = email(body.email);
  await limit(env, `login:${ip}`, 20, 15);
  await limit(env, `login:${e}`, 10, 15);
  return ok(await store(env).login({ email: e, password: text(body.password, "Password", 200) }));
};

POST["auth/enroll/start"] = async ({ env, body }) => ok(await store(env).enrollStart(text(body.ticket, "ticket", 100)));

POST["auth/enroll/finish"] = async ({ env, body, ip, req }) => {
  await limit(env, `totp:${ip}`, 30, 15);
  const r = ok(await store(env).enrollFinish({ ticket: text(body.ticket, "ticket", 100), code: text(body.code, "Code", 12), ip, agent: req.headers.get("user-agent") ?? "" }));
  return json({ user: r.user, recovery: r.recovery }, 200, { "set-cookie": sessionCookie(r.session) });
};

POST["auth/verify"] = async ({ env, body, ip, req }) => {
  await limit(env, `totp:${ip}`, 30, 15);
  const r = ok(
    await store(env).verify({
      ticket: text(body.ticket, "ticket", 100),
      code: body.recovery ? undefined : text(body.code, "Code", 12),
      recovery: body.recovery ? text(body.recovery, "Recovery code", 40) : undefined,
      ip,
      agent: req.headers.get("user-agent") ?? "",
    }),
  );
  return json({ user: r.user, recoveryLeft: r.recoveryLeft }, 200, { "set-cookie": sessionCookie(r.session) });
};

POST["auth/logout"] = async ({ env }, me) => {
  if (me) {
    await store(env).endSession(me.token);
    await store(env).log({ actor: me.user.email, action: "signed out" });
  }
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
};

POST["auth/forgot"] = async ({ env, body, ip }) => {
  const e = email(body.email);
  await limit(env, `forgot:${ip}`, 5, 60);
  await limit(env, `forgot:${e}`, 3, 60);
  const r = await store(env).forgot(e);
  // the same answer whether or not the account exists, so the form can't be used to find accounts
  let dev: string | undefined;
  if (r.token) {
    const sent = await send(env, resetMail(e, link(env, "/admin/reset", r.token)));
    if (sent.dev) dev = link(env, "/admin/reset", r.token);
  }
  return { ok: true, ...(dev ? { dev } : {}) };
};

POST["auth/reset"] = async ({ env, body, ip }) => {
  await limit(env, `reset:${ip}`, 10, 60);
  return ok(await store(env).reset({ token: text(body.token, "link", 100), password: text(body.password, "Password", 200) }));
};

POST["auth/invite/peek"] = async ({ env, body }) => ok(await store(env).peekInvite(text(body.token, "invite", 100)));

POST["auth/invite/accept"] = async ({ env, body, ip }) => {
  await limit(env, `invite:${ip}`, 10, 60);
  const r = ok(await store(env).acceptInvite({ token: text(body.token, "invite", 100), name: text(body.name, "Name", 80), password: text(body.password, "Password", 200) }));
  return { step: "enroll", ticket: r.ticket };
};

// --- your account -----------------------------------------------------------------------------------------------
GET["me"] = async ({ env }, me) => {
  const m = need(me);
  const [sessions, recoveryLeft] = await Promise.all([store(env).sessions(m.user.id), store(env).recoveryLeft(m.user.id)]);
  let connections: unknown[] = [];
  try {
    const g = await env.OAUTH_PROVIDER.listUserGrants(m.user.id);
    connections = await Promise.all(
      g.items.map(async (x) => ({ id: x.id, client: (await env.OAUTH_PROVIDER.lookupClient(x.clientId).catch(() => null))?.clientName ?? "An MCP client", created: x.createdAt, scope: x.scope })),
    );
  } catch {}
  return { user: m.user, session: m.session, sessions, recoveryLeft, connections };
};

POST["me/password"] = async ({ env, body }, me) => {
  const m = need(me);
  return ok(await store(env).changePassword({ userId: m.user.id, current: text(body.current, "Current password"), next: text(body.next, "New password"), keep: m.token }));
};

POST["me/recovery"] = async ({ env, body }, me) => ok(await store(env).regenerateRecovery({ userId: need(me).user.id, code: text(body.code, "Code", 12) }));

POST["me/sessions/end"] = async ({ env, body }, me) => {
  const m = need(me);
  if (body.all) await store(env).endAllSessions(m.user.id, m.token);
  else await store(env).endSessionById({ userId: m.user.id, id: text(body.id, "session", 20) });
  return { ok: true };
};

POST["me/connections/revoke"] = async ({ env, body }, me) => {
  const m = need(me);
  await env.OAUTH_PROVIDER.revokeGrant(text(body.id, "connection", 200), m.user.id);
  await store(env).log({ actor: m.user.email, action: "disconnected an MCP client" });
  return { ok: true };
};

// --- people (owners) --------------------------------------------------------------------------------------------
GET["team"] = async ({ env }, me) => {
  need(me, "owner");
  const [users, invites] = await Promise.all([store(env).users(), store(env).invites()]);
  return { users, invites };
};

POST["team/invite"] = async ({ env, body }, me) => {
  const m = need(me, "owner");
  const role = String(body.role) as Role;
  if (!ROLES.includes(role)) throw new HttpError("Unknown role.");
  const e = email(body.email);
  const r = ok(await store(env).invite({ email: e, role, by: m.user.email }));
  const l = link(env, "/admin/invite", r.token);
  const sent = await send(env, inviteMail(e, l, m.user.name, role));
  // if email isn't set up, the owner gets the link to pass on themselves
  return { ok: true, sent: sent.sent, ...(sent.sent ? {} : { link: l, why: sent.error ?? "development mode" }) };
};

POST["team/role"] = async ({ env, body }, me) => {
  const m = need(me, "owner");
  return ok(await store(env).setRole({ id: text(body.id, "person", 60), role: String(body.role) as Role, by: m.user.email }));
};

POST["team/remove"] = async ({ env, body }, me) => {
  const m = need(me, "owner");
  const id = text(body.id, "person", 60);
  if (id === m.user.id) throw new HttpError("You can't remove yourself.");
  const r = ok(await store(env).remove({ id, by: m.user.email }));
  // their Claude connections go with them
  try {
    for (const g of (await env.OAUTH_PROVIDER.listUserGrants(id)).items) await env.OAUTH_PROVIDER.revokeGrant(g.id, id);
  } catch {}
  return r;
};

GET["activity"] = async ({ env, url }, me) => {
  need(me);
  const before = url.searchParams.get("before");
  return { items: await store(env).activity(100, before ? Number(before) : undefined) };
};

// --- content ----------------------------------------------------------------------------------------------------
GET["content"] = async ({ env }, me) => (need(me), content.overview(env));
GET["course"] = async ({ env, url }, me) => {
  need(me);
  const ref = await content.refFor(env, optInt(url.searchParams.get("draft")));
  return content.course(env, text(url.searchParams.get("slug"), "slug", 60), ref);
};
GET["lesson"] = async ({ env, url }, me) => {
  need(me);
  const ref = await content.refFor(env, optInt(url.searchParams.get("draft")));
  return content.lesson(env, text(url.searchParams.get("slug"), "slug", 80), ref);
};
GET["drafts"] = async ({ env }, me) => (need(me), { drafts: await content.listDrafts(env) });

/** Content writes: each runs the shared operation as the signed-in person, then logs it. */
const write =
  (action: string, run: (env: Env, a: Actor, b: Record<string, unknown>) => Promise<{ title?: string; draft?: number; url?: string } & Record<string, unknown>>): Handler =>
  async ({ env, body }, me) => {
    const m = need(me);
    const r = await run(env, actorOf(m.user), body);
    await store(env).log({ actor: m.user.email, action, target: String(r.title ?? ""), detail: r.draft ? `draft #${r.draft}` : undefined });
    return r;
  };

POST["course/create"] = write("created a course", (env, a, b) => content.createCourse(env, a, b as unknown as content.CourseInput));
POST["course/save"] = write("edited a course", (env, a, b) => content.saveCourse(env, a, text(b.slug, "slug", 60), b.course as never, optInt(b.draft)));
POST["course/cover"] = write("changed a cover", (env, a, b) => content.setCover(env, a, text(b.slug, "slug", 60), { art: b.art as string | undefined, tone: b.tone as string | undefined, draft: optInt(b.draft) }));
POST["course/move"] = write("reordered the library", (env, a, b) => content.moveCourse(env, a, text(b.slug, "slug", 60), int(b.position, "position"), optInt(b.draft)));
POST["course/delete"] = write("removed a course", (env, a, b) => content.deleteCourse(env, a, text(b.slug, "slug", 60), optInt(b.draft)));
POST["library"] = write("edited fields and goals", (env, a, b) => content.updateLibrary(env, a, { fields: b.fields as never, goals: b.goals as never, draft: optInt(b.draft) }));
/** the drawings and glossary words that come with a lesson. What's in them is checked with the lesson (checkWhole) */
const extras = (b: Record<string, unknown>): content.LessonExtras => {
  if (JSON.stringify([b.drawings ?? null, b.terms ?? null]).length > 400_000) throw new HttpError("That's too many drawings for one lesson.");
  return {
    ...(b.drawings && typeof b.drawings === "object" && !Array.isArray(b.drawings) ? { drawings: b.drawings as never } : {}),
    ...(Array.isArray(b.terms) ? { terms: b.terms as never } : {}),
  };
};
POST["lesson/plan"] = write("planned a lesson", (env, a, b) =>
  content.planLesson(env, a, { course: text(b.course, "course", 60), part: int(b.part, "part"), title: text(b.title, "title", 90), question: text(b.question, "question", 200), position: optInt(b.position), draft: optInt(b.draft) }),
);
POST["lesson/write"] = write("wrote a lesson", (env, a, b) =>
  content.writeLesson(env, a, { course: text(b.course, "course", 60), part: int(b.part, "part"), meta: b.meta as never, body: text(b.body, "Lesson text", 200_000), replace: optInt(b.replace), position: optInt(b.position), draft: optInt(b.draft), ...extras(b) }),
);
POST["lesson/update"] = write("edited a lesson", (env, a, b) => content.updateLesson(env, a, text(b.slug, "slug", 80), { meta: b.meta as never, body: b.body === undefined ? undefined : text(b.body, "Lesson text", 200_000), draft: optInt(b.draft), ...extras(b) }));
POST["site"] = write("edited site settings", (env, a, b) => content.updateSite(env, a, (b.patch ?? {}) as Record<string, unknown>, optInt(b.draft)));
POST["drafts/publish"] = write("published", (env, a, b) => content.publish(env, a, int(b.n, "draft")));
POST["drafts/discard"] = write("discarded a draft", (env, a, b) => content.discard(env, a, int(b.n, "draft")));

// --- connecting Claude (the consent step of OAuth) ----------------------------------------------------------------
const consentKey = (h: string) => `studio-consent:${h}`;
type Pending = { userId: string; client: string; domain?: string; redirectHost: string; loopback: boolean; scope: string[] };

/** Called by the authorize endpoint once a signed-in person arrives: remembers what they're being asked. */
export async function startConsent(env: Env, req: Request, me: Me) {
  const ar = await env.OAUTH_PROVIDER.parseAuthRequest(req);
  const d = await env.OAUTH_PROVIDER.describeConsent(ar);
  const { handle, headers } = await env.OAUTH_PROVIDER.beginConsent(ar);
  const p: Pending = { userId: me.user.id, client: d.clientName, domain: d.clientDomain, redirectHost: d.redirectHost, loopback: d.redirectIsLoopback, scope: d.scope };
  await env.OAUTH_KV.put(consentKey(handle), JSON.stringify(p), { expirationTtl: 600 });
  headers.set("location", `/admin/connect#${handle}`);
  return new Response(null, { status: 302, headers });
}

POST["oauth/describe"] = async ({ env, body }, me) => {
  const m = need(me);
  const p = await env.OAUTH_KV.get<Pending>(consentKey(text(body.handle, "request", 200)), "json");
  if (!p || p.userId !== m.user.id) throw new HttpError("This request has expired. Start connecting again from Claude.", 410);
  return { client: p.client, domain: p.domain, redirectHost: p.redirectHost, loopback: p.loopback, role: m.user.role, name: m.user.name };
};

POST["oauth/decide"] = async ({ env, body, req }, me) => {
  const m = need(me);
  const handle = text(body.handle, "request", 200);
  const p = await env.OAUTH_KV.get<Pending>(consentKey(handle), "json");
  if (!p || p.userId !== m.user.id) throw new HttpError("This request has expired. Start connecting again from Claude.", 410);
  if (!body.allow) {
    const d = await env.OAUTH_PROVIDER.denyConsent(req, handle);
    await env.OAUTH_KV.delete(consentKey(handle));
    return json({ redirect: d.redirectTo }, 200, cookiesOf(d.headers));
  }
  // giving an AI client your access is sensitive: ask for a fresh code first
  ok(await store(env).stepUp({ userId: m.user.id, code: text(body.code, "Code", 12) }));
  const a = await env.OAUTH_PROVIDER.approveConsent(req, handle);
  const { redirectTo } = await env.OAUTH_PROVIDER.completeAuthorization({
    request: a.request,
    userId: m.user.id,
    metadata: { client: p.client, at: Date.now() },
    scope: a.request.scope,
    props: { userId: m.user.id },
  });
  await env.OAUTH_KV.delete(consentKey(handle));
  await store(env).log({ actor: m.user.email, action: "connected an MCP client", target: p.client });
  return json({ redirect: redirectTo }, 200, cookiesOf(a.headers));
};

const cookiesOf = (h: Headers) => {
  const out = new Headers();
  for (const c of h.getSetCookie()) out.append("set-cookie", c);
  return out;
};

// ------------------------------------------------------------------------------------------------ dispatch
export async function handleApi(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/admin\/api\//, "").replace(/\/$/, "");
  const table = req.method === "GET" ? GET : req.method === "POST" ? POST : null;
  const handler = table?.[path];
  if (!handler) return json({ error: "Not found." }, 404);
  try {
    let body: Record<string, unknown> = {};
    if (req.method === "POST") {
      // same-origin JSON only: a form on another site can't send either
      const origin = req.headers.get("origin");
      if (origin !== url.origin) throw new HttpError("Requests must come from the studio itself.", 403);
      if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) throw new HttpError("Send JSON.", 415);
      const raw = await req.text();
      if (raw.length > MAX_BODY) throw new HttpError("That's too much to send at once.", 413);
      body = raw ? JSON.parse(raw) : {};
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError("Send a JSON object.");
    }
    const ip = req.headers.get("cf-connecting-ip") ?? "local";
    const me = await signedIn(req, env);
    const r = await handler({ req, env, url, ip, body }, me);
    return r instanceof Response ? r : json(r ?? { ok: true });
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message, ...e.extra }, e.status);
    if (e instanceof ContentError) return json({ error: e.message, problems: e.problems }, e.status);
    if (e instanceof GitHubError) return json({ error: e.message }, e.status);
    if (e instanceof SyntaxError) return json({ error: "That wasn't valid JSON." }, 400);
    console.error("studio api", e);
    return json({ error: "Something went wrong on our side. Try again." }, 500);
  }
}
