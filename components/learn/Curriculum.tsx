"use client";

import Link from "next/link";
import { useDone } from "@/components/learn/progress";

export type CurriculumEntry =
  | { kind: "lesson"; slug: string; short: string; code: string; minutes: number; href: string }
  | { kind: "soon"; title: string; code: string };
export type CurriculumModule = { n: number; title: string; entries: CurriculumEntry[] };
export type CurriculumCourse = { title: string; href: string; written: number; total: number; minutes: number };

// The course beside every lesson, set like the contents page at the front of a book: the course's name, how much of
// it you've read, then each part's number and name over its lessons, every title running along a dotted line to its
// minutes. Lessons you've finished swap their minutes for a tick; the one you're reading is in the course's colour.
// It speaks the lesson's voices (the reader's serif and mono, styles/reader.css), so the rail and the page are one.

const pad = (n: number) => String(n).padStart(2, "0");

export default function Curriculum({ course, modules, current }: { course: CurriculumCourse; modules: CurriculumModule[]; current: string }) {
  const done = useDone();
  const lessons = modules.flatMap((m) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e] : [])));
  const finished = lessons.filter((l) => done.includes(l.slug)).length;

  return (
    <nav aria-label="Course" className="rd-course">
      <Link href={course.href} className="title">
        {course.title}
      </Link>
      <p className="facts">
        {finished} of {lessons.length} read <i>·</i> {course.minutes} min
      </p>

      <ol className="parts">
        {modules.map((m) => (
          <li key={m.n}>
            <p className="part">
              <span>{pad(m.n)}</span>
              {m.title}
            </p>
            <ol>
              {m.entries.map((e) => {
                if (e.kind === "soon") return null;
                const here = e.slug === current;
                const read = done.includes(e.slug);
                return (
                  <li key={e.code}>
                    <Link href={e.href} aria-current={here ? "page" : undefined}>
                      {here ? (
                        <span aria-hidden="true" className="here">
                          ▸
                        </span>
                      ) : null}
                      <span className="name">{e.short}</span>
                      <span aria-hidden="true" className="lead" />
                      {read && !here ? (
                        <span className="end read">
                          <span aria-hidden="true">✓</span>
                          <span className="sr-only">read</span>
                        </span>
                      ) : (
                        <span className="end">{e.minutes} min</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
