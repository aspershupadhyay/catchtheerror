"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useDone } from "@/components/learn/progress";

export type CurriculumEntry =
  | { kind: "lesson"; slug: string; short: string; code: string; minutes: number; href: string }
  | { kind: "soon"; title: string; code: string };
export type CurriculumModule = { n: number; title: string; entries: CurriculumEntry[] };
export type CurriculumCourse = { title: string; href: string; written: number; total: number; minutes: number; cover: ReactNode };

// The course beside every lesson: the same tree as the course page, in miniature. A line drops from the book, each
// part hangs from it, and every lesson is a row on the rail. The line is lit in the course's colour from the book down
// to the lesson you're reading. Lessons you've finished have a solid marker; unread ones an outline; planned ones a
// dashed one. Needs the course's tone set on a parent (toneVars).

const ON = "bg-tone-vivid";
const OFF = "bg-line-2";

function Rail({ lit, className }: { lit: boolean; className: string }) {
  return <span aria-hidden="true" className={`absolute left-[11px] w-0.5 ${lit ? ON : OFF} ${className}`} />;
}

export default function Curriculum({ course, modules, current }: { course: CurriculumCourse; modules: CurriculumModule[]; current: string }) {
  const done = useDone();
  const lessons = modules.flatMap((m) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e] : [])));
  const finished = lessons.filter((l) => done.includes(l.slug)).length;

  let cp = -1;
  let ci = -1;
  modules.forEach((m, k) =>
    m.entries.forEach((e, i) => {
      if (e.kind === "lesson" && e.slug === current) {
        cp = k;
        ci = i;
      }
    }),
  );

  return (
    <nav aria-label="Course">
      <Link href={course.href} className="group flex items-center gap-3 no-underline">
        <span className="w-[46px] flex-none -rotate-3 drop-shadow-[0_6px_8px_rgb(30_24_16/0.18)] transition-transform duration-300 group-hover:rotate-0">{course.cover}</span>
        <span className="min-w-0">
          <span className="block text-ui font-medium leading-tight text-ink group-hover:text-tone-deep dark:group-hover:text-tone-cover">{course.title}</span>
          <span className="mt-1 block font-mono text-2xs uppercase tracking-[0.04em] text-muted">
            {course.written} {course.written === 1 ? "lesson" : "lessons"} · {course.minutes} min
          </span>
        </span>
      </Link>
      <span aria-hidden="true" className={`ml-[22px] mt-3.5 block h-4 w-0.5 ${cp >= 0 ? ON : OFF}`} />

      <ol className="ml-[11px]">
        {modules.map((m, k) => {
          const last = k === modules.length - 1;
          const allPlanned = m.entries.every((e) => e.kind === "soon");
          return (
            <li key={m.n} className="relative">
              <div className="relative pb-1.5 pl-[34px] pt-3.5">
                <Rail lit={k <= cp} className={last && allPlanned ? "top-0 h-6" : "inset-y-0"} />
                <span
                  aria-hidden="true"
                  className="absolute left-0.5 top-[13px] grid size-5 place-items-center rounded-[5px] bg-ink font-mono text-2xs leading-none text-desk"
                >
                  {m.n}
                </span>
                <p className="font-mono text-2xs font-medium uppercase leading-[22px] tracking-label text-ink">{m.title}</p>
                {allPlanned ? <p className="font-mono text-2xs text-muted">{m.entries.length} lessons, all planned</p> : null}
              </div>
              {allPlanned ? null : (
                <ol className="text-sm leading-5">
                  {m.entries.map((e, i) => {
                    const here = e.kind === "lesson" && e.slug === current;
                    const before = k < cp || (k === cp && i <= ci);
                    const tail = (k < cp || (k === cp && i < ci)) && !(last && i === m.entries.length - 1);
                    const isDone = e.kind === "lesson" && done.includes(e.slug);
                    const marker = here
                      ? "rotate-[14deg] bg-tone-vivid"
                      : e.kind === "soon"
                        ? "border-[1.5px] border-dashed border-faint"
                        : isDone
                          ? "bg-tone-deep dark:bg-tone-cover"
                          : "border-[1.5px] border-ink-2";
                    return (
                      <li key={e.code} className="relative py-1.5 pl-[34px]">
                        <Rail lit={before} className="top-0 h-[16px]" />
                        {!(last && i === m.entries.length - 1) ? <Rail lit={tail} className="bottom-0 top-[16px]" /> : null}
                        <span aria-hidden="true" className={`absolute left-3 top-[15px] h-0.5 w-2.5 ${here ? ON : OFF}`} />
                        <span aria-hidden="true" className={`absolute left-[22px] top-[11px] size-2.5 rounded-[2.5px] ${marker}`} />
                        {e.kind === "soon" ? (
                          <span className="ml-2 flex gap-2 px-2 py-1 text-muted">
                            <span className="min-w-0">{e.title}</span>
                            <span className="ml-auto flex-none font-mono text-2xs">soon</span>
                          </span>
                        ) : (
                          <Link
                            href={e.href}
                            aria-current={here ? "page" : undefined}
                            className={`ml-2 flex gap-2 rounded-lg px-2 py-1 no-underline transition-colors ${
                              here ? "bg-tone-card font-medium text-tone-ink ring-1 ring-tone-edge ring-inset" : "text-ink hover:bg-ink/[0.045]"
                            }`}
                          >
                            <span className="min-w-0">{e.short}</span>
                            <span className="ml-auto flex-none font-mono text-2xs font-normal opacity-75">{e.minutes} min</span>
                            {isDone ? <span className="sr-only"> (done)</span> : null}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>

      <dl className="mt-6 font-mono text-2xs uppercase tracking-[0.06em]">
        {[
          ["You've read", `${finished} / ${lessons.length}`],
          ["Saved in", "this browser"],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-2 py-1">
            <dt className="text-muted">{k}</dt>
            <span aria-hidden="true" className="min-w-4 flex-1 border-b-[1.5px] border-dotted border-faint" />
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </nav>
  );
}
