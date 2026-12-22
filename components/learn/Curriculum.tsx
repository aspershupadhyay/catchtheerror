"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";

// The course beside every lesson: a line for each layer, and under the one you're in its lessons, each with the same bone
// as in the course's hole (yellow to dig, cream once you have it). A course can have 200 lessons, so the others stay on the
// course's own page, one tap away.

export type RailLayer = { id: string; title: string; href: string; lessons: { slug: string; short: string; href: string }[] };
type Props = { title: string; href: string; layers: RailLayer[]; current: string };

export default function Curriculum({ title, href, layers, current }: Props) {
  const done = useDone();
  const nav = useRef<HTMLElement>(null);
  // the list scrolls inside its own column: start it where you are, without moving the page
  useEffect(() => {
    const here = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const box = nav.current?.closest<HTMLElement>(".rd-toc");
    if (!here || !box) return;
    const at = (el: Element) => el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    const top = at(here) - box.clientHeight * 0.45;
    // from the top of a whole line, never through the middle of one
    const line = [...box.querySelectorAll(".parts > li, .parts ol > li")].findLast((li) => at(li) <= top);
    box.scrollTop = line ? at(line) : 0;
  }, [current]);
  return (
    <nav ref={nav} aria-label="Course" className="rd-course">
      <Link href={href} className="title">
        {title}
      </Link>
      <ol className="parts">
        {layers.map((layer) => (
          <li key={layer.id} className={layer.lessons.length ? "here" : undefined}>
            <Link href={layer.href} className="part">
              {layer.title}
            </Link>
            {layer.lessons.length ? (
              <>
                <p className="facts">{fill(copy.lesson.rail, { done: layer.lessons.filter((l) => done.includes(l.slug)).length, ready: layer.lessons.length })}</p>
                <ol>
                  {layer.lessons.map((l) => {
                    const read = done.includes(l.slug);
                    return (
                      <li key={l.slug}>
                        <Link href={l.href} aria-current={l.slug === current ? "page" : undefined}>
                          <i className={read ? "read" : undefined} />
                          <span>
                            {l.short}
                            {read ? <span className="sr-only">, read</span> : null}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
