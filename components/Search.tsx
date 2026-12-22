"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { search, type SearchEntry, type SearchKind } from "@/lib/search-core";

// The search palette. ⌘K / Ctrl+K or "/" opens it from anywhere; arrows move, Enter opens, Esc closes. The index is
// fetched once, on first open, from /search.json, so pages don't carry it.

const KIND: Record<SearchKind, string> = { lesson: "Lesson", course: "Course", term: "Term", planned: "Soon", page: "Page" };
/** what an empty box offers: a few lessons people come for */
const SUGGEST = ["/learn/ai/counting-letters", "/learn/ai/tokens", "/learn/ai/prompt-injection", "/learn/ai/attention", "/learn/web/http-basics"];

let cache: Promise<SearchEntry[]> | null = null;
const load = () => (cache ??= fetch("/search.json").then((r) => (r.ok ? r.json() : [])).catch(() => ((cache = null), [])));

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export function useSearchShortcut(open: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing(e.target)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open]);
}

export default function Search({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const router = useRouter();
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    if (!index) return [];
    if (!q.trim()) return SUGGEST.map((href) => index.find((e) => e.href === href)).filter((e) => e !== undefined);
    return search(index, q);
  }, [index, q]);

  useEffect(() => setActive(0), [q]);

  const onOpen = useCallback(() => {
    load().then(setIndex);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    // load the index when the dialog opens, and reset when it closes
    const obs = new MutationObserver(() => (d.open ? onOpen() : setQ("")));
    obs.observe(d, { attributes: true, attributeFilter: ["open"] });
    return () => obs.disconnect();
  }, [dialog, onOpen]);

  const go = (e: SearchEntry) => {
    dialog.current?.close();
    router.push(e.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = results.length;
      if (!n) return;
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      setActive(next);
      list.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Search the library"
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="inked m-0 mx-auto mt-[12vh] w-[min(640px,calc(100vw-24px))] max-w-none overflow-hidden rounded-lg p-0 font-normal text-ink backdrop:bg-[#1c1b19]/45"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Icon name="search" size={18} className="text-muted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder="Search lessons, courses and terms"
          aria-label="Search"
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `sr-${active}` : undefined}
          role="combobox"
          aria-expanded={results.length > 0}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
      </div>
      <div className="max-h-[min(440px,60vh)] overflow-y-auto p-2">
        {!index ? (
          <p className="px-3 py-6 text-sm text-muted">Hold on.</p>
        ) : results.length ? (
          <>
            {!q.trim() ? <p className="label px-3 pb-1 pt-2">Try one of these</p> : null}
            <ul id="search-results" role="listbox" ref={list} aria-label="Results">
              {results.map((r, i) => (
                <li
                  key={`${r.kind}-${r.href}-${r.title}`}
                  id={`sr-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${i === active ? "bg-ink/[0.06]" : ""}`}
                >
                  <span
                    className={`w-[62px] flex-none text-2xs font-head ${r.kind === "lesson" ? "text-pen" : "text-muted"}`}
                  >
                    {KIND[r.kind]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui font-head text-ink">{r.title}</span>
                    <span className="block truncate text-xs text-muted">{r.hint}</span>
                  </span>
                  {i === active ? <Icon name="enter" size={15} className="flex-none text-muted" /> : null}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="px-3 py-6 text-sm text-muted">
            Nothing for &ldquo;{q}&rdquo; yet. Try a shorter word, or <a href="/learn" className="link text-ink">look through the courses</a>.
          </p>
        )}
      </div>
    </dialog>
  );
}
