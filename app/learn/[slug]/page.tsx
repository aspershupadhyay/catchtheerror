import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import Toc from "@/components/Toc";
import VideoCard from "@/components/VideoCard";
import { day, isoDay } from "@/lib/format";
import { LESSONS, lessonBySlug } from "@/lib/lessons";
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

export default async function LessonPage({ params }: Props) {
  const l = lessonBySlug((await params).slug);
  if (!l) notFound();
  const i = LESSONS.findIndex((x) => x.slug === l.slug);
  const next = LESSONS[i + 1] ?? LESSONS[0];
  const related = (l.related ?? []).map(videoBySlug).filter((v) => v !== undefined);
  const { Content } = l;

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <article className="lesson surface-paper" aria-labelledby="lesson-title">
        <header className="lesson-head container" data-hud={`lesson ${String(i + 1).padStart(2, "0")}`}>
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <Link href="/learn">learn</Link> <span aria-hidden="true">/</span> <span aria-current="page">{l.slug}</span>
          </nav>
          <p className="eyebrow mono">
            lesson {String(i + 1).padStart(2, "0")} · {l.minutes} min read · {l.level}
          </p>
          <h1 id="lesson-title" className="lesson-h1">
            {l.title}
          </h1>
          <p className="lesson-lede">{l.description}</p>
          <div className="lesson-intro">
            <p className="lesson-err">
              <span className="mono">the common error</span>
              <span className="squiggle">“{l.mistake.replace(/\.$/, "")}”</span>
            </p>
            <div className="lesson-outcomes">
              <p className="mono">by the end you can</p>
              <ul>
                {l.outcomes.map((o) => (
                  <li key={o}>
                    <Icon name="check" size={16} /> {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="lesson-date mono">
            Published <time dateTime={l.published}>{day(l.published)}</time>
            {l.updated ? (
              <>
                {" "}· updated <time dateTime={l.updated}>{day(l.updated)}</time>
              </>
            ) : null}
          </p>
        </header>

        <div className="container lesson-grid">
          <aside className="lesson-aside">
            <Toc target="#lesson-body" />
          </aside>
          <div id="lesson-body" className="prose" data-hud={l.title.toLowerCase()}>
            <Content />
          </div>
        </div>
      </article>

      <section className="section surface-ink next-lesson" data-surface="dark" aria-labelledby="next-h">
        <div className="container next-grid">
          <div>
            <p className="eyebrow mono">{i + 1 < LESSONS.length ? "next lesson" : "back to the start"}</p>
            <h2 id="next-h" className="next-title">
              <Link href={`/learn/${next.slug}`}>{next.title}</Link>
            </h2>
            <p className="next-desc">{next.description}</p>
            <Link className="btn btn-accent" href={`/learn/${next.slug}`}>
              Keep going <Icon name="arrow" size={18} />
            </Link>
          </div>
          {related.length ? (
            <div className="next-related">
              <p className="eyebrow mono">watch with this lesson</p>
              <div className="next-cards">
                {related.slice(0, 2).map((v) => (
                  <VideoCard key={v.id} v={v} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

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
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
            { name: l.title, path: `/learn/${l.slug}` },
          ]),
        )}
      />
    </>
  );
}
