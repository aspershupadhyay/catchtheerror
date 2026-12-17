"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { CourseData, LessonMeta, LibraryData, Tone } from "@/lib/content-schema";
import type { Rule } from "@/lib/lesson-rules";
export { safeNext } from "@/lib/safe-next";

// The studio's browser side talks to the Worker's API (worker/studio/api.ts) with fetch. Same origin, JSON only; the
// session cookie is HttpOnly, so no script on the page can read it.

export type Role = "owner" | "editor" | "writer";
export type User = { id: string; email: string; name: string; role: Role; totp: boolean; created: number };

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public problems: string[] = [],
  ) {
    super(message);
  }
}

export async function api<T = Record<string, unknown>>(path: string, body?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/admin/api/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? {} : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach the studio. Check your connection.", 0);
  }
  const data = (await r.json().catch(() => ({}))) as { error?: string; problems?: string[] };
  if (!r.ok) throw new ApiError(data.error ?? `The studio answered ${r.status}.`, r.status, data.problems ?? []);
  return data as T;
}

// ------------------------------------------------------------------------------------------------ the data layer
// Every read goes through one cache, so a screen opens at once with what the studio last saw and refreshes quietly
// behind it (stale-while-revalidate). Two screens asking for the same thing share one request. The cache is kept on
// this device (localStorage) so even a new tab opens instantly; it's dropped on sign-out, when the session ends, and
// after a week. Only the signed-in person's own studio data is kept, never a password or a code.

type Entry = { data?: unknown; error?: ApiError | null; at: number; busy?: boolean };
const PREFIX = "studio:v1:";
const WEEK = 7 * 24 * 3600 * 1000;
const cache = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
const inflight = new Map<string, Promise<unknown>>();

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read(path: string): Entry {
  let e = cache.get(path);
  if (e) return e;
  e = { at: 0 };
  const raw = storage()?.getItem(PREFIX + path);
  if (raw) {
    try {
      const v = JSON.parse(raw) as { data: unknown; at: number };
      if (Date.now() - v.at < WEEK) e = { data: v.data, at: v.at };
    } catch {
      /* a broken entry is ignored */
    }
  }
  cache.set(path, e);
  return e;
}

function write(path: string, patch: Partial<Entry>) {
  const next = { ...read(path), ...patch };
  cache.set(path, next);
  if ("data" in patch) {
    try {
      storage()?.setItem(PREFIX + path, JSON.stringify({ data: next.data, at: next.at }));
    } catch {
      /* storage full or blocked: the memory cache still works */
    }
  }
  listeners.get(path)?.forEach((f) => f());
}

/** Fetches a path into the cache (one request at a time per path) and returns its data. */
export function load<T>(path: string): Promise<T> {
  const running = inflight.get(path);
  if (running) return running as Promise<T>;
  write(path, { busy: true });
  const p = api<T>(path)
    .then((data) => {
      write(path, { data, at: Date.now(), error: null, busy: false });
      return data;
    })
    .catch((e: ApiError) => {
      write(path, { error: e, busy: false });
      if (e.status === 401) clearCache();
      throw e;
    })
    .finally(() => inflight.delete(path));
  inflight.set(path, p);
  return p;
}

/** What the cache holds for a path right now, if anything. */
export const cached = <T>(path: string) => read(path).data as T | undefined;

/** Warms the cache for a screen you're about to open (on hover or focus), unless it's fresh. */
export function prefetch(path: string, freshFor = 20_000) {
  if (Date.now() - read(path).at > freshFor && !inflight.has(path)) load(path).catch(() => null);
}

/** Puts a value in the cache, for a change you've just made (the next refresh confirms it). */
export const setCached = (path: string, data: unknown) => write(path, { data, at: Date.now() });

/** Forgets everything kept on this device: on sign-out and when the session ends. */
export function clearCache() {
  cache.clear();
  const s = storage();
  if (!s) return;
  for (let i = s.length - 1; i >= 0; i--) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX)) s.removeItem(k);
  }
}

/** Reads a path through the cache: cached data at once, refreshed in the background every time a screen opens. */
export function useApi<T>(path: string | null) {
  const subscribe = useCallback(
    (f: () => void) => {
      if (!path) return () => {};
      const set = listeners.get(path) ?? new Set();
      set.add(f);
      listeners.set(path, set);
      return () => set.delete(f);
    },
    [path],
  );
  const entry = useSyncExternalStore(
    subscribe,
    () => (path ? read(path) : null),
    () => null,
  );
  useEffect(() => {
    if (path) load(path).catch(() => null);
  }, [path]);
  const reload = useCallback(async () => {
    if (path) await load(path).catch(() => null);
  }, [path]);
  return {
    data: (entry?.data as T | undefined) ?? null,
    error: entry?.error ?? null,
    loading: !!path && !entry?.data && entry?.error == null,
    refreshing: !!entry?.busy,
    reload,
    setData: (d: T) => path && setCached(path, d),
  };
}

/** The query string and hash, read after the page loads (the studio's pages are static, so the server never sees them). */
export function useLocation() {
  const [loc, setLoc] = useState<{ query: URLSearchParams; hash: string } | null>(null);
  useEffect(() => {
    const read = () => setLoc({ query: new URLSearchParams(window.location.search), hash: window.location.hash.slice(1) });
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return loc;
}

// ------------------------------------------------------------------------------------------------ content types
export type Health = { stats: { words: number; sections: number; sources: number; quizzes: number; labs: number }; rules: Rule[] };
export type DraftInfo = { number: number; title: string; url: string; updated: string; touches: string[] };
export type Overview = {
  connected: boolean;
  library: LibraryData;
  courses: CourseData[];
  lessons: Record<string, LessonMeta>;
  health: Record<string, Health>;
  site: Record<string, unknown>;
  drafts: DraftInfo[];
  options: { tones: Tone[]; covers: Record<string, string> };
};
export type DraftCheck = DraftInfo & { checks: "none" | "failed" | "running" | "passed" | "unknown"; files: string[] };

export const ROLE_NOTE: Record<Role, string> = {
  writer: "Writes and edits lessons and plans. Can't publish.",
  editor: "Everything a writer does, plus courses, covers and publishing.",
  owner: "Everything, plus people and the site's own text.",
};

export const can = (u: User | null | undefined, role: Role) => !!u && { writer: 1, editor: 2, owner: 3 }[u.role] >= { writer: 1, editor: 2, owner: 3 }[role];

export const ago = (t: number | string) => {
  const ms = Date.now() - (typeof t === "string" ? Date.parse(t) : t);
  const m = Math.round(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} d ago` : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
