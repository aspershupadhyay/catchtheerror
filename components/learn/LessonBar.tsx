"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { setDone, useDone } from "@/components/learn/progress";

type Ref = { href: string; short: string; code: string } | null;

// The bar that stays with you while you read: where you are in the course, how far through this lesson, and the
// way forward. Reading progress is a scroll listener on rAF, written to a CSS variable (no re-render per frame).
export default function LessonBar({ slug, course, code, short, position, total, prev, next }: {
  slug: string;
  course: string;
  code: string;
  short: string;
  position: number;
  total: number;
  prev: Ref;
  next: Ref;
}) {
  const done = useDone().includes(slug);
  const [bar, setBar] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!bar) return;
    const body = document.getElementById("lesson-body");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!body) return;
      const r = body.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      bar.style.setProperty("--read", String(p));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [bar]);

  const nav = "grid size-9 place-items-center rounded-full text-ink-2 ring-1 ring-line transition-colors hover:bg-sheet hover:text-ink";
  return (
    <nav
      aria-label="Lesson"
      ref={setBar}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-desk/90 backdrop-blur-md backdrop-saturate-150 [--read:0]"
    >
      <span
        className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-(--read) bg-red transition-transform duration-150 ease-linear"
        aria-hidden="true"
      />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-gutter">
        <Link href={course} className="hidden items-center gap-2 no-underline md:flex">
          <span className="label">course</span>
          <span className="font-mono text-xs text-ink">
            {position}/{total}
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2.5">
          {prev ? (
            <Link href={prev.href} className={nav} aria-label={`Previous: ${prev.short}`}>
              <Icon name="prev" size={16} />
            </Link>
          ) : (
            <span className={`${nav} opacity-35`} aria-hidden="true">
              <Icon name="prev" size={16} />
            </span>
          )}
          <p className="hidden min-w-0 truncate text-sm text-ink-2 sm:block">
            <span className="mr-1.5 font-mono text-2xs text-muted">{code}</span>
            {short}
          </p>
          {next ? (
            <Link href={next.href} className={nav} aria-label={`Next: ${next.short}`}>
              <Icon name="next" size={16} />
            </Link>
          ) : (
            <span className={`${nav} opacity-35`} aria-hidden="true">
              <Icon name="next" size={16} />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={done}
            onClick={() => setDone(slug, !done)}
            className={`inline-flex h-9 items-center gap-2 rounded-[7px] px-3 text-sm font-medium ring-1 transition-colors ${
              done ? "bg-green-wash text-green ring-green/35" : "text-ink-2 ring-line-2 hover:text-ink hover:ring-ink"
            }`}
          >
            <span
              className={`grid size-4 place-items-center rounded-[4px] ring-[1.5px] transition-[rotate,background-color] duration-500 ease-spring ${
                done ? "bg-green text-sheet ring-green" : "rotate-[14deg] ring-line-2"
              }`}
              aria-hidden="true"
            >
              {done ? <Icon name="check" size={11} /> : null}
            </span>
            {done ? "Done" : "Mark done"}
          </button>
          {next ? (
            <Link
              href={next.href}
              className="btn btn-sm btn-ink"
              onClick={() => {
                if (!done) setDone(slug, true);
              }}
            >
              Next <Icon name="arrow" size={14} />
            </Link>
          ) : (
            <Link
              href={course}
              className="btn btn-sm btn-ink"
              onClick={() => {
                if (!done) setDone(slug, true);
              }}
            >
              Finish <Icon name="check" size={14} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
