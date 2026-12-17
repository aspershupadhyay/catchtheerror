"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDone } from "@/components/learn/progress";

type Figure = { light: string; dark: string } | null;
export type CurriculumEntry =
  | { kind: "lesson"; slug: string; short: string; code: string; minutes: number; href: string; figure?: Figure }
  | { kind: "soon"; title: string; code: string };
export type CurriculumModule = { n: number; title: string; entries: CurriculumEntry[] };
export type CurriculumCourse = { title: string; href: string; written: number; total: number; minutes: number };
type Lesson = Extract<CurriculumEntry, { kind: "lesson" }>;

// The course beside every lesson, set like the contents page at the front of a book, in three steps of size: the
// course's name, then each part (both in the reader's serif), then the part's lessons in its mono, every title running
// along a dotted line to its minutes. Lessons you've finished swap their minutes for a tick; the one you're reading is
// in the course's colour. Once the lesson's own path has scrolled off the page, the name turns into that path (the
// course / the part), shown by the reader's .far class.
//
// Rest on a lesson for a moment and its preview card comes up, with its drawing; the rest of the rail blurs behind it.
// Moving straight on to another lesson swaps the card at once; leave the lessons and the next one waits again.

const pad = (n: number) => String(n).padStart(2, "0");
const WAIT = 950; // ms resting on a lesson before its card comes up
const GRACE = 300; // ms between lessons that still count as moving straight on

export default function Curriculum({ course, modules, current }: { course: CurriculumCourse; modules: CurriculumModule[]; current: string }) {
  const done = useDone();
  const lessons = modules.flatMap((m) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e] : [])));
  const finished = lessons.filter((l) => done.includes(l.slug)).length;
  const part = modules.find((m) => m.entries.some((e) => e.kind === "lesson" && e.slug === current));

  /* ---------- the preview card ---------- */
  const nav = useRef<HTMLElement>(null);
  const [peek, setPeek] = useState<{ lesson: Lesson; left: number; top: number } | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const wait = useRef(0);
  const cool = useRef(0);
  const warm = useRef(false);

  const show = useCallback((l: Lesson, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    warm.current = true;
    setHot(l.slug);
    setPeek({ lesson: l, left: Math.min(innerWidth - 316, r.right + 16), top: Math.max(12, Math.min(innerHeight - 172, r.top + r.height / 2 - 80)) });
  }, []);
  const hide = useCallback(() => {
    setPeek(null);
    setHot(null);
  }, []);
  const enter = (l: Lesson) => (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || !matchMedia("(min-width:640px)").matches) return;
    clearTimeout(wait.current);
    clearTimeout(cool.current);
    const el = e.currentTarget;
    if (warm.current) show(l, el);
    else wait.current = window.setTimeout(() => show(l, el), WAIT);
  };
  const leave = () => {
    clearTimeout(wait.current);
    hide();
    // a moment to reach the next lesson; after that, the next card waits again
    cool.current = window.setTimeout(() => (warm.current = false), GRACE);
  };
  useEffect(() => {
    const rd = nav.current?.closest(".rd");
    rd?.classList.toggle("peek", !!peek);
  }, [peek]);
  useEffect(
    () => () => {
      clearTimeout(wait.current);
      clearTimeout(cool.current);
      nav.current?.closest(".rd")?.classList.remove("peek");
    },
    [],
  );

  return (
    <nav ref={nav} aria-label="Course" className="rd-course">
      <div className="head">
        <div className="lede">
          <Link href={course.href} className="title">
            {course.title}
          </Link>
          <p className="facts">
            {finished} of {lessons.length} read <i>·</i> {course.minutes} min
          </p>
        </div>
        {part ? (
          <p className="path" aria-hidden="true">
            <Link href={course.href} tabIndex={-1}>
              {course.title}
            </Link>{" "}
            <i>/</i> <span>{part.title}</span>
          </p>
        ) : null}
      </div>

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
                    <Link
                      href={e.href}
                      aria-current={here ? "page" : undefined}
                      className={hot === e.slug ? "hot" : undefined}
                      onPointerEnter={enter(e)}
                      onPointerLeave={leave}
                      onClick={() => {
                        clearTimeout(wait.current);
                        hide();
                      }}
                    >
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

      {peek ? (
        <div key={peek.lesson.slug} className="rd-card" aria-hidden="true" style={{ left: peek.left, top: peek.top }}>
          <div className="rd-cover">
            <b>{peek.lesson.short}</b>
            <div>
              {peek.lesson.figure ? (
                <>
                  <img className="ink-light" src={peek.lesson.figure.light} alt="" width={372} height={210} decoding="async" />
                  <img className="ink-dark" src={peek.lesson.figure.dark} alt="" width={372} height={210} decoding="async" />
                </>
              ) : null}
            </div>
            <p>
              <span>Lesson {peek.lesson.code}</span>
              <i>⌑ {course.title}</i>
            </p>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
