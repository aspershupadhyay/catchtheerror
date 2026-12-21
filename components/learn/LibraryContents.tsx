"use client";

import Link from "@/components/SmartLink";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Facts from "@/components/learn/Facts";
import Switch from "@/components/learn/Switch";
import TocCard from "@/components/learn/TocCard";
import { PeekLayer, TocLine, usePeek, type Preview } from "@/components/learn/TocLine";
import type { TocRow } from "@/components/learn/CourseContents";

// The whole library as one table of contents: every course, part and lesson, in reading order, flowing through
// columns like the contents page of a book. It scales by getting longer, never by changing shape: 47 lessons or 470,
// the columns just fill further down. List shows the rows; Map shows every lesson as a card with its book, the same
// switch as on a course page.

export type LibPart = { n: number; title: string; rows: TocRow[] };
export type LibCourse = { n: number; slug: string; title: string; href: string; style: CSSProperties; written: number; total: number; parts: LibPart[];
  /** the course's book, shown in the hover preview for lessons that have no book of their own yet */
  book: ReactNode;
};

type View = "list" | "map";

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

  // what each row shows when you point at it
  const previews = new Map<string, Preview>();
  for (const c of courses)
    for (const p of c.parts)
      for (const r of p.rows)
        previews.set(r.key, { title: r.title, code: `Lesson ${r.code}`, art: r.cover ?? c.book, style: c.style });
  const { peek, card, show, bind } = usePeek();

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-mono text-xs">
        <Switch label="View" options={[["list", "List"], ["map", "Map"]] as const} value={view} onChange={pickView} />
      </div>

      <section aria-label="The library in numbers" className="mx-auto mt-8 max-w-[640px]">
        <Facts rows={facts} className="grid gap-x-14 sm:grid-cols-2" />
      </section>

      {shelf}

      <section aria-label="Every lesson" className="mt-9 columns-1 gap-12 md:columns-2 xl:columns-3" {...(cards ? {} : bind)}>
        {courses.map((c) =>
          c.parts.map((p, pi) => (
            <div key={`${c.slug}-${p.n}`} id={pi === 0 ? `course-${c.slug}` : undefined} className="break-inside-avoid scroll-mt-24 pb-5" style={c.style}>
              {pi === 0 ? (
                <div className="flex items-center gap-2.5 pb-3 pt-1.5">
                  <span aria-hidden="true" className="size-3.5 flex-none rounded-[4px] bg-tone-cover ring-[1.5px] ring-tone-edge ring-inset" />
                  <h2 className="head min-w-0 text-xl">
                    <Link href={c.href} className="no-underline hover:text-tone-deep dark:hover:text-tone-cover">
                      {c.title}
                    </Link>
                  </h2>
                  <span className="ml-auto flex-none whitespace-nowrap font-mono text-2xs uppercase tracking-[0.04em] text-muted">
                    {c.written} {c.written === 1 ? "lesson" : "lessons"}
                  </span>
                </div>
              ) : null}
              <h3 className="flex items-center gap-2.5 font-mono text-2xs font-medium uppercase leading-[18px] tracking-label text-ink-2">
                <span aria-hidden="true" className="size-2.5 flex-none rounded-[2.5px] bg-tone-vivid" />
                {p.n} · {p.title}
              </h3>
              <ol className={cards ? "mt-2.5 grid gap-2.5" : "mt-1"}>
                {p.rows.map((r) => {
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
                    <li key={r.key} data-row={r.key} className={`group relative py-[5px] pl-5 ${peek === r.key ? "z-[61]" : ""}`}>
                      <span
                        aria-hidden="true"
                        className="absolute left-[1.5px] top-[12px] size-[7px] rounded-[2px] border-[1.5px] border-faint transition-colors group-hover:border-tone-vivid"
                      />
                      {r.href ? (
                        <Link href={r.href} className="group block no-underline outline-offset-4">
                          <TocLine r={r} />
                        </Link>
                      ) : (
                        <TocLine r={r} />
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )),
        )}
      </section>
      <PeekLayer on={!cards && !!peek} card={card} show={!cards && show} preview={card ? previews.get(card.key) : undefined} />
    </>
  );
}
