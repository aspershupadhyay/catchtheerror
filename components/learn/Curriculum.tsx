"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/Logo";
import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import { Tick } from "@/components/site/Parts";
import Peek from "@/components/site/Peek";
import copy from "@/content/words.json";
import type { Rail, RailLesson } from "@/lib/rail";
import { NAV, SITE } from "@/lib/site";
import { fill } from "@/lib/words";

// The course down the left of a lesson: every part by its name, and the one you're in open, with its lessons. A tick is a lesson
// you've read and the red one is where you are. That's all there is to it: no bars, no counts, no lines. On a wide window it also
// holds the site's name and the way to the rest of the site, because a lesson has no menu bar of its own.

export default function Curriculum({ rail, current }: { rail: Rail; current: string }) {
  const done = useDone();
  const nav = useRef<HTMLElement>(null);
  const [all, setAll] = useState<RailLesson[][] | null>(null);
  const asked = useRef(false);
  const { course, parts } = rail;

  // on a short window, start the list where you are, without moving the page
  useEffect(() => {
    const here = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const box = nav.current;
    if (!here || !box) return;
    const at = here.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (at > box.clientHeight - 120) box.scrollTop = at - box.clientHeight * 0.45;
  }, [current]);

  // the other parts' lessons come the first time one is opened
  const fetchAll = () => {
    if (asked.current) return;
    asked.current = true;
    fetch(`${course.href}/contents.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setAll)
      .catch(() => (asked.current = false));
  };

  return (
    <div className="rail">
      <Link href="/" className="rail-logo" aria-label={`${SITE.name}, home`}>
        <Wordmark />
      </Link>
      <nav ref={nav} aria-label="Course">
        <Link href={course.href} className="up">
          {course.title}
        </Link>
        <Peek>
          {parts.map((p, i) => {
            const lessons = p.lessons ?? all?.[i];
            return (
              <details key={p.n} open={!!p.lessons} onToggle={(e) => e.currentTarget.open && !lessons && fetchAll()}>
                <summary>
                  <span>{p.n}.</span>
                  <b>{p.title}</b>
                </summary>
                <ul>
                  {lessons ? (
                    lessons.map((l) => {
                      const read = done.includes(l.slug);
                      return (
                        <li key={l.slug} data-read={read || undefined}>
                          {read ? <Tick /> : null}
                          {l.href ? (
                            <Link href={l.href} aria-current={l.slug === current ? "page" : undefined} data-peek={l.slug} data-name={l.title} data-n={l.minutes ? fill(copy.course.minutes, { n: l.minutes }) : ""}>
                              {l.short}
                            </Link>
                          ) : (
                            <span>{l.short}</span>
                          )}
                          {read ? <span className="sr-only">, {copy.course.read}</span> : null}
                        </li>
                      );
                    })
                  ) : (
                    <li>
                      <Link href={p.href}>{copy.lesson.part}</Link>
                    </li>
                  )}
                </ul>
              </details>
            );
          })}
        </Peek>
      </nav>
      <nav aria-label="Site" className="rail-site">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href}>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
