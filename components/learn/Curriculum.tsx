"use client";

import Link from "next/link";
import { useDone } from "@/components/learn/progress";
import { Tile, TileRow, type TileState } from "@/components/Tiles";

export type CurriculumEntry =
  | { kind: "lesson"; slug: string; short: string; code: string; minutes: number; href: string }
  | { kind: "soon"; title: string; code: string };
export type CurriculumModule = { n: number; title: string; entries: CurriculumEntry[] };

// The course down the side of every lesson: one tile per lesson. Finished lessons are solid, the one you're reading
// is the red tile, and lessons still being written are dashed.
export default function Curriculum({
  course,
  modules,
  current,
}: {
  course: { title: string; href: string };
  modules: CurriculumModule[];
  current: string;
}) {
  const done = useDone();
  const lessons = modules.flatMap((m) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e] : [])));
  const finished = lessons.filter((l) => done.includes(l.slug)).length;
  const state = (e: CurriculumEntry): TileState =>
    e.kind === "soon" ? "soon" : e.slug === current ? "here" : done.includes(e.slug) ? "done" : "open";

  return (
    <nav aria-label="Course">
      <Link href={course.href} className="block rounded-sm px-2.5 py-1 no-underline hover:bg-ink/[0.045]">
        <span className="label block">course</span>
        <span className="mt-0.5 block text-[14px] font-semibold leading-snug text-ink">{course.title}</span>
      </Link>
      <ol className="mt-5 flex flex-col gap-5">
        {modules.map((m) => (
          <li key={m.n}>
            <p className="flex items-baseline gap-2 px-2.5 text-[12.5px] font-semibold text-ink">
              <span className="font-mono text-2xs font-normal text-muted">{String(m.n).padStart(2, "0")}</span>
              {m.title}
            </p>
            <ol className="mt-1.5 flex flex-col">
              {m.entries.map((e) => {
                if (e.kind === "soon")
                  return (
                    <li key={e.code} className="flex items-center gap-2.5 px-2.5 py-[6px] text-[13px] leading-snug text-muted">
                      <Tile state="soon" className="w-3 flex-none text-faint" />
                      <span className="flex-1">{e.title}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-faint">soon</span>
                    </li>
                  );
                const here = e.slug === current;
                const isDone = done.includes(e.slug);
                return (
                  <li key={e.slug}>
                    <Link
                      href={e.href}
                      aria-current={here ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-sm px-2.5 py-[7px] text-[13.5px] leading-snug no-underline transition-colors ${
                        here ? "bg-sheet font-medium text-ink shadow-paper ring-1 ring-line" : "text-ink-2 hover:bg-ink/[0.045] hover:text-ink"
                      }`}
                    >
                      <Tile state={state(e)} className="w-3 flex-none text-ink" />
                      <span className="flex-1">{e.short}</span>
                      <span className="font-mono text-[10.5px] text-muted">{e.minutes}′</span>
                      {isDone ? <span className="sr-only"> (done)</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-md bg-sheet-2/70 p-3.5 ring-1 ring-line">
        <p className="flex items-baseline justify-between text-[13px] text-ink-2">
          <span>
            <strong className="text-ink">
              {finished} of {lessons.length}
            </strong>{" "}
            lessons done
          </span>
          <span className="font-mono text-2xs text-muted">{lessons.length ? Math.round((finished / lessons.length) * 100) : 0}%</span>
        </p>
        <TileRow
          states={modules.flatMap((m) => m.entries.map(state))}
          className="mt-3 text-[11px] text-ink"
          tile="w-[1em]"
        />
        <p className="mt-3 text-[11.5px] leading-snug text-muted">Saved in this browser only. No account needed.</p>
      </div>
    </nav>
  );
}
