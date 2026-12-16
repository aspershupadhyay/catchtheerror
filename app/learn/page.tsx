import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import LibraryContents, { type LibCourse } from "@/components/learn/LibraryContents";
import { CourseCover } from "@/components/Tiles";
import { toneVars } from "@/lib/color";
import { COURSES, LESSONS } from "@/lib/courses";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Courses: learn how technology works, free",
  description:
    "Free courses on AI, the web, Git, security and system design. Every lesson in reading order, each one answering one question in under ten minutes.",
  alternates: { canonical: "/learn" },
};

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Learn() {
  const total = COURSES.reduce((s, c) => s + c.total, 0);
  const minutes = LESSONS.reduce((s, l) => s + l.minutes, 0);
  const updated = LESSONS.map((l) => l.updated ?? l.published).sort().at(-1);

  const courses: LibCourse[] = COURSES.map((c, i) => ({
    n: i + 1,
    slug: c.slug,
    title: c.title,
    href: c.href,
    style: toneVars(c.tone),
    written: c.lessons.length,
    total: c.total,
    parts: c.modules.map((m) => ({
      n: m.n,
      title: m.title,
      rows: m.entries.map((e) =>
        e.kind === "lesson"
          ? { key: e.lesson.slug, code: e.lesson.code, title: e.lesson.title, question: e.lesson.question, minutes: e.lesson.minutes, href: e.lesson.href }
          : { key: e.planned.code, code: e.planned.code, title: e.planned.title, question: e.planned.question },
      ),
    })),
  }));

  const shelf = (
    <nav aria-label="Courses" className="mt-11">
      <ul className="-mx-gutter flex snap-x scroll-px-gutter gap-5 overflow-x-auto border-b border-line-2 px-gutter pb-5 sm:mx-0 sm:flex-wrap sm:items-start sm:justify-center sm:gap-x-8 sm:gap-y-6 sm:overflow-visible sm:px-0">
        {COURSES.map((c) => (
          <li key={c.slug} className="w-[104px] flex-none snap-start">
            <Link href={`#course-${c.slug}`} className="group block text-center no-underline">
              <CourseCover
                course={c}
                className="w-full drop-shadow-[0_10px_12px_rgb(30_24_16/0.16)] transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:-rotate-1 motion-reduce:transition-none"
              />
              <span className="mt-2 block text-code font-medium leading-[18px] text-ink">{c.title}</span>
              <span className="mt-0.5 block whitespace-nowrap font-mono text-2xs uppercase tracking-[0.02em] text-muted">
                {c.lessons.length} / {c.total} written
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <section className="wrap pb-6 pt-12 md:pt-16">
        <div className="mx-auto max-w-[760px] text-center">
          <h1 className="head text-h1">Contents.</h1>
          <p className="mx-auto mt-3 max-w-[44ch] text-lede text-ink-2">Every lesson in every course, in reading order, on one page.</p>
        </div>
        <LibraryContents
          courses={courses}
          shelf={shelf}
          facts={[
            ["Courses", String(COURSES.length)],
            ["Reading time so far", `${minutes} min`],
            ["Lessons written", `${LESSONS.length} / ${total}`],
            ["Questions set", `${total} / ${total}`],
            ["Last updated", updated ? DATE.format(new Date(updated)) : "Not yet"],
          ]}
        />
        <p className="mt-10 flex items-center justify-center gap-3 text-center font-mono text-2xs uppercase tracking-[0.12em] text-muted">
          <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
          End of contents
          <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-7 gap-y-2.5 text-code text-ink-2" aria-label="Key">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[2.5px] bg-ink" />
            Written, open now
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[2.5px] border-[1.5px] border-dashed border-faint" />
            Planned: point at it for the question it will answer
          </li>
        </ul>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "ItemList",
            name: "Courses",
            itemListElement: COURSES.filter((c) => c.status === "live").map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absolute(c.href),
              name: c.title,
            })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
          ]),
        )}
      />
    </>
  );
}
