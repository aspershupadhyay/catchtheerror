"use client";

import Link from "@/components/SmartLink";
import { useDone } from "@/components/learn/progress";
import copy from "@/content/words.json";
import { fill } from "@/lib/words";

// The one button on a page that opens a course: lesson one, or the first lesson you haven't read yet.

export type Stop = { slug: string; title: string; href: string; minutes: number };

export default function Go({ lessons }: { lessons: Stop[] }) {
  const done = useDone();
  const t = copy.home;
  const read = lessons.filter((l) => done.includes(l.slug)).length;
  const next = lessons.find((l) => !done.includes(l.slug)) ?? lessons[0];
  return (
    <p className="go-row">
      <Link className="go" href={next.href} data-soon>
        {read ? fill(t.next, { title: next.title }) : t.go}
      </Link>
      <span>{read ? fill(t.smallNext, { done: read, n: lessons.length }) : fill(t.small, { minutes: next.minutes })}</span>
    </p>
  );
}
