"use client";

import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";

// The course beside every lesson: the layers with something to read in them, and their lessons, each with the same bone
// as in the course's hole (yellow to dig, cream once you have it).

export type RailLayer = { id: string; title: string; href: string; lessons: { slug: string; short: string; href: string }[] };
type Props = { title: string; href: string; layers: RailLayer[]; current: string };

export default function Curriculum({ title, href, layers, current }: Props) {
  const done = useDone();
  const all = layers.flatMap((l) => l.lessons);
  return (
    <nav aria-label="Course" className="rd-course">
      <Link href={href} className="title">
        {title}
      </Link>
      <p className="facts">{fill(copy.lesson.rail, { done: all.filter((l) => done.includes(l.slug)).length, ready: all.length })}</p>
      <ol className="parts">
        {layers.map((layer) => (
          <li key={layer.id}>
            <Link href={layer.href} className="part">
              {layer.title}
            </Link>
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
          </li>
        ))}
      </ol>
    </nav>
  );
}
