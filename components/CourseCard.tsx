import Link from "@/components/SmartLink";
import { Icon } from "@/components/Icon";
import { CourseCover, TileRow, type TileState } from "@/components/Tiles";
import { toneVars } from "@/lib/color";
import { COURSES, LESSONS, type Course } from "@/lib/courses";

// A course on the shelf: a card in the course's own colour (the light "card" shade, a deep one in dark mode) holding
// its book, then what you'll be able to do, the size of the course, and one clear way in. Every colour here comes
// from the course's hue through the formula in lib/color.ts, so the card, the book and the ink always agree.

export default function CourseCard({ course: c, n, headingLevel = 3, priority = false }: { course: Course; n: number; headingLevel?: 2 | 3; priority?: boolean }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <Link
      href={c.href}
      style={toneVars(c.tone)}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-tone-card p-3.5 text-tone-ink no-underline ring-1 ring-black/[0.04] transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift sm:p-6 dark:ring-white/[0.06]"
    >
      <span className="flex items-start justify-between font-mono text-2xs uppercase tracking-label opacity-75">
        <span>course {String(n).padStart(2, "0")}</span>
        <span className="hidden sm:inline">{c.minutes} min</span>
      </span>
      <span className="mt-3 block w-[74%] max-w-[230px] sm:mt-4 sm:w-[58%]">
        <CourseCover
          course={c}
          priority={priority}
          className="w-full drop-shadow-[0_16px_18px_rgb(30_24_16/0.26)] transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-2"
        />
      </span>
      <H className="mt-4 sm:mt-6 text-base font-medium leading-tight tracking-snug sm:mt-2.5 sm:text-xl">{c.title}</H>
      <p className="mt-3 w-fit rounded-full bg-black/[0.07] px-2 py-1 font-mono text-2xs uppercase tracking-[0.04em] sm:mt-5 sm:px-2.5 sm:tracking-label dark:bg-white/[0.08]">
        <span className="hidden sm:inline">
          {c.modules.length} {c.modules.length === 1 ? "part" : "parts"} ·{" "}
        </span>
        {c.lessons.length} {c.lessons.length === 1 ? "lesson" : "lessons"}
      </p>
      <span className="mt-auto block pt-4 sm:pt-6">
        <span className="flex items-center justify-between border-t border-current/10 pt-3 text-sm font-medium sm:pt-4 sm:text-ui">
          <span>
            Start<span className="hidden sm:inline"> the course</span>
          </span>
          <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

/** The sixth shelf slot: the whole library as tiles, one per lesson, with a way to the map. */
export function MapCard({ href = "/#map" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-xl bg-sheet p-5 text-ink no-underline ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift sm:p-6"
    >
      <span className="font-mono text-2xs uppercase tracking-label text-muted">the map</span>
      <span className="mt-6 grid gap-3">
        {COURSES.map((c) => {
          const states: TileState[] = c.lessons.map(() => "open");
          return (
            <span key={c.slug} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
              <span className="truncate font-mono text-2xs text-muted">{c.short}</span>
              <TileRow states={states} tile="w-2.5" className="text-ink" />
            </span>
          );
        })}
      </span>
      <span className="mt-6 text-xl font-medium leading-tight tracking-snug">Every lesson, at a glance</span>
      <span className="mt-2 text-sm text-ink-2">
        {LESSONS.length} lessons across {COURSES.length} courses, one tile each. New ones join as they're written.
      </span>
      <span className="mt-auto block pt-6">
        <span className="flex items-center justify-between border-t border-line pt-4 text-ui font-medium">
          See the whole map
          <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
