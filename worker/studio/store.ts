import { DurableObject } from "cloudflare:workers";
import {
  checkPassword,
  hashPassword,
  newTotpSecret,
  normalizeRecovery,
  otpauthUri,
  passwordProblem,
  randomToken,
  recoveryCodes,
  sha256,
  verifyTotp,
} from "./crypto";

// The studio's memory: one Durable Object with its own SQLite database. Accounts, sessions, sign-in tickets, invites,
// password resets, rate limits and the activity log all live here, so every check is strongly consistent (a code can't
// be used twice by two requests racing each other). Only hashes of secrets are stored: tokens as SHA-256, passwords
// as PBKDF2. The TOTP secret has to be readable to check codes, so it stays inside this object and never leaves it.

import { ROLES, type Role, type User } from "./roles";
export { ROLES, type Role, type User };
type Fail = { error: string; status?: number };
const fail = (error: string, status = 400): Fail => ({ error, status });

const MIN = 60_000;
const HOUR = 60 * MIN;
const SESSION_IDLE = 12 * HOUR;
const SESSION_MAX = 7 * 24 * HOUR;
const TICKET_TTL = 10 * MIN;
const RESET_TTL = 30 * MIN;
const INVITE_TTL = 7 * 24 * HOUR;
const LOCK_AFTER = 8;
const LOCK_FOR = 15 * MIN;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL,
  pw_hash TEXT NOT NULL, pw_salt TEXT NOT NULL, pw_iter INTEGER NOT NULL,
  totp_secret TEXT, totp_step INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS recovery (user_id TEXT NOT NULL, code_hash TEXT NOT NULL, used INTEGER);
CREATE TABLE IF NOT EXISTS sessions (
  hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL, ip TEXT, agent TEXT
);
CREATE TABLE IF NOT EXISTS tickets (
  hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, secret TEXT, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tokens (
  hash TEXT PRIMARY KEY, kind TEXT NOT NULL, email TEXT NOT NULL, role TEXT, by TEXT, expires INTEGER NOT NULL, used INTEGER
);
CREATE TABLE IF NOT EXISTS rate (key TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT, via TEXT, action TEXT NOT NULL, target TEXT, detail TEXT
);
CREATE INDEX IF NOT EXISTS audit_at ON audit(at);
`;

type Row = Record<string, string | number | null>;

export class StudioStore extends DurableObject {
  private sql: SqlStorage;

  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env as never);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(SCHEMA);
    });
  }

  private all(q: string, ...a: unknown[]) {
    return this.sql.exec(q, ...a).toArray() as Row[];
  }
  private one(q: string, ...a: unknown[]) {
    return (this.sql.exec(q, ...a).toArray()[0] as Row | undefined) ?? null;
  }
  private user(r: Row | null): User | null {
    return r ? { id: String(r.id), email: String(r.email), name: String(r.name), role: r.role as Role, totp: !!r.totp_secret, created: Number(r.created) } : null;
  }

  // ---------------------------------------------------------------------------------------------- limits and log
  /** A fixed-window counter: true while `key` has been hit fewer than `limit` times in the last `windowMs`. */
  async hit(key: string, limit: number, windowMs: number) {
    const now = Date.now();
    const r = this.one("SELECT count, since FROM rate WHERE key = ?", key);
    if (!r || now - Number(r.since) > windowMs) {
      this.sql.exec("INSERT OR REPLACE INTO rate (key, count, since) VALUES (?, 1, ?)", key, now);
      return true;
    }
    this.sql.exec("UPDATE rate SET count = count + 1 WHERE key = ?", key);
    return Number(r.count) + 1 <= limit;
  }

  async log(e: { actor?: string; via?: string; action: string; target?: string; detail?: string }) {
    this.sql.exec("INSERT INTO audit (at, actor, via, action, target, detail) VALUES (?, ?, ?, ?, ?, ?)", Date.now(), e.actor ?? null, e.via ?? "studio", e.action, e.target ?? null, e.detail ?? null);
  }

  async activity(limit = 100, before?: number) {
    return this.all(
      "SELECT id, at, actor, via, action, target, detail FROM audit WHERE (? IS NULL OR id < ?) ORDER BY id DESC LIMIT ?",
      before ?? null,
      before ?? null,
      Math.min(limit, 200),
    );
  }

  // ---------------------------------------------------------------------------------------------- people
  async count() {
    return Number(this.one("SELECT COUNT(*) AS n FROM users")?.n ?? 0);
  }

  async users() {
    return this.all("SELECT * FROM users ORDER BY created").map((r) => this.user(r)!);
  }

  async byId(id: string) {
    return this.user(this.one("SELECT * FROM users WHERE id = ?", id));
  }

  /** Creates a person from a setup code (the first owner) or an invite. Returns a ticket to set up two-factor. */
  private async createUser(email: string, name: string, role: Role, password: string) {
    const problem = passwordProblem(password, email);
    if (problem) return fail(problem);
    if (this.one("SELECT id FROM users WHERE email = ?", email)) return fail("That email already has an account.", 409);
    const pw = await hashPassword(password);
    const id = crypto.randomUUID();
    this.sql.exec(
      "INSERT INTO users (id, email, name, role, pw_hash, pw_salt, pw_iter, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      id,
      email,
      name.trim().slice(0, 80) || email,
      role,
      pw.hash,
      pw.salt,
      pw.iterations,
      Date.now(),
    );
    return { id, ticket: await this.ticket(id, "enroll") };
  }

  /** The very first account, allowed once, with the setup code whose hash is in the Worker's config. */
  async setupOwner(a: { email: string; name: string; password: string }) {
    if ((await this.count()) > 0) return fail("Setup is closed: the studio already has an owner.", 403);
    const r = await this.createUser(a.email, a.name, "owner", a.password);
    if ("error" in r) return r;
    await this.log({ actor: a.email, action: "set up the studio", target: a.email });
    return r;
  }

  async invite(a: { email: string; role: Role; by: string }) {
    if (!ROLES.includes(a.role)) return fail("Unknown role.");
    if (this.one("SELECT id FROM users WHERE email = ?", a.email)) return fail("That email already has an account.", 409);
    const token = randomToken();
    this.sql.exec("INSERT INTO tokens (hash, kind, email, role, by, expires) VALUES (?, 'invite', ?, ?, ?, ?)", await sha256(token), a.email, a.role, a.by, Date.now() + INVITE_TTL);
    await this.log({ actor: a.by, action: "invited", target: a.email, detail: a.role });
    return { token };
  }

  async invites() {
    return this.all("SELECT email, role, by, expires FROM tokens WHERE kind = 'invite' AND used IS NULL AND expires > ? ORDER BY expires DESC", Date.now());
  }

  async peekInvite(token: string) {
    const t = this.one("SELECT email, role, expires, used FROM tokens WHERE hash = ? AND kind = 'invite'", await sha256(token));
    if (!t || t.used || Number(t.expires) < Date.now()) return fail("This invite has expired or was already used.", 410);
    return { email: String(t.email), role: String(t.role) };
  }

  async acceptInvite(a: { token: string; name: string; password: string }) {
    const hash = await sha256(a.token);
    const t = this.one("SELECT email, role, expires, used FROM tokens WHERE hash = ? AND kind = 'invite'", hash);
    if (!t || t.used || Number(t.expires) < Date.now()) return fail("This invite has expired or was already used.", 410);
    const r = await this.createUser(String(t.email), a.name, t.role as Role, a.password);
    if ("error" in r) return r;
    this.sql.exec("UPDATE tokens SET used = ? WHERE hash = ?", Date.now(), hash);
    await this.log({ actor: String(t.email), action: "joined", detail: String(t.role) });
    return r;
  }

  async setRole(a: { id: string; role: Role; by: string }) {
    if (!ROLES.includes(a.role)) return fail("Unknown role.");
    const u = await this.byId(a.id);
    if (!u) return fail("No such person.", 404);
    if (u.role === "owner" && a.role !== "owner" && Number(this.one("SELECT COUNT(*) AS n FROM users WHERE role = 'owner'")?.n) <= 1)
      return fail("The studio needs at least one owner.", 409);
    this.sql.exec("UPDATE users SET role = ? WHERE id = ?", a.role, a.id);
    await this.log({ actor: a.by, action: "changed role", target: u.email, detail: a.role });
    return { ok: true };
  }

  async remove(a: { id: string; by: string }) {
    const u = await this.byId(a.id);
    if (!u) return fail("No such person.", 404);
    if (u.role === "owner" && Number(this.one("SELECT COUNT(*) AS n FROM users WHERE role = 'owner'")?.n) <= 1) return fail("The studio needs at least one owner.", 409);
    for (const t of ["sessions", "tickets", "recovery"]) this.sql.exec(`DELETE FROM ${t} WHERE user_id = ?`, a.id);
    this.sql.exec("DELETE FROM users WHERE id = ?", a.id);
    await this.log({ actor: a.by, action: "removed", target: u.email });
    return { ok: true };
  }

  // ---------------------------------------------------------------------------------------------- signing in
  private async ticket(userId: string, kind: "mfa" | "enroll", secret: string | null = null) {
    const t = randomToken();
    this.sql.exec("DELETE FROM tickets WHERE user_id = ? OR expires < ?", userId, Date.now());
    this.sql.exec("INSERT INTO tickets (hash, user_id, kind, secret, expires) VALUES (?, ?, ?, ?, ?)", await sha256(t), userId, kind, secret, Date.now() + TICKET_TTL);
    return t;
  }

  private async useTicket(token: string, kind: "mfa" | "enroll") {
    const hash = await sha256(String(token ?? ""));
    const t = this.one("SELECT * FROM tickets WHERE hash = ? AND kind = ?", hash, kind);
    if (!t || Number(t.expires) < Date.now()) return null;
    if (Number(t.tries) >= 5) {
      this.sql.exec("DELETE FROM tickets WHERE hash = ?", hash);
      return null;
    }
    this.sql.exec("UPDATE tickets SET tries = tries + 1 WHERE hash = ?", hash);
    return { hash, userId: String(t.user_id), secret: t.secret ? String(t.secret) : null };
  }

  /** Step one: email and password. Always the same message for a wrong email or a wrong password. */
  async login(a: { email: string; password: string }) {
    const r = this.one("SELECT * FROM users WHERE email = ?", a.email);
    const wrong = fail("That email and password don't match.", 401);
    if (!r) {
      await hashPassword(a.password ?? ""); // spend the same time as a real check, so timing doesn't reveal accounts
      return wrong;
    }
    if (Number(r.locked_until) > Date.now()) return fail("Too many tries. This account is locked for a few minutes.", 429);
    const ok = await checkPassword(String(a.password ?? ""), { hash: String(r.pw_hash), salt: String(r.pw_salt), iterations: Number(r.pw_iter) });
    if (!ok) {
      const failed = Number(r.failed) + 1;
      this.sql.exec("UPDATE users SET failed = ?, locked_until = ? WHERE id = ?", failed >= LOCK_AFTER ? 0 : failed, failed >= LOCK_AFTER ? Date.now() + LOCK_FOR : 0, r.id);
      if (failed >= LOCK_AFTER) await this.log({ actor: String(r.email), action: "locked after failed sign-ins" });
      return wrong;
    }
    this.sql.exec("UPDATE users SET failed = 0 WHERE id = ?", r.id);
    // two-factor is required for everyone: set it up now if it isn't yet
    return r.totp_secret ? { step: "totp" as const, ticket: await this.ticket(String(r.id), "mfa") } : { step: "enroll" as const, ticket: await this.ticket(String(r.id), "enroll") };
  }

  async enrollStart(ticket: string) {
    const t = await this.useTicket(ticket, "enroll");
    if (!t) return fail("This step has expired. Sign in again.", 401);
    const u = await this.byId(t.userId);
    const secret = newTotpSecret();
    this.sql.exec("UPDATE tickets SET secret = ?, tries = 0 WHERE hash = ?", secret, t.hash);
    return { secret, uri: otpauthUri(secret, u!.email) };
  }

  async enrollFinish(a: { ticket: string; code: string; ip?: string; agent?: string }) {
    const t = await this.useTicket(a.ticket, "enroll");
    if (!t || !t.secret) return fail("This step has expired. Sign in again.", 401);
    const step = await verifyTotp(t.secret, a.code, 0);
    if (step === null) return fail("That code didn't match. Check the time on your phone and try the newest code.", 401);
    this.sql.exec("UPDATE users SET totp_secret = ?, totp_step = ? WHERE id = ?", t.secret, step, t.userId);
    this.sql.exec("DELETE FROM tickets WHERE hash = ?", t.hash);
    const codes = await this.newRecovery(t.userId);
    const u = await this.byId(t.userId);
    await this.log({ actor: u!.email, action: "turned on two-factor" });
    return { session: await this.newSession(t.userId, a.ip, a.agent), recovery: codes, user: u };
  }

  /** Step two: a code from the authenticator app, or one of the recovery codes. */
  async verify(a: { ticket: string; code?: string; recovery?: string; ip?: string; agent?: string }) {
    const t = await this.useTicket(a.ticket, "mfa");
    if (!t) return fail("This step has expired. Sign in again.", 401);
    const r = this.one("SELECT * FROM users WHERE id = ?", t.userId);
    if (!r?.totp_secret) return fail("Sign in again.", 401);
    let how = "code";
    if (a.recovery) {
      const h = await sha256(normalizeRecovery(a.recovery));
      const c = this.one("SELECT rowid FROM recovery WHERE user_id = ? AND code_hash = ? AND used IS NULL", t.userId, h);
      if (!c) return fail("That recovery code isn't valid.", 401);
      this.sql.exec("UPDATE recovery SET used = ? WHERE rowid = ?", Date.now(), c.rowid);
      how = "recovery code";
    } else {
      const step = await verifyTotp(String(r.totp_secret), a.code ?? "", Number(r.totp_step));
      if (step === null) return fail("That code didn't match. Try the newest one.", 401);
      this.sql.exec("UPDATE users SET totp_step = ? WHERE id = ?", step, t.userId);
    }
    this.sql.exec("DELETE FROM tickets WHERE hash = ?", t.hash);
    await this.log({ actor: String(r.email), action: "signed in", detail: how === "code" ? undefined : "with a recovery code" });
    const left = Number(this.one("SELECT COUNT(*) AS n FROM recovery WHERE user_id = ? AND used IS NULL", t.userId)?.n);
    return { session: await this.newSession(t.userId, a.ip, a.agent), user: this.user(r), recoveryLeft: left };
  }

  private async newRecovery(userId: string) {
    const codes = recoveryCodes();
    this.sql.exec("DELETE FROM recovery WHERE user_id = ?", userId);
    for (const c of codes) this.sql.exec("INSERT INTO recovery (user_id, code_hash) VALUES (?, ?)", userId, await sha256(normalizeRecovery(c)));
    return codes;
  }

  /** New recovery codes, which needs a fresh code from the app. */
  async regenerateRecovery(a: { userId: string; code: string }) {
    const r = this.one("SELECT * FROM users WHERE id = ?", a.userId);
    if (!r?.totp_secret) return fail("Two-factor isn't on.", 400);
    const step = await verifyTotp(String(r.totp_secret), a.code, Number(r.totp_step));
    if (step === null) return fail("That code didn't match.", 401);
    this.sql.exec("UPDATE users SET totp_step = ? WHERE id = ?", step, a.userId);
    await this.log({ actor: String(r.email), action: "made new recovery codes" });
    return { recovery: await this.newRecovery(a.userId) };
  }

  /** A fresh code from the app, asked again before something sensitive (connecting Claude, say). */
  async stepUp(a: { userId: string; code: string }) {
    const r = this.one("SELECT email, totp_secret, totp_step FROM users WHERE id = ?", a.userId);
    if (!r?.totp_secret) return fail("Two-factor isn't on.", 400);
    const step = await verifyTotp(String(r.totp_secret), a.code, Number(r.totp_step));
    if (step === null) return fail("That code didn't match. Try the newest one.", 401);
    this.sql.exec("UPDATE users SET totp_step = ? WHERE id = ?", step, a.userId);
    return { ok: true };
  }

  async recoveryLeft(userId: string) {
    return Number(this.one("SELECT COUNT(*) AS n FROM recovery WHERE user_id = ? AND used IS NULL", userId)?.n ?? 0);
  }

  // ---------------------------------------------------------------------------------------------- sessions
  private async newSession(userId: string, ip?: string, agent?: string) {
    const token = randomToken();
    const now = Date.now();
    this.sql.exec("DELETE FROM sessions WHERE seen < ? OR created < ?", now - SESSION_IDLE, now - SESSION_MAX);
    this.sql.exec("INSERT INTO sessions (hash, user_id, created, seen, ip, agent) VALUES (?, ?, ?, ?, ?, ?)", await sha256(token), userId, now, now, ip ?? null, (agent ?? "").slice(0, 200));
    return token;
  }

  /** The person behind a session cookie, or null. Each use slides the idle timeout; the absolute limit stays. */
  async whoIs(token: string) {
    if (!token) return null;
    const hash = await sha256(token);
    const s = this.one("SELECT * FROM sessions WHERE hash = ?", hash);
    const now = Date.now();
    if (!s || Number(s.seen) < now - SESSION_IDLE || Number(s.created) < now - SESSION_MAX) {
      if (s) this.sql.exec("DELETE FROM sessions WHERE hash = ?", hash);
      return null;
    }
    if (now - Number(s.seen) > MIN) this.sql.exec("UPDATE sessions SET seen = ? WHERE hash = ?", now, hash);
    const u = await this.byId(String(s.user_id));
    return u ? { user: u, session: hash.slice(0, 12) } : null;
  }

  async sessions(userId: string) {
    return this.all("SELECT substr(hash, 1, 12) AS id, created, seen, ip, agent FROM sessions WHERE user_id = ? ORDER BY seen DESC", userId);
  }

  async endSession(token: string) {
    this.sql.exec("DELETE FROM sessions WHERE hash = ?", await sha256(token));
  }

  async endSessionById(a: { userId: string; id: string }) {
    this.sql.exec("DELETE FROM sessions WHERE user_id = ? AND substr(hash, 1, 12) = ?", a.userId, a.id);
    return { ok: true };
  }

  async endAllSessions(userId: string, except?: string) {
    const keep = except ? await sha256(except) : "";
    this.sql.exec("DELETE FROM sessions WHERE user_id = ? AND hash != ?", userId, keep);
  }

  // ---------------------------------------------------------------------------------------------- passwords
  /** A reset link for an email, or nothing (the caller says the same either way, so accounts can't be probed). */
  async forgot(email: string) {
    const u = this.one("SELECT id FROM users WHERE email = ?", email);
    if (!u) return { token: null };
    const token = randomToken();
    this.sql.exec("DELETE FROM tokens WHERE kind = 'reset' AND email = ?", email);
    this.sql.exec("INSERT INTO tokens (hash, kind, email, expires) VALUES (?, 'reset', ?, ?)", await sha256(token), email, Date.now() + RESET_TTL);
    await this.log({ actor: email, action: "asked for a password reset" });
    return { token };
  }

  async reset(a: { token: string; password: string }) {
    const hash = await sha256(String(a.token ?? ""));
    const t = this.one("SELECT email, expires, used FROM tokens WHERE hash = ? AND kind = 'reset'", hash);
    if (!t || t.used || Number(t.expires) < Date.now()) return fail("This link has expired or was already used. Ask for a new one.", 410);
    const problem = passwordProblem(a.password, String(t.email));
    if (problem) return fail(problem);
    const pw = await hashPassword(a.password);
    const u = this.one("SELECT id FROM users WHERE email = ?", t.email);
    if (!u) return fail("No such account.", 404);
    this.sql.exec("UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, failed = 0, locked_until = 0 WHERE id = ?", pw.hash, pw.salt, pw.iterations, u.id);
    this.sql.exec("UPDATE tokens SET used = ? WHERE hash = ?", Date.now(), hash);
    this.sql.exec("DELETE FROM sessions WHERE user_id = ?", u.id); // a reset signs every device out
    await this.log({ actor: String(t.email), action: "reset their password" });
    return { ok: true, email: String(t.email) };
  }

  async changePassword(a: { userId: string; current: string; next: string; keep: string }) {
    const r = this.one("SELECT * FROM users WHERE id = ?", a.userId);
    if (!r) return fail("No such account.", 404);
    if (!(await checkPassword(a.current, { hash: String(r.pw_hash), salt: String(r.pw_salt), iterations: Number(r.pw_iter) }))) return fail("Your current password doesn't match.", 401);
    const problem = passwordProblem(a.next, String(r.email));
    if (problem) return fail(problem);
    const pw = await hashPassword(a.next);
    this.sql.exec("UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ? WHERE id = ?", pw.hash, pw.salt, pw.iterations, a.userId);
    await this.endAllSessions(a.userId, a.keep);
    await this.log({ actor: String(r.email), action: "changed their password" });
    return { ok: true };
  }
}
