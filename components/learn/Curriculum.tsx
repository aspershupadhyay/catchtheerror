"use client";

import { useLayoutEffect, useRef } from "react";
import { Wordmark } from "@/components/Logo";
import Link from "@/components/SmartLink";
import Peek from "@/components/site/Peek";
import copy from "@/content/words.json";
import type { Rail } from "@/lib/rail";
import { SITE } from "@/lib/site";
import { fill } from "@/lib/words";

// The course down the left of a lesson: the site's name, then every part with its lessons under it, and the one you're on in red.
// That's all of it. No course title, counts, ticks, minutes, lines, arrows or links to the rest of the site: the name is the way
// home, and the bar over the lesson is the way to the course.

/** how far the list was scrolled, so that it stands still when you go on to another lesson of the same course */
let last = { course: "", top: 0 };

export default function Curriculum({ rail, current }: { rail: Rail; current: string }) {
  const nav = useRef<HTMLElement>(null);

  // it opens where you are, with the page left alone
  useLayoutEffect(() => {
    const box = nav.current;
    const here = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!here || !box) return;
    if (last.course === rail.href) box.scrollTop = last.top;
    const at = here.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (at > box.clientHeight * 0.7 || at < 0) box.scrollTop += at - box.clientHeight * 0.38;
    return () => {
      last = { course: rail.href, top: box.scrollTop };
    };
  }, [current, rail.href]);

  return (
    <div className="rail">
      <Link href="/" className="rail-logo" aria-label={`${SITE.name}, home`}>
        <Wordmark />
      </Link>
      <nav ref={nav} aria-label="Course">
        <Peek>
          {rail.parts.map((p) => (
            <div key={p.n}>
              <p id={`part-${p.n}`}>
                {p.n}. {p.title}
              </p>
              <ul aria-labelledby={`part-${p.n}`}>
                {p.lessons.map((l) => (
                  <li key={l.slug ?? l.short}>
                    {l.slug ? (
                      <Link
                        href={`${rail.href}/${l.slug}`}
                        aria-current={l.slug === current ? "page" : undefined}
                        data-peek={l.slug}
                        data-name={l.name ?? l.short}
                        data-n={l.minutes ? fill(copy.course.minutes, { n: l.minutes }) : ""}
                      >
                        {l.short}
                      </Link>
                    ) : (
                      <span>{l.short}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Peek>
      </nav>
    </div>
  );
}
