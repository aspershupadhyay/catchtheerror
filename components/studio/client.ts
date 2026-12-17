"use client";

import { useCallback, useEffect, useState } from "react";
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

/** Loads something from the API on mount; `reload` fetches it again. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(!!path);
  const reload = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    try {
      setData(await api<T>(path));
      setError(null);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setLoading(false);
    }
  }, [path]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, loading, reload, setData };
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
