import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import Curriculum from "@/components/learn/Curriculum";
import Reader from "@/components/reader/Reader";
import { CourseCover } from "@/components/Tiles";
import { toneVars } from "@/lib/color";
import { courseBySlug, LESSONS } from "@/lib/courses";
import { isoDay } from "@/lib/format";
import { figureFor, railFor, readerData } from "@/lib/reader";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { lessonHealth } from "@/lib/studio";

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
    openGraph: {
      type: "article",
      title: l.title,
      description: l.description,
      url: l.href,
      publishedTime: l.published,
      modifiedTime: l.updated ?? l.published,
    },
    twitter: { card: "summary_large_image", title: l.title, description: l.description },
  };
}

export default async function LessonPage({ params }: Props) {
  const l = await find(params);
  if (!l) notFound();
  const c = l.course;
  const data = readerData(l);
  const rail = railFor(l);
  const health = lessonHealth().find((h) => h.slug === l.slug);
  const fig = figureFor(l.slug, l.cover);
  const { Content } = l;

  return (
    <Reader
      key={l.slug}
      data={data}
      style={toneVars(c.tone)}
      sidebar={
        <Curriculum course={{ ...rail.course, cover: <CourseCover course={c} className="w-full" /> }} modules={rail.modules} current={l.slug} />
      }
    >
      <article id="rd-article" className="rd-article" aria-labelledby="lesson-title">
        <header>
          <p className="meta">
            {health?.words ?? 0} words <i>|</i> {l.module.title}
          </p>
          <h1 id="lesson-title">{l.title}</h1>
          <p className="sub">{l.question}</p>
          <p className="cut" aria-hidden="true">
            ╌╌╌╌
          </p>
        </header>
        {fig ? (
          <figure className="rd-fig" data-cap={l.cover?.kicker ?? l.title}>
            <div className="scroll pic hero" role="button" tabIndex={0} aria-label={`Enlarge figure: ${l.cover?.kicker ?? l.title}`}>
              <img className="ink-light" src={fig.light} alt="" width={372} height={210} fetchPriority="high" />
              <img className="ink-dark" src={fig.dark} alt="" width={372} height={210} />
            </div>
          </figure>
        ) : null}
        <Content />
        <p className="cut" aria-hidden="true">
          ╌╌╌╌
        </p>
        <nav className="rd-end" aria-label="After this lesson">
          <p>
            End of lesson {l.code}
            {health?.sources ? ` · ${health.sources} sources` : ""}
          </p>
          {data.next ? (
            <Link href={data.next.href} className="rd-next-link">
              <i>Next /</i> {data.next.title}
            </Link>
          ) : (
            <Link href={c.href} className="rd-next-link">
              <i>Back to /</i> {c.title}
            </Link>
          )}
        </nav>
      </article>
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
    </Reader>
  );
}
