"use client";

import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import copy from "@/content/words.json";
import { fill, two } from "@/lib/words";
import type { BorrowedLesson, PlanLesson } from "@/lib/plan";

/** A part's lessons as a contents list: 03.01, name, dotted line, minutes. A tick stands in for the minutes once you've read one,
    and a lesson that lives in another course says which. */
export default function LessonRows({ lessons, part }: { lessons: (PlanLesson | BorrowedLesson)[]; /** the part's number: 03 */ part: string }) {
  const done = useDone();
  const t = copy.course;
  return (
    <ol className="toc-rows">
      {lessons.map((l, i) => {
        const read = !!l.slug && done.includes(l.slug);
        const n = `${part}.${two(i + 1)}`;
        return (
          <li key={l.title} data-read={read || undefined} data-soon={l.href ? undefined : ""}>
            <i>{n}</i>
            {l.href ? (
              <Link href={l.href} data-peek={l.slug} data-name={l.title} data-n={fill(t.lesson, { n })}>
                {l.title}
              </Link>
            ) : (
              <span>{l.title}</span>
            )}
            <b aria-hidden="true" />
            <em>
              {read ? (
                <>
                  <Tick />
                  <span className="sr-only">{t.read}</span>
                </>
              ) : l.minutes ? (
                "course" in l ? fill(t.from, { course: l.course, minutes: l.minutes }) : fill(t.minutes, { n: l.minutes })
              ) : (
                t.planned
              )}
            </em>
          </li>
        );
      })}
    </ol>
  );
}

/** a tick somebody made with a pen */
export const Tick = () => (
  <svg className="tick" viewBox="0 0 20 16" aria-hidden="true">
    <path d="M2.2 8.6C4 10 5.6 11.8 7.3 14 9.6 9.4 13 5 18 1.8M2.6 8.9c1.6 1 3.4 2.9 4.7 4.8C9.8 9 13.2 5.2 17.6 2.2" />
  </svg>
);
