import type { Env } from "./env";

// The repository is the source of truth. The studio never writes to main: each change is a commit on a draft branch
// (studio/...) with a pull request, so the site's checks run on it and publishing is a merge. Uses a fine-grained
// token limited to this one repository (Contents and Pull requests).

export class GitHubError extends Error {
  constructor(
    message: string,
    public status = 502,
  ) {
    super(message);
  }
}

const API = "https://api.github.com";

export function connected(env: Env) {
  return !!env.GITHUB_TOKEN && /^[\w.-]+\/[\w.-]+$/.test(env.GITHUB_REPO ?? "");
}

async function gh<T>(env: Env, path: string, init: RequestInit = {}): Promise<T> {
  if (!connected(env)) throw new GitHubError("The studio isn't connected to GitHub yet (GITHUB_TOKEN).", 503);
  const r = await fetch(`${API}/repos/${env.GITHUB_REPO}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "catchtheerror-studio",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
  });
  if (r.status === 404) throw new GitHubError("Not found on GitHub.", 404);
  if (!r.ok) {
    const body = (await r.json().catch(() => ({}))) as { message?: string };
    throw new GitHubError(`GitHub said ${r.status}: ${body.message ?? "error"}`, r.status === 409 || r.status === 422 ? 409 : 502);
  }
  return (r.status === 204 ? null : await r.json()) as T;
}

const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));

/** A file's text at a branch or commit, or null if it doesn't exist there. */
export async function readFile(env: Env, path: string, ref = "main") {
  try {
    const f = await gh<{ content: string; sha: string; type: string }>(env, `/contents/${path}?ref=${encodeURIComponent(ref)}`);
    return f.type === "file" ? decode(f.content) : null;
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return null;
    throw e;
  }
}

export async function listDir(env: Env, path: string, ref = "main") {
  const items = await gh<{ name: string; type: string }[]>(env, `/contents/${path}?ref=${encodeURIComponent(ref)}`);
  return items.filter((i) => i.type === "file").map((i) => i.name);
}

const headOf = async (env: Env, branch: string) => (await gh<{ object: { sha: string } }>(env, `/git/ref/heads/${branch}`)).object.sha;

/**
 * One commit with several files (null deletes a file) on `branch`, made from main if the branch doesn't exist yet.
 * Uses the Git data API, so a change to a course and its new lesson land together or not at all.
 */
export async function commit(env: Env, a: { branch: string; message: string; files: Record<string, string | null> }) {
  let base: string;
  let created = false;
  try {
    base = await headOf(env, a.branch);
  } catch (e) {
    if (!(e instanceof GitHubError && e.status === 404)) throw e;
    base = await headOf(env, "main");
    created = true;
  }
  const baseCommit = await gh<{ tree: { sha: string } }>(env, `/git/commits/${base}`);
  const tree = await gh<{ sha: string }>(env, "/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseCommit.tree.sha,
      tree: Object.entries(a.files).map(([path, content]) => (content === null ? { path, mode: "100644", type: "blob", sha: null } : { path, mode: "100644", type: "blob", content })),
    }),
  });
  const c = await gh<{ sha: string }>(env, "/git/commits", { method: "POST", body: JSON.stringify({ message: a.message, tree: tree.sha, parents: [base] }) });
  if (created) await gh(env, "/git/refs", { method: "POST", body: JSON.stringify({ ref: `refs/heads/${a.branch}`, sha: c.sha }) });
  else await gh(env, `/git/refs/heads/${a.branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
  return { sha: c.sha, created };
}

export type Draft = { number: number; title: string; branch: string; url: string; author: string; updated: string; body: string };

type PR = { number: number; title: string; html_url: string; head: { ref: string; sha: string }; updated_at: string; body: string | null; user: { login: string }; mergeable?: boolean | null; merged?: boolean; state?: string };
const toDraft = (p: PR): Draft => ({ number: p.number, title: p.title, branch: p.head.ref, url: p.html_url, author: p.user.login, updated: p.updated_at, body: p.body ?? "" });

export async function openDraft(env: Env, a: { branch: string; title: string; body: string }) {
  const owner = env.GITHUB_REPO.split("/")[0];
  const existing = await gh<PR[]>(env, `/pulls?state=open&head=${owner}:${encodeURIComponent(a.branch)}`);
  if (existing[0]) return toDraft(existing[0]);
  return toDraft(await gh<PR>(env, "/pulls", { method: "POST", body: JSON.stringify({ title: a.title, head: a.branch, base: "main", body: a.body }) }));
}

/** Open drafts the studio made (branches named studio/...). */
export async function drafts(env: Env) {
  const all = await gh<PR[]>(env, "/pulls?state=open&per_page=100");
  return all.filter((p) => p.head.ref.startsWith("studio/")).map(toDraft);
}

export async function draft(env: Env, n: number) {
  const p = await gh<PR>(env, `/pulls/${n}`);
  if (!p.head.ref.startsWith("studio/")) throw new GitHubError("That pull request wasn't made by the studio.", 403);
  return p;
}

/**
 * Whether a draft's checks have passed: every check run on its head finished, and none failed. Check runs are public
 * on a public repository; if the repository is private, a fine-grained token can't read them (it has no Checks
 * permission), so this falls back to the Actions runs for the same commit, which need Actions (read).
 */
export async function checks(env: Env, sha: string) {
  type Run = { name: string; status: string; conclusion: string | null };
  const runs: Run[] = await gh<{ check_runs: Run[] }>(env, `/commits/${sha}/check-runs?per_page=100`)
    .then((r) => r.check_runs)
    .catch(() =>
      gh<{ workflow_runs: Run[] }>(env, `/actions/runs?head_sha=${encodeURIComponent(sha)}&per_page=100`)
        .then((r) => r.workflow_runs)
        .catch(() => {
          throw new GitHubError("Can't read this draft's checks. If the repository is private, give the GitHub token Actions (read).", 502);
        }),
    )
    .then((all) => all.map((c) => ({ name: c.name, status: c.status, conclusion: c.conclusion })));
  const pending = runs.some((c) => c.status !== "completed");
  const failed = runs.some((c) => c.status === "completed" && !["success", "neutral", "skipped"].includes(c.conclusion ?? ""));
  return { runs, state: runs.length === 0 ? "none" : failed ? "failed" : pending ? "running" : "passed" } as const;
}

export async function merge(env: Env, n: number, sha: string, title: string) {
  return gh<{ sha: string; merged: boolean }>(env, `/pulls/${n}/merge`, { method: "PUT", body: JSON.stringify({ merge_method: "squash", sha, commit_title: `${title} (#${n})` }) });
}

export async function discard(env: Env, n: number, branch: string) {
  await gh(env, `/pulls/${n}`, { method: "PATCH", body: JSON.stringify({ state: "closed" }) });
  await gh(env, `/git/refs/heads/${branch}`, { method: "DELETE" }).catch(() => null);
}

export async function comment(env: Env, n: number, body: string) {
  await gh(env, `/issues/${n}/comments`, { method: "POST", body: JSON.stringify({ body }) });
}
