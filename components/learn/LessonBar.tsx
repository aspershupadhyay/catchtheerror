"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { setDone, useDone } from "@/components/learn/progress";

type Ref = { href: string; short: string; code: string } | null;
/** one tile per lesson in the course, in order: a written lesson's slug, or null for a planned one */
export type BarTile = { key: string; slug: string | null };

// The bar that stays with you while you read: where you are, the course as a row of tiles (yours turned and lit in
// the course's colour, finished ones solid), and the way forward. How far through the lesson you are is the line under
// the menu bar. Needs the course's tone on a parent.
export default function LessonBar({ slug, course, code, short, tiles, next }: { slug: string; course: string; code: string; short: string; tiles: BarTile[]; next: Ref }) {
  const doneList = useDone();
  const done = doneList.includes(slug);
  const written = tiles.filter((t) => t.slug);
  const read = written.filter((t) => doneList.includes(t.slug!)).length;
  const finish = () => {
    if (!done) setDone(slug, true);
  };

  return (
    <nav aria-label="Lesson" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-desk/90 backdrop-blur-md backdrop-saturate-150">
      <div className="wrap-app app-grid flex h-16 items-center gap-3 lg:grid lg:gap-y-0 lg:[column-gap:2.5rem] xl:[column-gap:4rem]">
        <Link href={course} className="hidden min-w-0 items-center gap-2 text-sm text-ink-2 no-underline hover:text-ink lg:flex">
          <Icon name="prev" size={14} className="flex-none text-muted" />
          <span className="truncate">Course contents</span>
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <p className="hidden min-w-0 items-baseline gap-2 truncate text-sm sm:flex">
            <span className="font-mono text-2xs uppercase text-muted">{code}</span>
            <span className="truncate font-medium text-ink">{short}</span>
          </p>
          <span aria-hidden="true" className="flex flex-none items-center gap-1">
            {tiles.map((t) => {
              const here = t.slug === slug;
              const cls = here
                ? "rotate-[14deg] bg-tone-vivid"
                : !t.slug
                  ? "border-[1.5px] border-dashed border-faint"
                  : doneList.includes(t.slug)
                    ? "bg-tone-deep dark:bg-tone-cover"
                    : "border-[1.5px] border-ink-2";
              return <i key={t.key} className={`size-[9px] rounded-[2px] sm:size-2.5 sm:rounded-[2.5px] ${cls}`} />;
            })}
          </span>
          <span className="flex-none font-mono text-2xs text-muted">
            {read} / {written.length} read
          </span>

          <span className="ml-auto flex flex-none items-center gap-2">
            <button
              type="button"
              aria-pressed={done}
              onClick={() => setDone(slug, !done)}
              className={`inline-flex h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-medium ring-1 transition-colors sm:h-10 ${
                done ? "bg-tone-card text-tone-ink ring-tone-edge" : "bg-sheet text-ink ring-line-2 hover:ring-ink"
              }`}
            >
              <Icon name="check" size={15} />
              <span className="hidden sm:inline">{done ? "Read" : "Mark as read"}</span>
              <span className="sr-only sm:hidden">{done ? "Read" : "Mark as read"}</span>
            </button>
            <Link href={next ? next.href : course} className="btn btn-sm btn-ink h-11 sm:h-10" onClick={finish}>
              {next ? (
                <>
                  <span className="sm:hidden">Next</span>
                  <span className="hidden sm:inline">Next lesson</span>
                  <Icon name="arrow" size={14} />
                </>
              ) : (
                <>
                  Finish <Icon name="check" size={14} />
                </>
              )}
            </Link>
          </span>
        </div>
      </div>
    </nav>
  );
}
