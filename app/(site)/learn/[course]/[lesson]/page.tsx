import type { Metadata } from "next";
import Link from "next/link";
import { toneVars } from "@/lib/color";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Curriculum, { type CurriculumModule } from "@/components/learn/Curriculum";
import Facts from "@/components/learn/Facts";
import LessonBar, { type BarTile } from "@/components/learn/LessonBar";
import { CourseCover } from "@/components/Tiles";
import { lessonHealth } from "@/lib/studio";
import Toc from "@/components/Toc";
import { CheckpointCount } from "@/components/mdx/kit/Interactive";
import { COURSES, courseBySlug, LESSONS, type Lesson } from "@/lib/courses";
import { day, isoDay } from "@/lib/format";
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
  const next = c.lessons[l.index + 1];
  const modules: CurriculumModule[] = c.modules.map((m) => ({
    n: m.n,
    title: m.title,
    entries: m.entries.map((e) =>
      e.kind === "lesson"
        ? { kind: "lesson", slug: e.lesson.slug, short: e.lesson.short, code: e.lesson.code, minutes: e.lesson.minutes, href: e.lesson.href }
        : { kind: "soon", title: e.planned.title, code: e.planned.code },
    ),
  }));
  const courseRef = {
    title: c.title,
    href: c.href,
    written: c.lessons.length,
    total: c.total,
    minutes: c.minutes,
    cover: <CourseCover course={c} className="w-full" />,
  };
  const tiles: BarTile[] = c.modules.flatMap((m) =>
    m.entries.map((e) => (e.kind === "lesson" ? { key: e.lesson.slug, slug: e.lesson.slug } : { key: e.planned.code, slug: null })),
  );
  const sources = lessonHealth().find((h) => h.slug === l.slug)?.sources ?? 0;
  const other = COURSES.find((x) => x.slug !== c.slug);
  const facts: [string, string][] = [
    ["Lesson", l.code],
    ["Reading time", `${l.minutes} min`],
    ["Level", l.level],
    ["Updated", day(l.updated ?? l.published)],
  ];
  const { Content } = l;

  return (
    <div className="wrap-app app-grid pb-28" style={toneVars(c.tone)}>
      {/* the course, as a rail: the same tree as the course page, lit down to this lesson */}
      <aside className="hidden lg:sticky lg:top-header lg:block lg:h-[calc(100dvh-var(--spacing-header)-64px)] lg:self-start lg:overflow-y-auto lg:pb-8 lg:pr-1 lg:pt-8">
        <Curriculum course={courseRef} modules={modules} current={l.slug} />
      </aside>

      <article className="min-w-0 pt-4 lg:pt-14" aria-labelledby="lesson-title">
        {/* phones and tablets: where you are, as a pill that opens the course */}
        <details className="group mb-7 rounded-md bg-sheet ring-1 ring-line lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-3.5 py-2 text-sm [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="size-3 flex-none rounded-[3px] bg-tone-cover ring-[1.5px] ring-tone-edge ring-inset" />
            <span className="min-w-0 truncate font-medium text-ink">{c.title}</span>
            <span className="flex-none font-mono text-2xs text-muted">{l.code}</span>
            <span className="ml-auto flex-none font-mono text-2xs uppercase tracking-[0.06em] text-muted">Contents</span>
            <Icon name="chevron" size={14} className="flex-none text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-line px-3.5 pb-4 pt-4">
            <Curriculum course={courseRef} modules={modules} current={l.slug} />
          </div>
        </details>

        <div className="gap-14 xl:grid xl:grid-cols-[minmax(0,700px)_200px] xl:justify-between">
          <div className="min-w-0">
            <header className="flex items-start gap-5 sm:gap-9">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-2xs uppercase tracking-[0.08em] text-muted sm:text-xs">
                  Part {l.module.n} · {l.module.title}
                </p>
                <h1 id="lesson-title" className="head mt-3 max-w-[20ch] text-h1">
                  {l.title}
                </h1>
                <p className="mt-4 hidden max-w-[56ch] text-lede text-ink-2 sm:block">{l.description}</p>
              </div>
              <Cover
                slug={l.slug}
                priority
                className="mt-1 w-[76px] flex-none rotate-[3deg] drop-shadow-[0_14px_16px_rgb(30_24_16/0.22)] sm:w-[120px] lg:w-[132px]"
              />
            </header>
            <p className="mt-4 max-w-[56ch] text-lede text-ink-2 sm:hidden">{l.description}</p>

            <Facts rows={facts} className="mt-6 grid gap-x-10 sm:mt-7 sm:grid-cols-2" />

            {/* the question, set like a figure in a book, in the course's colour */}
            <figure className="mt-8 rounded-lg bg-tone-card px-5 py-5 ring-1 ring-tone-edge ring-inset sm:px-6">
              <figcaption className="flex items-center gap-2.5 font-mono text-2xs uppercase tracking-[0.08em] text-tone-ink">
                <span aria-hidden="true" className="size-2.5 rotate-[14deg] rounded-[2.5px] bg-tone-vivid" />
                The question
              </figcaption>
              <p className="mt-2.5 text-xl leading-snug tracking-snug text-tone-ink">{l.question}</p>
              <p className="mt-3.5 border-t border-tone-edge pt-3 text-sm text-tone-ink">
                Most people start out believing: <s className="decoration-pen decoration-[1.5px]">&ldquo;{l.myth}&rdquo;</s>
              </p>
            </figure>

            <div id="lesson-body" className="prose lesson-body mt-12">
              <Content />
            </div>

            <footer className="mt-16">
              <p className="flex items-center justify-center gap-3 text-center font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
                End of lesson {l.code}
                {sources ? ` · ${sources} sources` : ""}
                <span aria-hidden="true" className="hidden h-px w-12 bg-line-2 sm:block" />
              </p>
              <CheckpointCount className="mt-3 justify-center" />
              {next ? (
                <Link
                  href={next.href}
                  className="group mt-7 flex items-center gap-4 rounded-lg bg-sheet p-3.5 pr-5 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift sm:gap-5 sm:p-4"
                >
                  <Cover slug={next.slug} className="w-12 flex-none -rotate-2 transition-transform duration-500 ease-spring group-hover:rotate-0 sm:w-16" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.04em] text-muted">
                      Next · {next.code}
                      <span aria-hidden="true" className="min-w-4 flex-1 border-b-[1.5px] border-dotted border-faint" />
                      <span className="text-ink">{next.minutes} min</span>
                    </span>
                    <span className="mt-1.5 block text-lg font-medium leading-snug tracking-snug text-ink group-hover:text-tone-deep dark:group-hover:text-tone-cover">
                      {next.title}
                    </span>
                  </span>
                  <Icon name="arrow" size={18} className="hidden flex-none text-muted transition-transform group-hover:translate-x-1 sm:block" />
                </Link>
              ) : (
                <p className="mx-auto mt-6 max-w-[52ch] text-center text-lg leading-snug text-ink-2">
                  That&apos;s every lesson in {c.title} so far.{" "}
                  {other ? (
                    <>
                      Try{" "}
                      <Link href={other.href} className="link">
                        {other.title}
                      </Link>
                      , or go back to{" "}
                    </>
                  ) : (
                    <>Back to </>
                  )}
                  <Link href={c.href} className="link">
                    the contents
                  </Link>
                  .
                </p>
              )}
            </footer>
          </div>

          <aside className="hidden xl:sticky xl:top-[calc(var(--spacing-header)+40px)] xl:block xl:self-start xl:pt-1">
            <Toc target="#lesson-body" />
            <CheckpointCount className="mt-6 border-t border-line pt-4" />
          </aside>
        </div>
      </article>

      <LessonBar slug={l.slug} course={c.href} code={l.code} short={l.short} tiles={tiles} next={ref(next)} />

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
