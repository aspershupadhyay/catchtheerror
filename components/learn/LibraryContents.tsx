"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import Facts from "@/components/learn/Facts";
import Switch from "@/components/learn/Switch";
import type { TocRow } from "@/components/learn/CourseContents";

// The whole library as one table of contents: every course, part and lesson, in reading order, flowing through
// columns like the contents page of a book. It scales by getting longer, never by changing shape: 47 lessons or 470,
// the columns just fill further down. Two switches change what you see, not how it's sorted: Titles or Questions,
// and All, Written or Planned.

export type LibPart = { n: number; title: string; rows: TocRow[] };
export type LibCourse = { n: number; slug: string; title: string; href: string; style: CSSProperties; written: number; total: number; parts: LibPart[] };

type Lens = "titles" | "questions";
type Filter = "all" | "written" | "planned";
const pad = (n: number) => String(n).padStart(2, "0");

export default function LibraryContents({
  courses,
  shelf,
  facts,
}: {
  courses: LibCourse[];
  shelf: ReactNode;
  /** the library's facts; "Showing" is added here, since it follows the filter */
  facts: [string, string][];
}) {
  const [lens, setLens] = useState<Lens>("titles");
  const [filter, setFilter] = useState<Filter>("all");
  const [hover, setHover] = useState<string | null>(null);
  const qs = lens === "questions";
  const total = courses.reduce((s, c) => s + c.total, 0);

  const shown = courses
    .map((c) => ({
      ...c,
      parts: c.parts
        .map((p) => ({ ...p, rows: p.rows.filter((r) => filter === "all" || (filter === "written") === !!r.href) }))
        .filter((p) => p.rows.length),
    }))
    .filter((c) => c.parts.length);
  const count = shown.reduce((s, c) => s + c.parts.reduce((t, p) => t + p.rows.length, 0), 0);
  const rows: [string, string][] = [...facts.slice(0, 4), ["Showing", `${count} / ${total}`], ...facts.slice(4)];

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-mono text-xs">
        <Switch label="Show lessons by" options={[["titles", "Titles"], ["questions", "Questions"]] as const} value={lens} onChange={setLens} />
        <span aria-hidden="true" className="hidden h-3.5 w-px bg-line-2 sm:block" />
        <Switch label="Filter lessons" options={[["all", "All"], ["written", "Written"], ["planned", "Planned"]] as const} value={filter} onChange={setFilter} />
      </div>

      <section aria-label="The library in numbers" className="mx-auto mt-8 max-w-[640px]">
        <Facts rows={rows} className="grid gap-x-14 sm:grid-cols-2" />
      </section>

      {shelf}

      <section aria-label="Every lesson" aria-live="polite" onMouseLeave={() => setHover(null)} className="mt-9 columns-1 gap-14 md:columns-2 lg:columns-3">
        {shown.map((c) =>
          c.parts.map((p, pi) => (
            <div key={`${c.slug}-${p.n}`} id={pi === 0 ? `course-${c.slug}` : undefined} className="break-inside-avoid scroll-mt-24 pb-5" style={c.style}>
              {pi === 0 ? (
                <div className="pb-3 pt-1.5">
                  <p className="flex items-center gap-2.5 font-mono text-2xs uppercase tracking-label text-muted">
                    <span aria-hidden="true" className="size-3.5 rounded-[4px] bg-tone-cover ring-[1.5px] ring-tone-edge ring-inset" />
                    Course {pad(c.n)}
                    <span className="ml-auto tracking-[0.04em]">
                      {c.written} / {c.total} written
                    </span>
                  </p>
                  <h2 className="head mt-1.5 text-xl">
                    <Link href={c.href} className="no-underline hover:text-pen">
                      {c.title}
                    </Link>
                  </h2>
                </div>
              ) : null}
              <h3 className="flex items-center gap-2 font-mono text-2xs font-medium uppercase leading-[18px] tracking-label text-ink-2">
                <span aria-hidden="true" className="size-[7px] rounded-[2px] bg-tone-edge" />
                {p.n} · {p.title}
              </h3>
              <ol className="mt-1">
                {p.rows.map((r) => {
                  const key = `${c.slug}/${r.key}`;
                  const active = hover === key;
                  const enter = () => setHover(key);
                  const meta = r.minutes ? `${r.minutes} min` : "Planned";
                  const line = (
                    <span className="flex items-end gap-2">
                      <span className={`min-w-0 text-sm leading-[21px] transition-colors group-hover:text-pen ${r.href ? "font-medium text-ink" : "text-ink-2"}`}>
                        <span className="mr-[7px] font-mono text-2xs font-normal text-muted">{r.code}</span>
                        {qs ? r.question : r.title}
                      </span>
                      <span aria-hidden="true" className={`mb-1.5 min-w-4 flex-1 border-b-[1.5px] border-dotted ${r.href ? "border-muted/60" : "border-faint"}`} />
                      <span className={`flex-none font-mono text-2xs uppercase leading-[21px] tracking-[0.04em] ${r.href ? "text-ink" : "text-muted"}`}>{meta}</span>
                    </span>
                  );
                  return (
                    <li key={r.key} className="group relative py-1 pl-5" onMouseEnter={enter}>
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-[11px] size-2.5 rounded-[2.5px] ${r.href ? "bg-tone-deep dark:bg-tone-cover" : "border-[1.5px] border-dashed border-faint"}`}
                      />
                      {r.href ? (
                        <Link href={r.href} onFocus={enter} className="block no-underline">
                          {line}
                        </Link>
                      ) : (
                        <button type="button" aria-expanded={active} onFocus={enter} onClick={() => setHover(active ? null : key)} className="block w-full cursor-pointer text-left">
                          {line}
                        </button>
                      )}
                      {active ? (
                        <p className="mb-0.5 mt-1 rounded-md bg-tone-card px-2.5 py-1.5 text-code leading-[18px] text-tone-ink">
                          <span className="mr-1.5 font-mono text-2xs uppercase tracking-label">{qs ? "Lesson" : r.href ? "Answers" : "Will answer"}</span>
                          {qs ? r.title : r.question}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </div>
          )),
        )}
      </section>
    </>
  );
}
