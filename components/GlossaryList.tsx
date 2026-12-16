"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Term } from "@/lib/glossary";

type Row = Term & { lessonHref?: string; lessonTitle?: string };
const AREAS = ["All", "AI", "Web", "General"] as const;

// The glossary, A to Z, with a filter. Rendered in full on the server; the filter only narrows what's already there.
export default function GlossaryList({ terms }: { terms: Row[] }) {
  const [q, setQ] = useState("");
  const [area, setArea] = useState<(typeof AREAS)[number]>("All");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return terms.filter(
      (t) => (area === "All" || t.area === area) && (!s || `${t.term} ${t.also ?? ""} ${t.def}`.toLowerCase().includes(s)),
    );
  }, [q, area, terms]);
  const groups = useMemo(() => {
    const m = new Map<string, Row[]>();
    for (const t of shown) {
      const k = t.term[0].toUpperCase();
      m.set(k, [...(m.get(k) ?? []), t]);
    }
    return [...m.entries()];
  }, [shown]);

  return (
    <div>
      <div className="sticky top-header z-10 -mx-2 flex flex-wrap items-center gap-3 bg-desk/90 px-2 py-3 backdrop-blur-md">
        <label className="flex h-11 min-w-0 flex-1 basis-60 items-center gap-2 rounded-sm bg-sheet px-3 ring-1 ring-line-2 focus-within:ring-2 focus-within:ring-blue">
          <span className="sr-only">Filter terms</span>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="flex-none text-muted">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter: token, cache, DNS…"
            className="w-full min-w-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
          />
        </label>
        <div className="flex gap-1.5" role="group" aria-label="Area">
          {AREAS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
              className="h-9 rounded-full px-3.5 text-sm text-ink-2 ring-1 ring-line-2 transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-desk aria-pressed:ring-ink"
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} terms shown
      </p>
      {groups.length ? (
        <div className="mt-6 flex flex-col">
          {groups.map(([letter, rows]) => (
            <section key={letter} aria-labelledby={`l-${letter}`} className="grid gap-4 border-t border-line py-7 md:grid-cols-[5rem_minmax(0,1fr)]">
              <h2 id={`l-${letter}`} className="head text-[44px] leading-none text-faint">
                {letter}
              </h2>
              <dl className="flex flex-col gap-6">
                {rows.map((t) => (
                  <div key={t.id} id={t.id} className="grid gap-x-8 gap-y-1.5 md:grid-cols-[minmax(0,0.55fr)_minmax(0,1fr)]">
                    <dt>
                      <span className="block text-[19px] font-semibold tracking-snug text-ink">{t.term}</span>
                      {t.also ? <span className="mt-0.5 block text-sm text-muted">{t.also}</span> : null}
                      <span className="mt-1.5 flex h-5 w-fit items-center rounded-[5px] bg-sheet-2 px-1.5 font-mono text-[10px] uppercase tracking-label text-muted ring-1 ring-line">
                        {t.area}
                      </span>
                    </dt>
                    <dd className="text-[15.5px] leading-relaxed text-ink-2">
                      {t.def}
                      {t.lessonHref ? (
                        <Link href={t.lessonHref} className="link mt-1.5 block w-fit text-sm text-ink">
                          Learn it: {t.lessonTitle} →
                        </Link>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-10 text-ink-2">
          No term matches &ldquo;{q}&rdquo;. <button type="button" className="link" onClick={() => { setQ(""); setArea("All"); }}>Clear the filter</button>
        </p>
      )}
    </div>
  );
}
