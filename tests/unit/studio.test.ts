import { beforeEach, describe, expect, it, vi } from "vitest";
import { BLOCKS, houseRules, lessonStats, starter, TEMPLATES, type TemplateName } from "@/lib/lesson-rules";
import { metaBlock, parseLesson, type LessonMeta } from "@/lib/content-schema";
import * as content from "@/worker/studio/content";
import { checkPassword, hashPassword, normalizeRecovery, passwordProblem, recoveryCodes, totpAt, verifyTotp } from "@/worker/studio/crypto";
import { handleMcp } from "@/worker/studio/mcp";
import glossary from "@/content/glossary.json";
import { checkDrawings } from "@/lib/drawings/check";
import type { Drawings } from "@/lib/drawings/spec";
import snapshot from "@/content/snapshot.json";

// The studio's security and its content operations. The content operations run against a fake GitHub kept in
// memory, so these tests check exactly which files a change writes and what a person of each role may do.

describe("two-factor codes (RFC 6238)", () => {
  // RFC 6238 appendix B: the SHA-1 secret "12345678901234567890", in base32
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  it("matches the RFC's test vectors (last six digits)", async () => {
    expect(await totpAt(secret, Math.floor(59 / 30))).toBe("287082");
    expect(await totpAt(secret, Math.floor(1111111109 / 30))).toBe("081804");
    expect(await totpAt(secret, Math.floor(1234567890 / 30))).toBe("005924");
  });
  it("accepts the current and adjacent step, and never the same step twice", async () => {
    const now = 1_800_000_000_000;
    const step = Math.floor(now / 30_000);
    const code = await totpAt(secret, step);
    expect(await verifyTotp(secret, code, 0, now)).toBe(step);
    expect(await verifyTotp(secret, await totpAt(secret, step - 1), 0, now)).toBe(step - 1);
    expect(await verifyTotp(secret, code, step, now)).toBeNull(); // replay
    expect(await verifyTotp(secret, await totpAt(secret, step - 3), 0, now)).toBeNull(); // too old
    expect(await verifyTotp(secret, "12345", 0, now)).toBeNull();
  });
});

describe("passwords and recovery codes", () => {
  it("hashes with a salt and checks in constant shape", async () => {
    const a = await hashPassword("a long enough passphrase");
    const b = await hashPassword("a long enough passphrase");
    expect(a.hash).not.toBe(b.hash);
    expect(await checkPassword("a long enough passphrase", a)).toBe(true);
    expect(await checkPassword("a long enough passphrasE", a)).toBe(false);
  });
  it("refuses short, common and email-shaped passwords", () => {
    expect(passwordProblem("short")).toBeTruthy();
    expect(passwordProblem("password1234")).toBeTruthy();
    expect(passwordProblem("me@example.com", "me@example.com")).toBeTruthy();
    expect(passwordProblem("correct horse battery")).toBeNull();
  });
  it("makes ten distinct recovery codes that survive retyping", () => {
    const codes = recoveryCodes();
    expect(new Set(codes).size).toBe(10);
    for (const c of codes) expect(c).toMatch(/^[a-z0-9]{5}-[a-z0-9]{5}$/);
    expect(normalizeRecovery(` ${codes[0].toUpperCase().replace("-", " ")} `)).toBe(codes[0].replace("-", ""));
  });
});

describe("house rules", () => {
  it("passes every live lesson", () => {
    for (const [slug, h] of Object.entries(snapshot.health)) expect(h.rules.filter((r) => !r.ok).map((r) => `${slug}: ${r.label}`)).toEqual([]);
  });
  it("tells a thin lesson what's missing", () => {
    const rules = houseRules({ description: "x".repeat(200), minutes: 1 }, "Just one paragraph.");
    const failing = rules.filter((r) => !r.ok).map((r) => r.id);
    expect(failing).toEqual(expect.arrayContaining(["description", "opening", "see", "sections"]));
    expect(lessonStats("## A\n\n<Bars />\n\n## B\n\n<TokenCost />")).toMatchObject({ sections: 2, visuals: 1, labs: 1 });
  });
});

describe("lesson templates", () => {
  const kinds = Object.keys(TEMPLATES) as TemplateName[];
  it.each(kinds)("an empty %s lesson has everything it can't do without", (kind) => {
    const failing = houseRules({ template: kind, minutes: 5, description: "x" }, starter(kind))
      .filter((r) => !r.ok)
      .map((r) => r.id);
    // what's left is the writing
    expect(failing.filter((x) => !["sections", "examples"].includes(x))).toEqual([]);
    expect(failing).toContain("examples");
  });
  it("won't have a box, a heading or a picture before the first sentence", () => {
    const ok = (body: string) => houseRules({ template: "idea" }, body).find((r) => r.id === "opening")!.ok;
    const first = "A derivative is a speed: it says how fast one number changes when you move another.";
    expect(ok(`${first}\n\n## Next`)).toBe(true);
    for (const before of ["## A heading\n\n", "<Bars rows={[]} />\n\n"]) expect(ok(before + first)).toBe(false);
    expect(ok("Too short.\n\nThen more.")).toBe(false);
  });
  it("finds a bracket that would break the page, and leaves code and components alone", () => {
    const ok = (body: string) => houseRules({ template: "idea" }, body).find((r) => r.id === "brackets")!.ok;
    expect(ok("It gives **{3 * 5} km**.")).toBe(false);
    expect(ok("Every mix-up of < and <=.")).toBe(false);
    expect(ok("It gives `{3 * 5} km`, and 3 < 5.\n\n```python\nf\"{x}\"\n```\n\n<M tex=\"\\\\frac{a}{b}\" /> <Drawing name=\"hero\" />")).toBe(true);
  });

  it("asks a new lesson for something to do early and an ending of its own, and leaves the older ones alone", () => {
    const failing = (body: string, published?: string) => houseRules({ template: "idea", published }, body).filter((r) => !r.ok && ["early", "ending"].includes(r.id)).map((r) => r.id);
    const words = "Something to read. ".repeat(40);
    const stock = `${words}\n\n## One\n\n${words}\n\n## Where it goes wrong\n\n${words}\n\n## Your turn\n\n<Try>\nA sum.\n</Try>`;
    expect(failing(stock)).toEqual(["early", "ending"]);
    expect(failing(stock, "2026-12-01")).toEqual([]);
    expect(failing(`${words}\n\n<Try>\nA sum.\n</Try>\n\n${words}\n\n## Build it\n\n${words}`)).toEqual([]);
  });
  it("won't have the old boxes back", () => {
    const rule = houseRules({ template: "idea" }, "<Quiz question=\"?\" />\n\n<Key>Remember this.</Key>").find((r) => r.id === "retired")!;
    expect(rule.ok).toBe(false);
    expect(rule.hint).toContain("<Quiz>");
  });
});

// ------------------------------------------------------------------------------------------------ a fake GitHub
type Pr = { number: number; title: string; body: string; head: { ref: string; sha: string }; state: string; mergeable: boolean; merged?: boolean };
function fakeGitHub(files: Record<string, string>) {
  const branches: Record<string, Record<string, string>> = { main: { ...files } };
  const prs: Pr[] = [];
  let sha = 0;
  const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status });
  const fetch = vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = url.replace(/^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+/, "");
    const body = init.body ? JSON.parse(String(init.body)) : {};
    const method = init.method ?? "GET";
    let m: RegExpExecArray | null;
    if ((m = /^\/contents\/(.+)\?ref=(.+)$/.exec(path))) {
      const ref = decodeURIComponent(m[2]);
      const tree = branches[ref];
      const p = decodeURIComponent(m[1]);
      if (tree && p in tree) return json({ type: "file", content: btoa(unescape(encodeURIComponent(tree[p]))), encoding: "base64" });
      const kids = tree ? Object.keys(tree).filter((f) => f.startsWith(`${p}/`)) : [];
      if (kids.length) return json(kids.map((f) => ({ name: f.slice(p.length + 1), type: "file" })));
      return json({ message: "Not Found" }, 404);
    }
    if ((m = /^\/git\/ref\/heads\/(.+)$/.exec(path))) return branches[m[1]] ? json({ object: { sha: `${m[1]}@${sha}` } }) : json({}, 404);
    if (path === "/git/refs" && method === "POST") {
      branches[body.ref.replace("refs/heads/", "")] = { ...branches.main };
      return json({});
    }
    if ((m = /^\/git\/commits\/(.+)$/.exec(path))) return json({ tree: { sha: m[1] } });
    if (path === "/git/trees" && method === "POST") return json({ sha: `tree-${++sha}`, _files: body.tree });
    if (path === "/git/commits" && method === "POST") return json({ sha: `c-${++sha}` });
    if ((m = /^\/git\/refs\/heads\/(.+)$/.exec(path)) && method === "PATCH") return json({});
    if ((m = /^\/git\/refs\/heads\/(.+)$/.exec(path)) && method === "DELETE") return new Response(null, { status: 204 });
    if (path.startsWith("/pulls?")) {
      const head = new URLSearchParams(path.split("?")[1]).get("head")?.split(":")[1];
      return json(prs.filter((p) => p.state === "open" && (!head || p.head.ref === decodeURIComponent(head))).map((p) => ({ ...p, html_url: `pr/${p.number}`, user: { login: "studio" }, updated_at: "2026-12-16" })));
    }
    if (false) return json(prs.filter((p) => p.state === "open").map((p) => ({ ...p, html_url: `pr/${p.number}`, user: { login: "studio" }, updated_at: "2026-12-16" })));
    if (path === "/pulls" && method === "POST") {
      const pr = { number: prs.length + 1, title: body.title, body: body.body, head: { ref: body.head, sha: `head-${prs.length + 1}` }, state: "open", mergeable: true };
      prs.push(pr);
      return json({ ...pr, html_url: `pr/${pr.number}`, user: { login: "studio" }, updated_at: "2026-12-16" });
    }
    if ((m = /^\/pulls\/(\d+)$/.exec(path))) {
      const pr = prs[Number(m[1]) - 1];
      if (method === "PATCH") pr.state = body.state;
      return json({ ...pr, html_url: `pr/${pr.number}`, user: { login: "studio" }, updated_at: "2026-12-16" });
    }
    if ((m = /^\/pulls\/(\d+)\/merge$/.exec(path))) {
      prs[Number(m[1]) - 1].merged = true;
      return json({ merged: true });
    }
    if ((m = /^\/commits\/(.+)\/check-runs/.exec(path))) return checks.private ? json({ message: "Resource not accessible by personal access token" }, 403) : json({ check_runs: [{ name: "check", status: "completed", conclusion: checks.state }] });
    if (path.startsWith("/actions/runs?head_sha=")) return json({ workflow_runs: [{ name: "Check", status: "completed", conclusion: checks.state }] });
    if (/^\/issues\/\d+\/comments$/.test(path)) return json({});
    return json({ message: `unhandled ${method} ${path}` }, 500);
  });
  const checks = { state: "success", private: false };
  return { fetch, branches, prs, checks };
}

/** Records what the commit step wrote, by watching the tree the fake GitHub was sent. */
function written(gh: ReturnType<typeof fakeGitHub>) {
  const trees = gh.fetch.mock.calls.filter(([u, i]) => String(u).endsWith("/git/trees") && i?.method === "POST");
  return Object.fromEntries(trees.flatMap(([, i]) => (JSON.parse(String(i!.body)).tree as { path: string; content?: string; sha: null | undefined }[]).map((f) => [f.path, f.content ?? null])));
}

describe("content operations (against a fake GitHub)", () => {
  const env = { GITHUB_TOKEN: "test", GITHUB_REPO: "o/r" } as never;
  const owner = { email: "o@x.test", name: "Owner", role: "owner" as const, via: "studio" as const };
  const writer = { ...owner, name: "Writer", role: "writer" as const };
  let gh: ReturnType<typeof fakeGitHub>;
  beforeEach(() => {
    const files: Record<string, string> = { "content/library.json": JSON.stringify(snapshot.library), "content/site.json": JSON.stringify(snapshot.site) };
    for (const [slug, c] of Object.entries(snapshot.courses)) files[`content/courses/${slug}.json`] = JSON.stringify(c);
    for (const slug of Object.keys(snapshot.lessons)) files[`content/lessons/${slug}.mdx`] = "x";
    gh = fakeGitHub(files);
    vi.stubGlobal("fetch", gh.fetch);
  });

  it("creates a course as a draft: its file and the library order, nothing on main", async () => {
    const r = await content.createCourse(env, owner, {
      title: "Databases, plainly",
      short: "Databases",
      tagline: "Tables, indexes and transactions, from the ground up.",
      description: "A free course on how databases store, find and protect your data, with diagrams and small experiments to run.",
      field: "data",
      outcomes: ["say what an index does", "read a query plan", "choose where to keep something"],
      start: "Nothing. Having used a spreadsheet helps.",
      sketch: "table",
      tone: "clay",
      art: "stack",
      position: 2,
    });
    expect(r.draft).toBe(1);
    const files = written(gh);
    expect(JSON.parse(files["content/courses/databases.json"]!)).toMatchObject({ slug: "databases", field: "data", sketch: "table", tone: "clay", cover: { art: "stack" } });
    expect(JSON.parse(files["content/library.json"]!).courses[1]).toBe("databases");
    expect(gh.prs[0].body).toContain("Nothing is live until this is published");
  });

  it("makes a part of nothing but other courses' lessons, and plans a first lesson for an empty one", async () => {
    await content.createCourse(env, owner, {
      title: "Databases, plainly",
      short: "Databases",
      tagline: "Tables, indexes and transactions, from the ground up.",
      description: "A free course on how databases store, find and protect your data, with diagrams and small experiments to run.",
      field: "data",
      outcomes: ["say what an index does", "read a query plan", "choose where to keep something"],
      start: "Nothing. Having used a spreadsheet helps.",
      sketch: "table",
      tone: "clay",
      art: "stack",
      parts: [
        { title: "From elsewhere", blurb: "Lessons that live in another course.", lessons: [], also: ["attention"] },
        { title: "Our own", blurb: "Still to be planned.", lessons: [] },
      ],
    });
    const { modules } = JSON.parse(written(gh)["content/courses/databases.json"]!);
    expect(modules[0]).toMatchObject({ lessons: [], also: ["attention"] });
    expect(modules[1].lessons).toHaveLength(1);
  });

  it("keeps each part's drawing when a course is replanned", async () => {
    const before = snapshot.courses.ai.modules as Parameters<typeof content.keepExtras>[0];
    // a plan that only names the parts, the way Claude sends one
    const plain = before.map(({ title, blurb, lessons }) => ({ title, blurb, lessons }));
    expect(content.keepExtras(before, plain)).toEqual(before);
    const [a, b] = content.keepExtras(before, [{ ...plain[1], side: true, also: ["attention"] }, { ...plain[2], title: "A new name" }]);
    expect(a).toMatchObject({ side: true, sketch: before[1].sketch, also: ["attention"] });
    // and one it already had stays when the plan doesn't mention it
    expect(content.keepExtras([a], [{ ...plain[1] }])[0].also).toEqual(["attention"]);
    expect(before[2].sketch).toBeTruthy();
    expect(b.sketch).toBeUndefined(); // a renamed part is a new one
  });

  it("keeps colour and cover decisions to editors", async () => {
    await expect(content.createCourse(env, writer, { title: "x", short: "x", tagline: "x", description: "x", field: "ai", outcomes: [], start: "x", sketch: "code", tone: "sky", art: "plain" })).rejects.toThrow(/editor/);
    await expect(content.setCover(env, writer, "web", { art: "stack" })).rejects.toThrow(/editor/);
    await expect(content.updateLibrary(env, writer, { goals: [] })).rejects.toThrow(/editor/);
    await expect(content.saveCourse(env, writer, "web", { ...snapshot.courses.web, field: "ai" } as never)).rejects.toThrow(/editor/);
    await expect(content.updateSite(env, { ...owner, role: "editor" }, { nav: [] })).rejects.toThrow(/owner/);
  });

  it("adds a field and a goal in one draft, and won't drop a field with courses in it", async () => {
    const { fields, goals } = snapshot.library;
    await content.updateLibrary(env, owner, {
      fields: [...fields, { slug: "design", title: "Design", blurb: "Making things people can use." }],
      goals: [...goals, { slug: "look-after-data", title: "Look after data", text: "You want to be the one who knows where it all is.", courses: ["sql", "security"] }],
    });
    const lib = JSON.parse(written(gh)["content/library.json"]!);
    expect(lib.fields.at(-1).slug).toBe("design");
    expect(lib.goals.at(-1).courses).toEqual(["sql", "security"]);
    expect(lib.courses).toEqual(snapshot.library.courses);
    await expect(content.updateLibrary(env, owner, { fields: fields.filter((f) => f.slug !== "ai") })).rejects.toThrow(/breaks the library/);
  });

  it("says which courses come first, and won't let two wait for each other", async () => {
    await content.saveCourse(env, owner, "sql", { ...snapshot.courses.sql, needs: ["python"] } as never);
    expect(JSON.parse(written(gh)["content/courses/sql.json"]!).needs).toEqual(["python"]);
    await expect(content.saveCourse(env, owner, "maths", { ...snapshot.courses.maths, needs: ["deep-learning"] } as never)).rejects.toThrow(/breaks the library/);
    await expect(content.saveCourse(env, owner, "sql", { ...snapshot.courses.sql, needs: ["no-such-course"] } as never)).rejects.toThrow(/breaks the library/);
  });

  it("takes a removed course out of the goals it was in", async () => {
    await content.deleteCourse(env, owner, "sql");
    const lib = JSON.parse(written(gh)["content/library.json"]!);
    expect(lib.courses).not.toContain("sql");
    for (const g of lib.goals) expect(g.courses).not.toContain("sql");
  });

  it("and out of the courses that asked for it first", async () => {
    await content.deleteCourse(env, owner, "python");
    const files = written(gh);
    expect(JSON.parse(files["content/courses/deep-learning.json"]!).needs).toEqual(["maths"]);
    expect(JSON.parse(files["content/courses/mlops.json"]!).needs).toBeUndefined();
  });

  it("refuses a change that would break the library", async () => {
    await expect(content.moveCourse(env, owner, "nope", 1)).rejects.toThrow(/no course/);
    const web = structuredClone(snapshot.courses.web);
    web.modules[0].lessons.push("not-a-lesson");
    await expect(content.saveCourse(env, owner, "web", web as never)).rejects.toThrow(/breaks the library/);
  });

  it("writes a lesson in place of its planned slot", async () => {
    const planned = snapshot.courses.web.modules[0].lessons[1] as { planned: string; question: string };
    const body = "## One\n\nWords. ".repeat(30);
    await content.writeLesson(env, writer, {
      course: "web",
      part: 1,
      meta: { title: "DNS", line: "The phone book that turns a name into an address.", picture: "You look a name up in a phone book, and it gives you the number to call.", words: ["dns", "ip-address", "url"], description: "How a name like example.com becomes an address your computer can reach, and why it is usually instant.", question: planned.question, answer: "Your computer asks a DNS server, which looks the name up and sends back a number.", learn: ["say what DNS does", "work out when it’s the thing that broke"], template: "idea", seo: "DNS: how a name becomes an address", minutes: 8, level: "Starter" },
      body,
    });
    const files = written(gh);
    const lesson = parseLesson(files["content/lessons/dns.mdx"]!);
    expect(lesson.meta).toMatchObject({ slug: "dns", title: "DNS", template: "idea" });
    // everything the page needs came through the file and back
    expect(lesson.meta).toMatchObject({ line: "The phone book that turns a name into an address.", words: ["dns", "ip-address", "url"], seo: "DNS: how a name becomes an address" });
    expect(JSON.parse(files["content/courses/web.json"]!).modules[0].lessons[1]).toBe("dns");
  });

  it("publishes only once the checks pass", async () => {
    await content.planLesson(env, writer, { course: "web", part: 1, title: "IP addresses", question: "What is an IP address, really?" });
    await expect(content.publish(env, writer, 1)).rejects.toThrow(/editor/);
    gh.checks.state = "failure";
    await expect(content.publish(env, owner, 1)).rejects.toThrow(/failed its checks/);
    gh.checks.state = "success";
    await expect(content.publish(env, owner, 1)).resolves.toMatchObject({ published: true });
  });

  it("reads a draft's checks from Actions when check runs are closed to the token", async () => {
    await content.planLesson(env, writer, { course: "web", part: 1, title: "IP addresses", question: "What is an IP address, really?" });
    gh.checks.private = true;
    gh.checks.state = "failure";
    await expect(content.publish(env, owner, 1)).rejects.toThrow(/failed its checks/);
    gh.checks.state = "success";
    await expect(content.publish(env, owner, 1)).resolves.toMatchObject({ published: true });
  });

  it("groups edits into one draft when asked", async () => {
    const a = await content.planLesson(env, writer, { course: "web", part: 1, title: "IP addresses", question: "What is an IP address, really?" });
    const b = await content.planLesson(env, writer, { course: "web", part: 2, title: "HTTP/2 and 3", question: "Why did HTTP need new versions?", draft: a.draft });
    expect(b.draft).toBe(a.draft);
    expect(gh.prs).toHaveLength(1);
  });
});

// ------------------------------------------------------------------------------------------------ MCP
describe("MCP server", () => {
  const people: Record<string, { id: string; email: string; name: string; role: string; totp: boolean; created: number }> = {
    w: { id: "w", email: "w@x.test", name: "Writer", role: "writer", totp: true, created: 0 },
    o: { id: "o", email: "o@x.test", name: "Owner", role: "owner", totp: true, created: 0 },
  };
  const env = { STUDIO: { idFromName: () => "id", get: () => ({ byId: async (id: string) => people[id] ?? null, log: async () => null }) }, SITE_ORIGIN: "https://x.test" } as never;
  const rpc = async (userId: string, method: string, params: object = {}) => {
    const r = await handleMcp(new Request("https://x.test/admin/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), env, { userId });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { status: r.status, body: (await r.json()) as any };
  };

  it("lists only the tools a person's role allows", async () => {
    const w = (await rpc("w", "tools/list")).body.result.tools.map((t: { name: string }) => t.name);
    const o = (await rpc("o", "tools/list")).body.result.tools.map((t: { name: string }) => t.name);
    expect(w).toContain("write_lesson");
    expect(w).not.toContain("publish_draft");
    expect(w).not.toContain("create_course");
    expect(o).toEqual(expect.arrayContaining(["create_course", "set_course_cover", "update_library", "publish_draft", "update_site_settings", "invite_person"]));
  });
  it("tells Claude how each kind of lesson goes, with one to fill in", async () => {
    const guide = JSON.parse((await rpc("w", "tools/call", { name: "writing_guide", arguments: {} })).body.result.content[0].text);
    expect(Object.keys(guide.templates)).toEqual(["idea", "build", "case"]);
    expect(guide.templates.case.start).toMatch(/^Say what the thing is/);
    expect(guide.blocks.map((b: { tag: string }) => b.tag)).not.toContain("Quiz");
  });
  it("refuses a tool above the role, and a removed person outright", async () => {
    const r = await rpc("w", "tools/call", { name: "publish_draft", arguments: { number: 1, confirm: true } });
    expect(r.body.result.isError).toBe(true);
    expect((await rpc("gone", "tools/list")).status).toBe(401);
  });
  it("asks before anything that can't be taken back", async () => {
    const r = await rpc("o", "tools/call", { name: "delete_course", arguments: { slug: "web" } });
    expect(r.body.result.content[0].text).toMatch(/confirm/);
  });

  // the whole point: a complete new lesson, with its drawings and a word the glossary didn't have, and no code anywhere
  describe("a lesson written from start to finish", () => {
    const slot = snapshot.courses.web.modules[0].lessons[1] as { planned: string; question: string };
    const body = `A **domain name** is a name for a computer, so that you don't have to remember its number. ${"It works like the list of names in your phone. ".repeat(6)}

It's looked up by <Term id="name-server">name servers</Term>, and every computer has an <Term id="ip-address">address</Term>. ${"You ask for the name and get the number back. ".repeat(4)}

## Ask somebody who knows

${"One asks the next until somebody has the answer. ".repeat(8)}

<Drawing name="asking" />

<Drawing name="hero" lit="answer" />

## What you've got now

${"The number comes back and the page can open. ".repeat(8)} It starts with a <Term id="url">URL</Term>.
`;
    const both = (text: string) => ({ alt: "A name goes in on the left and its number comes out on the right.", wide: [{ box: [20, 20, 130, 50], text: "shop.example", size: 17, fill: "blue" }, { arrow: [[158, 45], [196, 45]] }, { box: [204, 20, 136, 50], text, size: 17, pen: "violet", part: "answer" }] });
    const meta = { title: "Domain names", line: "The names computers go by, and how a name becomes a number.", picture: "You look a name up in a phone, and it gives you the number to call.", words: ["name-server", "ip-address", "url"], seo: "Domain names: how a name becomes an address", description: "What a domain name is, who keeps the list of them, and how your computer turns one into the number of another computer.", question: slot.question, answer: "Your computer asks a name server, which asks others until one of them knows. The answer is an IP address, and it's kept for a while so nobody has to ask again.", learn: ["say what a name server does", "follow a name to its number"], template: "idea", minutes: 3, level: "Starter" };
    const lesson = { course: "web", part: 1, meta, body, drawings: { hero: both("203.0.113.10"), card: both("203.0.113.10"), asking: both("ask the next") }, terms: [{ term: "Name server", area: "Web", def: "A computer that knows which number belongs to a name, or who to ask." }] };
    let gh: ReturnType<typeof fakeGitHub>;
    const call = async (name: string, args: object) => {
      const r = await handleMcp(new Request("https://x.test/admin/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) }), { ...(env as object), GITHUB_TOKEN: "test", GITHUB_REPO: "o/r" } as never, { userId: "w" });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { result } = (await r.json()) as any;
      return { ...result, said: JSON.parse(result.content.at(-1).text) };
    };
    beforeEach(() => {
      const files: Record<string, string> = { "content/library.json": JSON.stringify(snapshot.library), "content/site.json": JSON.stringify(snapshot.site), "content/glossary.json": JSON.stringify(glossary) };
      for (const [slug, c] of Object.entries(snapshot.courses)) files[`content/courses/${slug}.json`] = JSON.stringify(c);
      for (const slug of Object.keys(snapshot.lessons)) files[`content/lessons/${slug}.mdx`] = "x";
      gh = fakeGitHub(files);
      vi.stubGlobal("fetch", gh.fetch);
    });

    it("the guide teaches the drawing language, with one of everything to copy", async () => {
      const { said } = await call("writing_guide", {});
      expect(Object.keys(said.drawings.kinds)).toEqual(expect.arrayContaining(["tiles", "layers", "plot", "note", "glass"]));
      expect(said.shape[0]).toMatch(/get_lesson tokens/);
    });
    it("a drawing comes back as a picture, with what's wrong with it", async () => {
      const ok = await call("preview_drawing", { name: "hero", drawing: lesson.drawings.hero });
      expect(ok.content[0]).toMatchObject({ type: "image", mimeType: "image/png" });
      expect(ok.said.problems).toEqual([]);
      const off = await call("preview_drawing", { name: "hero", drawing: { ...lesson.drawings.hero, wide: [{ text: "far off to the right", at: [700, 30] }] } });
      expect(off.content[0].type).toBe("image");
      expect(off.said.problems.join()).toMatch(/runs off the sheet/);
      const broken = await call("preview_drawing", { name: "hero", drawing: { ...lesson.drawings.hero, wide: [{ box: "big" }] } });
      expect(broken.content).toHaveLength(1);
      expect(broken.said.problems.join()).toMatch(/box should be/);
    });
    it("is checked as a whole before anything is saved", async () => {
      expect((await call("check_lesson", lesson)).said.problems).toEqual([]);
      const { terms: _, ...noWord } = lesson;
      expect((await call("check_lesson", noWord)).said.problems.join()).toMatch(/name-server.*isn't in the glossary/);
      expect((await call("check_lesson", { ...lesson, drawings: { hero: lesson.drawings.hero } })).said.problems.join()).toMatch(/called "asking"/);
      expect(gh.prs).toHaveLength(0);
    });
    it("is saved as one draft: the text, the drawings, the word and its place in the course", async () => {
      const r = await call("write_lesson", lesson);
      expect(r.isError, JSON.stringify(r.said)).toBeFalsy();
      const files = written(gh);
      expect(Object.keys(files).sort()).toEqual(["content/courses/web.json", "content/drawings/domain-names.json", "content/glossary.json", "content/lessons/domain-names.mdx"]);
      expect(JSON.parse(files["content/drawings/domain-names.json"]!)).toEqual(lesson.drawings);
      expect(JSON.parse(files["content/glossary.json"]!).find((t: { term: string }) => t.term === "Name server")).toEqual({ ...lesson.terms[0], lesson: "domain-names" });
      expect(JSON.parse(files["content/courses/web.json"]!).modules[0].lessons[1]).toBe("domain-names");
      const saved = parseLesson(files["content/lessons/domain-names.mdx"]!);
      expect(checkDrawings(JSON.parse(files["content/drawings/domain-names.json"]!), saved.body)).toEqual([]);
    });
    it("is kept when a drawing only needs tidying, and says what's left to do", async () => {
      const r = await call("write_lesson", { ...lesson, drawings: { ...lesson.drawings, asking: { ...both("x"), wide: [{ text: "a", at: [30, 30], size: 6 }] } } });
      expect(r.isError, JSON.stringify(r.said)).toBeFalsy();
      expect(gh.prs).toHaveLength(1);
      expect(r.said.problems.join()).toMatch(/too small to read/);
      expect(r.said.note).toMatch(/before it can be published/);
      // then only that drawing has to be sent again
      Object.assign(gh.branches[r.said.branch], written(gh)); // the stand-in doesn't keep what's committed
      const slug = Object.keys(written(gh)).find((f) => f.startsWith("content/lessons/"))!.slice(16, -4);
      const again = await call("update_lesson", { slug, draft: r.said.draft, drawings: { asking: lesson.drawings.asking } });
      expect(again.isError, JSON.stringify(again.said)).toBeFalsy();
      expect(again.said.problems).toBeUndefined();
    });
    it("won't be saved with a drawing that can't be drawn", async () => {
      const r = await call("write_lesson", { ...lesson, drawings: { ...lesson.drawings, asking: { ...both("x"), wide: [{ circle: 4 }] } } });
      expect(r.isError).toBe(true);
      expect(r.said.problems.join()).toMatch(/doesn't say what to draw/);
      expect(gh.prs).toHaveLength(0);
    });
    it("can be an old lesson told again: drawings where it had a picture in code, and that's all it takes", async () => {
      gh.branches.main["content/lessons/http-basics.mdx"] = `${metaBlock(snapshot.lessons["http-basics"] as LessonMeta)}\n${snapshot.bodies["http-basics"]}\n`;
      const args = { slug: "http-basics", meta: { words: meta.words }, body, drawings: lesson.drawings, terms: lesson.terms };
      expect((await call("check_lesson", args)).said.problems).toEqual([]);
      const r = await call("update_lesson", args);
      expect(r.isError, JSON.stringify(r.said)).toBeFalsy();
      expect(Object.keys(written(gh)).sort()).toEqual(["content/drawings/http-basics.json", "content/glossary.json", "content/lessons/http-basics.mdx"]);
      // its words are numbered in the text and in the list, so the two have to agree
      expect((await call("check_lesson", { ...args, meta: { words: ["url", "name-server", "ip-address"] } })).said.problems.join()).toMatch(/in the order the text explains them: name-server, ip-address, url/);
      expect((await call("check_lesson", { ...args, meta: { words: [...meta.words, "http"] } })).said.problems.join()).toMatch(/never explains “http”/);
    });
    it("can come from an app that sends its lists and objects as text", async () => {
      const asText = { ...lesson, meta: JSON.stringify(lesson.meta), drawings: JSON.stringify(lesson.drawings), terms: JSON.stringify(lesson.terms) };
      expect((await call("check_lesson", asText)).said.problems).toEqual((await call("check_lesson", lesson)).said.problems);
      const cut = await call("check_lesson", { ...lesson, drawings: '{"hero": {"alt": "half a draw' });
      expect(cut.isError).toBe(true);
      expect(cut.said.error).toMatch(/drawings came as text that isn't good JSON/);
      expect((await call("check_lesson", { ...lesson, drawings: "[1]" })).said.error).toMatch(/drawings has to be an object/);
      expect((await call("check_lesson", { ...lesson, terms: "{}" })).said.error).toMatch(/terms has to be a list/);
    });
    it("can have a sentence changed without sending the whole text again", async () => {
      gh.branches.main["content/lessons/tokens.mdx"] = `${metaBlock(snapshot.lessons.tokens as LessonMeta)}\n${snapshot.bodies.tokens}\n`;
      gh.branches.main["content/drawings/tokens.json"] = JSON.stringify(snapshot.drawings.tokens);
      const was = "It gets the numbers, and nothing else.";
      const r = await call("update_lesson", { slug: "tokens", edits: [{ find: was, put: "All it ever gets is $& the numbers." }] });
      expect(r.isError, JSON.stringify(r.said)).toBeFalsy();
      const now = written(gh)["content/lessons/tokens.mdx"]!;
      expect(now).toContain("All it ever gets is $& the numbers.");
      expect(now.length - `${metaBlock(snapshot.lessons.tokens as LessonMeta)}\n${snapshot.bodies.tokens}\n`.length).toBeLessThan(40);
      // words that aren't there, or are there more than once, change nothing at all
      const no = await call("update_lesson", { slug: "tokens", edits: [{ find: was, put: "x" }, { find: "no such words", put: "y" }, { find: "the", put: "z" }] });
      expect(no.isError).toBe(true);
      expect(no.said.problems).toHaveLength(2);
      expect(no.said.problems.join()).toMatch(/isn't in the text.*is in the text \d+ times/);
    });
    it("hears what a careful reader would, and says so without stopping anything", async () => {
      gh.branches.main["content/lessons/tokens.mdx"] = `${metaBlock(snapshot.lessons.tokens as LessonMeta)}\n${snapshot.bodies.tokens}\n`;
      gh.branches.main["content/drawings/tokens.json"] = JSON.stringify(snapshot.drawings.tokens);
      const { said } = await call("check_lesson", { slug: "tokens", edits: [{ find: "It gets the numbers, and nothing else.", put: "Let’s dive in — it’s crucial." }] });
      expect(said.problems).toEqual([]);
      expect(said.voice.join()).toMatch(/long dash.*nobody says out loud.*filler/);
      expect((await call("check_lesson", { slug: "tokens" })).said.voice).toEqual([]);
    });
    it("can have one drawing changed later, and the others stay", async () => {
      const was = snapshot.drawings.tokens as unknown as Drawings;
      gh.branches.main["content/lessons/tokens.mdx"] = `${metaBlock(snapshot.lessons.tokens as LessonMeta)}\n${snapshot.bodies.tokens}\n`;
      gh.branches.main["content/drawings/tokens.json"] = JSON.stringify(was);
      const bill = { ...was.bill, alt: "A new description of the same two bars, one for the text and one for the bill." };
      const r = await call("update_lesson", { slug: "tokens", drawings: { bill } });
      expect(r.isError, JSON.stringify(r.said)).toBeFalsy();
      const now = JSON.parse(written(gh)["content/drawings/tokens.json"]!);
      expect(Object.keys(now)).toEqual(Object.keys(was));
      expect(now.bill.alt).toBe(bill.alt);
      expect(now.hero).toEqual(was.hero);
      expect(written(gh)["content/glossary.json"]).toBeUndefined();
      // and one the text still shows can't be taken out
      expect((await call("update_lesson", { slug: "tokens", drawings: { bill: null } })).said.problems.join()).toMatch(/"bill"/);
    });
  });
  it("speaks the protocol", async () => {
    const r = await rpc("o", "initialize", { protocolVersion: "2025-06-18" });
    expect(r.body.result).toMatchObject({ protocolVersion: "2025-06-18", capabilities: { tools: {} } });
    expect((await rpc("o", "nope")).body.error.code).toBe(-32601);
  });
});
