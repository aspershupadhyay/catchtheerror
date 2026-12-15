import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Curriculum from "@/components/learn/Curriculum";
import LessonBar from "@/components/learn/LessonBar";
import Toc from "@/components/Toc";
import VideoCard from "@/components/VideoCard";
import { day, isoDay } from "@/lib/format";
import { LESSONS, lessonBySlug, lessonsIn, MODULES } from "@/lib/lessons";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { videoBySlug } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ slug: l.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = lessonBySlug((await params).slug);
  if (!l) return {};
  return {
    title: l.title,
    description: l.description,
    alternates: { canonical: `/learn/${l.slug}` },
    openGraph: { type: "article", title: l.title, description: l.description, url: `/learn/${l.slug}`, publishedTime: l.published, modifiedTime: l.updated ?? l.published },
    twitter: { card: "summary_large_image", title: l.title, description: l.description },
  };
}

const ref = (l: (typeof LESSONS)[number] | undefined) => (l ? { slug: l.slug, short: l.short, code: l.code } : null);

export default async function LessonPage({ params }: Props) {
  const l = lessonBySlug((await params).slug);
  if (!l) notFound();
  const prev = LESSONS[l.index - 1];
  const next = LESSONS[l.index + 1];
  const related = (l.related ?? []).map(videoBySlug).filter((v) => v !== undefined);
  const modules = MODULES.map((m) => ({
    n: m.n,
    title: m.title,
    lessons: lessonsIn(m).map((x) => ({ slug: x.slug, short: x.short, code: x.code, minutes: x.minutes })),
  }));
  const { Content } = l;

  return (
    <div className="mx-auto max-w-[1440px] px-gutter pb-28 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10 xl:gap-16">
      <aside className="hidden lg:sticky lg:top-header lg:block lg:h-[calc(100dvh-var(--spacing-header)-64px)] lg:self-start lg:overflow-y-auto lg:py-8 lg:pr-1">
        <Curriculum modules={modules} current={l.slug} />
        <div className="mt-8 border-t border-line pt-5">
          <p className="label px-2.5">library</p>
          <ul className="mt-2 flex flex-col text-[13.5px]">
            {[
              ["/learn", "book", "All lessons"],
              ["/watch", "play", "Catches (videos)"],
              ["/about#rules", "check", "House rules"],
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
            <span>
              <span className="label mr-2">course</span>
              <span className="font-mono text-xs text-ink">
                {l.index + 1}/{LESSONS.length}
              </span>
            </span>
            <Icon name="chevron" size={16} className="text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-line px-1.5 py-4">
            <Curriculum modules={modules} current={l.slug} />
          </div>
        </details>
        {/* the lesson's cover sheet */}
        <header className="relative grid gap-8 overflow-hidden rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 md:grid-cols-[minmax(0,1fr)_190px] md:items-center lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
              <Link href="/learn" className="link">
                Learn
              </Link>
              <span aria-hidden="true">/</span>
              <span>{l.module.title}</span>
            </nav>
            <p className="label mt-6">
              module {String(l.module.n).padStart(2, "0")} · lesson {l.code}
            </p>
            <h1 id="lesson-title" className="head mt-3 text-[clamp(32px,22px+2.3vw,52px)] leading-[1.04]">
              {l.title}
            </h1>
            <p className="mt-4 max-w-[58ch] text-lede text-ink-2">{l.description}</p>
            <p className="mt-6 flex flex-wrap gap-1.5">
              <span className="chip">
                <Icon name="clock" size={12} /> {l.minutes} min
              </span>
              <span className="chip">{l.level}</span>
              <span className="chip bg-green-wash! text-green! shadow-none!">Free</span>
              <span className="chip bg-transparent! shadow-none!">
                <time dateTime={l.published}>{day(l.updated ?? l.published)}</time>
              </span>
            </p>
          </div>
          <div className="hidden justify-self-center md:block">
            <Cover slug={l.slug} className="w-[190px] rotate-[3deg] drop-shadow-[0_22px_26px_rgb(48_36_22/0.22)] lg:w-[220px]" />
          </div>
        </header>

        {/* the brief: what you probably believe, and what you'll be able to do */}
        <div className="mt-3 grid gap-3 md:grid-cols-[1.1fr_1fr]">
          <div className="rounded-lg border-[1.5px] border-dashed border-red/40 bg-red-wash/50 p-6">
            <p className="label inline-flex items-center gap-1.5 text-pen!">
              <Icon name="cross" size={13} /> the common error
            </p>
            <p className="mt-3 font-serif text-[clamp(19px,17px+0.5vw,23px)] leading-snug text-ink">
              <s className="decoration-red decoration-2">{l.mistake}</s>
            </p>
            <p className="pen-note mt-3 text-[17px]">This lesson is the correction.</p>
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
          </aside>
        </div>

        <footer className="mt-20 grid gap-10 border-t border-line pt-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <p className="label">{next ? "next lesson" : "you finished the course"}</p>
            {next ? (
              <Link
                href={`/learn/${next.slug}`}
                className="group mt-4 flex items-center gap-6 overflow-hidden rounded-lg bg-sheet p-5 pr-6 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift"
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
              <p className="mt-4 max-w-[48ch] font-serif text-xl leading-snug">
                That&apos;s every lesson so far. New ones land with the videos:{" "}
                <Link href="/watch" className="link">
                  see the latest catches
                </Link>
                .
              </p>
            )}
          </div>
          {related.length ? (
            <div>
              <p className="label">watch with this lesson</p>
              <div className="mt-4 grid max-w-[420px] grid-cols-2 gap-5">
                {related.slice(0, 2).map((v) => (
                  <VideoCard key={v.id} v={v} showCatch={false} />
                ))}
              </div>
            </div>
          ) : null}
        </footer>
      </article>

      <LessonBar
        slug={l.slug}
        code={l.code}
        short={l.short}
        position={l.index + 1}
        total={LESSONS.length}
        prev={ref(prev)}
        next={ref(next)}
      />

      <JsonLd
        data={graph(
          {
            "@type": ["Article", "LearningResource"],
            "@id": absolute(`/learn/${l.slug}#lesson`),
            headline: l.title,
            description: l.description,
            url: absolute(`/learn/${l.slug}`),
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
            isPartOf: { "@type": "Course", name: `${SITE.name}: learn AI from its errors`, url: absolute("/learn") },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
            { name: l.title, path: `/learn/${l.slug}` },
          ]),
        )}
      />
    </div>
  );
}
