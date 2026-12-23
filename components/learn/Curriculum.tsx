"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import { Tick } from "@/components/site/Parts";
import Peek from "@/components/site/Peek";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";

// The course beside every lesson: only the part you're in. The way back to the whole course is over it and the next part is
// under it. A course can have 200 lessons, and a list of all of them beside the text is a wall, not a map.

export type Rail = {
  course: { title: string; href: string; parts: number };
  part: { title: string; href: string; lessons: { slug: string; short: string; title: string; href?: string; minutes?: number }[] };
  next?: { title: string; href: string };
};

export default function Curriculum({ rail, current }: { rail: Rail; current: string }) {
  const done = useDone();
  const nav = useRef<HTMLElement>(null);
  const t = copy.lesson;
  const { course, part, next } = rail;
  // on a short window, start the list where you are, without moving the page
  useEffect(() => {
    const here = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const box = nav.current?.closest<HTMLElement>(".rd-toc");
    if (!here || !box) return;
    const at = here.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (at > box.clientHeight - 80) box.scrollTop = at - box.clientHeight * 0.45;
  }, [current]);
  const read = part.lessons.filter((l) => done.includes(l.slug)).length;
  return (
    <nav ref={nav} aria-label="Course" className="rail">
      <Link href={course.href} className="up">
        {course.title}
      </Link>
      <Link href={part.href} className="part">
        {part.title}
      </Link>
      {/* how far you are through the part, as a line being gone over with a pen */}
      <p className="far">
        <span style={{ inlineSize: `${(read / part.lessons.length) * 100}%` }} aria-hidden="true" />
        <em>{fill(t.rail, { done: read, of: part.lessons.length })}</em>
      </p>
      <Peek>
        <ol>
        {part.lessons.map((l) => {
          const ticked = done.includes(l.slug);
          return (
            <li key={l.slug}>
              {l.href ? (
                <Link href={l.href} aria-current={l.slug === current ? "page" : undefined} data-peek={l.slug} data-name={l.title} data-n={l.minutes ? fill(copy.course.minutes, { n: l.minutes }) : ""}>
                  {l.short}
                </Link>
              ) : (
                <span>{l.short}</span>
              )}
              <b aria-hidden="true" />
              <em>
                {ticked ? (
                  <>
                    <Tick />
                    <span className="sr-only">{copy.course.read}</span>
                  </>
                ) : l.minutes ? (
                  l.minutes
                ) : (
                  ""
                )}
                {!ticked && l.minutes ? <span className="sr-only"> minutes</span> : null}
              </em>
            </li>
          );
        })}
      </ol>
      </Peek>
      {next ? (
        <Link href={next.href} className="after">
          <small>{t.after}</small>
          {next.title}
        </Link>
      ) : null}
    </nav>
  );
}
