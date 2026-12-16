"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Facts from "@/components/learn/Facts";
import Switch from "@/components/learn/Switch";
import TocCard from "@/components/learn/TocCard";
import type { TocRow } from "@/components/learn/CourseContents";

// The whole library as one table of contents: every course, part and lesson, in reading order, flowing through
// columns like the contents page of a book. It scales by getting longer, never by changing shape: 47 lessons or 470,
// the columns just fill further down. List shows the rows; Map shows every lesson as a card with its book, the same
// switch as on a course page.

export type LibPart = { n: number; title: string; rows: TocRow[] };
export type LibCourse = { n: number; slug: string; title: string; href: string; style: CSSProperties; written: number; total: number; parts: LibPart[] };

type View = "list" | "map";
const pad = (n: number) => String(n).padStart(2, "0");

export default function LibraryContents({
  courses,
  shelf,
  facts,
}: {
  courses: LibCourse[];
  shelf: ReactNode;
  facts: [string, string][];
}) {
  const [view, setView] = useState<View>("list");
  // #map opens the map, so it can be linked to
  useEffect(() => {
    if (window.location.hash === "#map") setView("map");
  }, []);
  const pickView = (v: View) => {
    setView(v);
    history.replaceState(null, "", v === "map" ? "#map" : window.location.pathname);
  };
  const cards = view === "map";

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-mono text-xs">
        <Switch label="View" options={[["list", "List"], ["map", "Map"]] as const} value={view} onChange={pickView} />
      </div>

      <section aria-label="The library in numbers" className="mx-auto mt-8 max-w-[640px]">
        <Facts rows={facts} className="grid gap-x-14 sm:grid-cols-2" />
      </section>

      {shelf}

      <section aria-label="Every lesson" className="mt-9 columns-1 gap-14 md:columns-2 lg:columns-3">
        {courses.map((c) =>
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
                    <Link href={c.href} className="no-underline hover:text-tone-deep dark:hover:text-tone-cover">
                      {c.title}
                    </Link>
                  </h2>
                </div>
              ) : null}
              <h3 className="flex items-center gap-2 font-mono text-2xs font-medium uppercase leading-[18px] tracking-label text-ink-2">
                <span aria-hidden="true" className="size-[7px] rounded-[2px] bg-tone-edge" />
                {p.n} · {p.title}
              </h3>
              <ol className={cards ? "mt-2.5 grid gap-2.5" : "mt-1"}>
                {p.rows.map((r) => {
                  const meta = r.minutes ? `${r.minutes} min` : "Planned";
                  const line = (
                    <span className="flex items-end gap-2">
                      <span className={`min-w-0 text-sm leading-[21px] transition-colors group-hover:text-tone-deep dark:group-hover:text-tone-cover ${r.href ? "font-medium text-ink" : "text-ink-2"}`}>
                        <span className="mr-[7px] font-mono text-2xs font-normal text-muted">{r.code}</span>
                        {r.title}
                      </span>
                      <span aria-hidden="true" className={`mb-1.5 min-w-4 flex-1 border-b-[1.5px] border-dotted ${r.href ? "border-muted/60" : "border-faint"}`} />
                      <span className={`flex-none font-mono text-2xs uppercase leading-[21px] tracking-[0.04em] ${r.href ? "text-ink" : "text-muted"}`}>{meta}</span>
                    </span>
                  );
                  if (cards)
                    return (
                      <li key={r.key} className="group">
                        {r.href ? (
                          <Link href={r.href} className="block no-underline">
                            <TocCard r={r} small />
                          </Link>
                        ) : (
                          <TocCard r={r} small />
                        )}
                      </li>
                    );
                  return (
                    <li key={r.key} className="group relative py-1 pl-5">
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-[11px] size-2.5 rounded-[2.5px] ${r.href ? "bg-tone-deep dark:bg-tone-cover" : "border-[1.5px] border-dashed border-faint"}`}
                      />
                      {r.href ? (
                        <Link href={r.href} className="block no-underline">
                          {line}
                        </Link>
                      ) : (
                        line
                      )}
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
