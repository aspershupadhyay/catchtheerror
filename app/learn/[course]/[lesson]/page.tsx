import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Curriculum, { type CurriculumModule } from "@/components/learn/Curriculum";
import LessonBar from "@/components/learn/LessonBar";
import Toc from "@/components/Toc";
import { tone } from "@/components/Tiles";
import { COURSES, courseBySlug, LESSONS, type Lesson } from "@/lib/courses";
import { day, isoDay } from "@/lib/format";
import { LABS } from "@/lib/labs";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

type Props = { params: Promise<{ course: string; lesson: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ course: l.course.slug, lesson: l.slug }));

const find = async (params: Props["params"]) => {
  const p = await params;
  return courseBySlug(p.course)?.lessons.find((l) => l.slug === p.lesson);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await find(params);
  if (!l) return {};
  return {
    title: l.title,
    description: l.description,
    alternates: { canonical: l.href },
    openGraph: { type: "article", title: l.title, description: l.description, url: l.href, publishedTime: l.published, modifiedTime: l.updated ?? l.published },
    twitter: { card: "summary_large_image", title: l.title, description: l.description },
  };
}

const ref = (l: Lesson | undefined) => (l ? { href: l.href, short: l.short, code: l.code } : null);

export default async function LessonPage({ params }: Props) {
  const l = await find(params);
  if (!l) notFound();
  const c = l.course;
  const prev = c.lessons[l.index - 1];
  const next = c.lessons[l.index + 1];
  const lab = LABS.find((x) => x.lesson === l.slug);
  const modules: CurriculumModule[] = c.modules.map((m) => ({
    n: m.n,
    title: m.title,
    entries: m.entries.map((e) =>
      e.kind === "lesson"
        ? { kind: "lesson", slug: e.lesson.slug, short: e.lesson.short, code: e.lesson.code, minutes: e.lesson.minutes, href: e.lesson.href }
        : { kind: "soon", title: e.planned.title, code: e.planned.code },
    ),
  }));
  const courseRef = { title: c.title, href: c.href };
  const other = COURSES.find((x) => x.slug !== c.slug && x.status === "live");
  const { Content } = l;

  return (
    <div className="mx-auto max-w-[1440px] px-gutter pb-28 lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-10 xl:gap-16">
      <aside className="hidden lg:sticky lg:top-header lg:block lg:h-[calc(100dvh-var(--spacing-header)-64px)] lg:self-start lg:overflow-y-auto lg:py-8 lg:pr-1">
        <Curriculum course={courseRef} modules={modules} current={l.slug} />
        <div className="mt-8 border-t border-line pt-5">
          <p className="label px-2.5">library</p>
          <ul className="mt-2 flex flex-col text-[13.5px]">
            {[
              ["/learn", "book", "All courses"],
              ["/labs", "flask", "Labs"],
              ["/glossary", "type", "Glossary"],
            ].map(([href, icon, text]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-2.5 rounded-sm px-2.5 py-[7px] text-ink-2 no-underline transition-colors hover:bg-ink/[0.045] hover:text-ink"
                >
                  <Icon name={icon as "book"} size={15} className="text-muted" /> {text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <article className="min-w-0 pt-5 lg:pt-8" aria-labelledby="lesson-title">
        <details className="group mb-3 rounded-lg bg-sheet shadow-paper ring-1 ring-line lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 truncate">
              <span className="label mr-2">{c.short}</span>
              <span className="font-mono text-xs text-ink">
                {l.index + 1}/{c.lessons.length}
              </span>
            </span>
            <Icon name="chevron" size={16} className="flex-none text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-line px-1.5 py-4">
            <Curriculum course={courseRef} modules={modules} current={l.slug} />
          </div>
        </details>

        {/* the lesson's title sheet, on the course's colour */}
        <header
          className="tone-field relative grid gap-8 overflow-hidden rounded-xl p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_190px] md:items-center lg:grid-cols-[minmax(0,1fr)_210px]"
          style={tone(c.tone)}
        >
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-xs text-paper-ink/70">
              <Link href="/learn" className="no-underline hover:underline">
                Courses
              </Link>
              <span aria-hidden="true">/</span>
              <Link href={c.href} className="no-underline hover:underline">
                {c.title}
              </Link>
            </nav>
            <p className="mt-6 font-mono text-2xs uppercase tracking-label text-paper-ink/70">
              module {String(l.module.n).padStart(2, "0")} · {l.module.title} · lesson {l.code}
            </p>
            <h1 id="lesson-title" className="head mt-3 text-[clamp(32px,22px+2.3vw,52px)] leading-[1.04]">
              {l.title}
            </h1>
            <p className="mt-4 max-w-[56ch] text-lede text-paper-ink/80">{l.description}</p>
            <p className="mt-6 flex flex-wrap gap-1.5 font-mono text-2xs">
              {[
                <>
                  <Icon name="clock" size={12} /> {l.minutes} min
                </>,
                l.level,
                "free",
                <time key="t" dateTime={l.published}>
                  {day(l.updated ?? l.published)}
                </time>,
              ].map((x, k) => (
                <span key={k} className="inline-flex h-6 items-center gap-1.5 rounded-[6px] bg-white/45 px-2.5 text-paper-ink">
                  {x}
                </span>
              ))}
            </p>
          </div>
          <div className="hidden justify-self-center md:block">
            <Cover slug={l.slug} className="w-[190px] rotate-[3deg] drop-shadow-[0_22px_26px_rgb(48_36_22/0.25)] lg:w-[210px]" />
          </div>
        </header>

        {/* the brief: the question, the belief it corrects, and what you'll be able to do */}
        <div className="mt-3 grid gap-3 md:grid-cols-[1.1fr_1fr]">
          <div className="rounded-lg bg-sheet p-6 shadow-paper ring-1 ring-line">
            <p className="label inline-flex items-center gap-2">
              <span className="size-2 rotate-[14deg] rounded-[2px] bg-red" aria-hidden="true" /> the question
            </p>
            <p className="mt-3 font-serif text-[clamp(19px,17px+0.5vw,23px)] leading-snug text-ink">{l.question}</p>
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted">
              Most people start out believing: <span className="text-ink-2">&ldquo;{l.myth}&rdquo;</span>
            </p>
          </div>
          <div className="rounded-lg bg-sheet p-6 shadow-paper ring-1 ring-line">
            <p className="label inline-flex items-center gap-1.5 text-green!">
              <Icon name="check" size={13} /> by the end you can
            </p>
            <ul className="mt-3 flex flex-col gap-2.5 text-[14.5px] leading-snug text-ink-2">
              {l.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5">
                  <span className="mt-0.5 font-mono text-faint" aria-hidden="true">
                    +
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 gap-14 xl:grid xl:grid-cols-[minmax(0,700px)_200px] xl:justify-between">
          <div id="lesson-body" className="prose">
            <Content />
          </div>
          <aside className="hidden xl:sticky xl:top-[calc(var(--spacing-header)+32px)] xl:block xl:self-start">
            <Toc target="#lesson-body" />
            {lab ? (
              <Link href={`/labs/${lab.slug}`} className="mt-8 block rounded-md bg-sheet p-4 no-underline shadow-paper ring-1 ring-line hover:ring-line-2">
                <span className="label block">lab</span>
                <span className="mt-1 block text-[13.5px] font-semibold leading-snug text-ink">{lab.title}</span>
                <span className="mt-1 block text-xs text-muted">Open the tool on its own page →</span>
              </Link>
            ) : null}
          </aside>
        </div>

        <footer className="mt-20 border-t border-line pt-10">
          <p className="label">{next ? "next lesson" : "you've reached the end of this course, for now"}</p>
          {next ? (
            <Link
              href={next.href}
              className="group mt-4 flex max-w-[760px] items-center gap-6 overflow-hidden rounded-lg bg-sheet p-5 pr-6 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift"
            >
              <Cover slug={next.slug} className="w-[92px] flex-none -rotate-2 transition-transform duration-500 ease-spring group-hover:rotate-0 sm:w-[110px]" />
              <span className="min-w-0 flex-1">
                <span className="font-mono text-2xs text-muted">{next.code}</span>
                <span className="mt-1 block text-xl font-[580] leading-tight tracking-tight text-ink">{next.title}</span>
                <span className="mt-2 line-clamp-2 block text-sm text-ink-2">{next.description}</span>
              </span>
              <Icon name="arrow" className="hidden text-muted transition-transform group-hover:translate-x-1 sm:block" />
            </Link>
          ) : (
            <p className="mt-4 max-w-[52ch] font-serif text-xl leading-snug">
              More lessons are being written for this course. Meanwhile,{" "}
              {other ? (
                <>
                  try{" "}
                  <Link href={other.href} className="link">
                    {other.title}
                  </Link>
                  , or{" "}
                </>
              ) : null}
              <Link href="/labs" className="link">
                play with the labs
              </Link>
              .
            </p>
          )}
        </footer>
      </article>

      <LessonBar
        slug={l.slug}
        course={c.href}
        code={l.code}
        short={l.short}
        position={l.index + 1}
        total={c.lessons.length}
        prev={ref(prev)}
        next={ref(next)}
      />

      <JsonLd
        data={graph(
          {
            "@type": ["Article", "LearningResource"],
            "@id": absolute(`${l.href}#lesson`),
            headline: l.title,
            description: l.description,
            url: absolute(l.href),
            datePublished: isoDay(l.published),
            dateModified: isoDay(l.updated ?? l.published),
            inLanguage: SITE.locale,
            author: { "@id": absolute("/#org") },
            publisher: { "@id": absolute("/#org") },
            learningResourceType: "Lesson",
            educationalLevel: l.level === "Starter" ? "Beginner" : "Intermediate",
            timeRequired: `PT${l.minutes}M`,
            teaches: l.outcomes,
            isAccessibleForFree: true,
            isPartOf: { "@id": absolute(`${c.href}#course`) },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
            { name: c.title, path: c.href },
            { name: l.title, path: l.href },
          ]),
        )}
      />
    </div>
  );
}
