import Link from "next/link";
import { Tile } from "@/components/Tiles";
import { tone } from "@/components/Tiles";
import { COURSES } from "@/lib/courses";

// The whole library at a glance, one tile per lesson, one row per course. Written lessons are solid tiles in their
// course's colour and link to the lesson; planned ones are dashed. The red tile is where we suggest you start.
export default function LibraryBoard({ start, className = "" }: { start: string; className?: string }) {
  return (
    <div className={`rounded-xl bg-sheet p-5 shadow-float ring-1 ring-line sm:p-7 ${className}`}>
      <div className="flex items-center justify-between">
        <p className="label">the library, one tile per lesson</p>
        <p className="hidden font-mono text-2xs text-muted sm:block">{COURSES.reduce((s, c) => s + c.lessons.length, 0)} open · {COURSES.reduce((s, c) => s + c.total - c.lessons.length, 0)} coming</p>
      </div>
      <ol className="mt-6 flex flex-col gap-4">
        {COURSES.map((c) => (
          <li key={c.slug} className="grid grid-cols-[3.6rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-3">
            <Link href={c.href} className="truncate text-[13px] font-semibold text-ink no-underline hover:underline">
              {c.short}
            </Link>
            <span className="flex flex-wrap gap-1 sm:gap-2" style={tone(c.tone)}>
              {c.modules.flatMap((m) =>
                m.entries.map((e) =>
                  e.kind === "lesson" ? (
                    <Link
                      key={e.lesson.slug}
                      href={e.lesson.href}
                      title={e.lesson.title}
                      aria-label={`${c.title}, lesson ${e.lesson.code}: ${e.lesson.title}`}
                      className={`group/t relative block size-[22px] rounded-[22%] min-[400px]:size-6 transition-transform duration-500 ease-spring hover:-translate-y-1 sm:size-9 ${
                        e.lesson.href === start ? "rotate-[14deg] bg-red shadow-[0_3px_0_rgb(0_0_0/0.12)] hover:rotate-0" : "bg-[var(--tone)] ring-1 ring-black/10 ring-inset"
                      }`}
                    />
                  ) : (
                    <Tile key={e.planned.code} state="soon" className="size-[22px] text-line-2 opacity-100! min-[400px]:size-6 sm:size-9" />
                  ),
                ),
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <i className="size-3 rounded-[3px] bg-sky ring-1 ring-black/10 ring-inset" /> open, free
        </span>
        <span className="inline-flex items-center gap-2">
          <Tile state="soon" className="w-3 text-line-2 opacity-100!" /> being written
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="size-3 rotate-[14deg] rounded-[3px] bg-red" /> start here
        </span>
      </div>
    </div>
  );
}
