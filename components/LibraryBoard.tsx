import Link from "next/link";
import { Tile, tone } from "@/components/Tiles";
import { COURSES } from "@/lib/courses";

// The whole library as a map: one row per course, a group of tiles per module, one tile per lesson. Open lessons are
// solid in their course's colour and link to the lesson; planned ones are dashed and say what they'll answer. The red
// tile is where we suggest you start. It's the roadmap and the table of contents in one picture.
export default function LibraryBoard({ start, className = "" }: { start: string; className?: string }) {
  const open = COURSES.reduce((s, c) => s + c.lessons.length, 0);
  const all = COURSES.reduce((s, c) => s + c.total, 0);
  return (
    <div className={`rounded-xl bg-sheet p-5 shadow-paper ring-1 ring-line sm:p-8 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label">the map · one tile per lesson</p>
        <p className="font-mono text-2xs text-muted">
          {open} open · {all - open} being written
        </p>
      </div>
      <ol className="mt-7 flex flex-col divide-y divide-line">
        {COURSES.map((c, ci) => (
          <li key={c.slug} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[13rem_minmax(0,1fr)] md:items-center md:gap-6" style={tone(c.tone)}>
            <Link href={c.href} className="group flex items-center gap-3 no-underline">
              <span className="tone-field grid size-9 flex-none place-items-center rounded-[22%] font-mono text-[11px]">{String(ci + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold leading-tight text-ink group-hover:underline">{c.title}</span>
                <span className="font-mono text-2xs text-muted">
                  {c.status === "live" ? `${c.lessons.length} of ${c.total} open` : "being written"}
                </span>
              </span>
            </Link>
            <span className="flex flex-wrap gap-x-5 gap-y-3">
              {c.modules.map((m) => (
                <span key={m.n} className="flex flex-col gap-1.5">
                  <span className="max-w-[11rem] truncate font-mono text-[10px] uppercase tracking-label text-muted">{m.title}</span>
                  <span className="flex gap-1.5">
                    {m.entries.map((e) =>
                      e.kind === "lesson" ? (
                        <Link
                          key={e.lesson.slug}
                          href={e.lesson.href}
                          title={`${e.lesson.code} · ${e.lesson.title}`}
                          aria-label={`${c.title}, lesson ${e.lesson.code}: ${e.lesson.title}`}
                          className={`block size-7 rounded-[22%] transition-transform duration-500 ease-spring hover:-translate-y-1 sm:size-8 ${
                            e.lesson.href === start
                              ? "rotate-[14deg] bg-red shadow-[0_3px_0_rgb(0_0_0/0.12)] hover:rotate-0"
                              : "bg-[var(--tone)] ring-1 ring-black/10 ring-inset hover:ring-black/25"
                          }`}
                        />
                      ) : (
                        <span key={e.planned.code} title={`${e.planned.code} · ${e.planned.title} (being written)`}>
                          <Tile state="soon" className="size-7 text-line-2 opacity-100! sm:size-8" />
                        </span>
                      ),
                    )}
                  </span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <i className="size-3 rounded-[3px] bg-butter ring-1 ring-black/10 ring-inset" /> open, free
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
