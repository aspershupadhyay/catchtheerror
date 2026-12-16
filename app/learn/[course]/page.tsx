import type { Metadata } from "next";
import Link from "next/link";
import { toneVars } from "@/lib/color";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import CourseContents, { type TocPart } from "@/components/learn/CourseContents";
import Facts from "@/components/learn/Facts";
import { CourseCover } from "@/components/Tiles";
import { COURSES, courseBySlug } from "@/lib/courses";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

type Props = { params: Promise<{ course: string }> };

const pad = (n: number) => String(n).padStart(2, "0");
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = courseBySlug((await params).course);
  if (!c) return {};
  return {
    title: `${c.title}: a free course`,
    description: c.description,
    alternates: { canonical: c.href },
    // a course that's still being written has nothing to read yet, so it stays out of search until it does
    robots: c.status === "live" ? undefined : { index: false, follow: true },
    openGraph: { title: c.title, description: c.description, url: c.href },
  };
}

export default async function CoursePage({ params }: Props) {
  const c = courseBySlug((await params).course);
  if (!c) notFound();
  const n = COURSES.indexOf(c) + 1;
  const first = c.lessons[0];
  const live = c.status === "live";
  const prior = c.after ? courseBySlug(c.after) : undefined;
  const levels = [...new Set(c.lessons.map((l) => l.level))].join(" · ");
  const updated = c.lessons.map((l) => l.updated ?? l.published).sort().at(-1);
  const parts: TocPart[] = c.modules.map((m) => ({
    n: m.n,
    title: m.title,
    blurb: m.blurb,
    rows: m.entries.map((e) =>
      e.kind === "lesson"
        ? { key: e.lesson.slug, code: e.lesson.code, title: e.lesson.title, question: e.lesson.question, minutes: e.lesson.minutes, href: e.lesson.href }
        : { key: e.planned.code, code: e.planned.code, title: e.planned.title, question: e.planned.question },
    ),
  }));

  return (
    <>
      <section className="wrap pt-10 text-center md:pt-14">
        <nav aria-label="Breadcrumb" className="font-mono text-xs uppercase tracking-[0.04em] text-muted">
          <Link href="/learn" className="no-underline hover:text-ink hover:underline">
            Courses
          </Link>{" "}
          <span aria-hidden="true">/</span> Course {pad(n)}
        </nav>
        <h1 className="head mx-auto mt-4 max-w-[22ch] text-h1">{c.title}.</h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-lede text-ink-2">{c.tagline}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {first ? (
            <Link href={first.href} className="btn btn-ink">
              Start {first.code}
              <span className="rounded-full bg-current/15 px-2 py-0.5 font-mono text-2xs uppercase">{first.minutes} min</span>
            </Link>
          ) : (
            <a href={SITE.youtube.subscribe} className="btn btn-ink" target="_blank" rel="noopener noreferrer">
              Get told when it opens <Icon name="external" size={15} />
            </a>
          )}
        </div>
      </section>

      {/* the contents, hanging from the book */}
      <section className="wrap" aria-label="Contents" style={toneVars(c.tone)}>
        <CourseContents
          parts={parts}
          start={first?.slug}
          book={<CourseCover course={c} priority className="w-[132px] translate-x-[4%] drop-shadow-[0_16px_18px_rgb(30_24_16/0.18)] sm:w-[150px]" />}
          factsA={
            <Facts
              rows={[
                ["Written", `${c.lessons.length} / ${c.total}`],
                ["Parts", String(c.modules.length)],
                ["Level", levels || "Planned"],
              ]}
            />
          }
          factsB={
            <Facts
              rows={[
                ["Reading time so far", live ? `${c.minutes} min` : "None yet"],
                ["Questions set", `${c.total} / ${c.total}`],
                ["Last updated", updated ? DATE.format(new Date(updated)) : "Not yet"],
              ]}
            />
          }
        />
        <p className="mt-12 flex items-center justify-center gap-3 text-balance text-center font-mono text-2xs uppercase tracking-[0.12em] text-muted">
          <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
          End of contents · {c.total} lessons in {c.modules.length} parts
          <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
        </p>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2.5 text-code text-ink-2" aria-label="Key">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[2.5px] bg-tone-deep dark:bg-tone-cover" />
            Written, open now
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[2.5px] border-[1.5px] border-dashed border-faint" />
            Planned: point at it for the question it will answer
          </li>
          {live ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-5 bg-red" />
              Your path from the book
            </li>
          ) : null}
        </ul>
      </section>

      {/* the brief: who it's for, what you need, what you'll be able to do */}
      <section className="wrap mt-section grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr]" aria-label="About this course">
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7">
          <p className="label">who it&apos;s for</p>
          <p className="mt-3 font-normal tracking-snug text-xl leading-snug text-ink">{c.audience}</p>
        </div>
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7">
          <p className="label">before you start</p>
          <p className="mt-3 font-normal tracking-snug text-xl leading-snug text-ink">{c.before}</p>
          {prior ? (
            <Link href={prior.href} className="link mt-4 inline-block text-sm text-ink-2">
              Take {prior.title} →
            </Link>
          ) : null}
        </div>
        <div className="rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-7 md:col-span-2 lg:col-span-1">
          <p className="label inline-flex items-center gap-1.5 text-green!">
            <Icon name="check" size={13} /> by the end you can
          </p>
          <ul className="mt-3 flex flex-col gap-2.5 text-ui leading-snug text-ink-2">
            {c.outcomes.map((o) => (
              <li key={o} className="flex gap-2.5">
                <span className="mt-[7px] size-1.5 flex-none rotate-[14deg] rounded-[2px] bg-ink" aria-hidden="true" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* the other shelves */}
      <section className="wrap mt-section" aria-labelledby="more-h">
        <h2 id="more-h" className="label">
          more courses
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {COURSES.filter((x) => x.slug !== c.slug).map((x) => (
            <li key={x.slug}>
              <Link href={x.href} className="group block no-underline">
                <CourseCover course={x} className="w-[min(100%,150px)] drop-shadow-[0_14px_16px_rgb(30_24_16/0.22)] transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-2" />
                <span className="mt-3 block text-ui font-medium leading-tight text-ink">{x.title}</span>
                <span className="font-mono text-2xs uppercase tracking-label text-muted">{x.status === "live" ? `${x.lessons.length} lessons` : "being written"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "Course",
            "@id": absolute(`${c.href}#course`),
            name: c.title,
            description: c.description,
            url: absolute(c.href),
            inLanguage: SITE.locale,
            provider: { "@id": absolute("/#org") },
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
            hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${Math.max(c.minutes, 1)}M` },
            teaches: c.outcomes,
            coursePrerequisites: c.before,
            hasPart: c.lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: absolute(l.href) })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
            { name: c.title, path: c.href },
          ]),
        )}
      />
    </>
  );
}
