"use client";

import { useEffect, useState } from "react";

// Lesson progress lives in this browser only (localStorage): no account, no cookie, nothing sent anywhere.
const KEY = "cte:done";
const EVENT = "cte:progress";

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 5000) : [];
  } catch {
    return [];
  }
}

export function setDone(slug: string, done: boolean) {
  const cur = new Set(read());
  if (done) cur.add(slug);
  else cur.delete(slug);
  try {
    localStorage.setItem(KEY, JSON.stringify([...cur]));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useDone() {
  const [done, set] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => set(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync); // back to a page the browser had kept: it may have been a lesson ago
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  return done;
}
