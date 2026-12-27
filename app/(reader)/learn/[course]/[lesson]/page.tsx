import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Curriculum from "@/components/learn/Curriculum";
import Picture from "@/components/learn/Picture";
import { lessonBlocks } from "@/components/mdx/LessonBlocks";
import Words from "@/components/learn/Words";
import { EMAIL } from "@/components/Legal";
import Reader from "@/components/reader/Reader";
import { SkipLink } from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import { PhoneTools } from "@/components/ThemeSwitch";
import copy from "@/content/words.json";
import { courseBySlug, lessonBySlug, PAGES, type Lesson } from "@/lib/courses";
import { day } from "@/lib/format";
import { TERMS } from "@/lib/glossary";
import { nextCourse, placeOf } from "@/lib/plan";
import { railOf } from "@/lib/rail";
import { breadcrumbs, graph, lessonData, SHARED } from "@/lib/seo";
import { fill } from "@/lib/words";

type Props = { params: Promise<{ course: string; lesson: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PAGES.map((l) => ({ course: l.course.slug, lesson: l.slug }));

const find = async (params: Props["params"]) => {
  const p = await params;
  return courseBySlug(p.course)?.lessons.find((l) => l.slug === p.lesson);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await find(params);
  if (!l) return {};
  const name = l.seo;
  return {
    title: name,
    description: l.description,
    // the .md copy is written by scripts/text.mjs after the build
    alternates: { canonical: l.href, types: { "text/markdown": `${l.href}.md` } },
    openGraph: {
      ...SHARED,
      type: "article",
      title: name,
      description: l.description,
      url: l.href,
      publishedTime: l.published,
      modifiedTime: l.updated ?? l.published,
    },
    twitter: { card: "summary_large_image", title: name, description: l.description },
    ...(l.course.archived ? { robots: { index: false, follow: true } } : {}),
  };
}

const t = copy.lesson;

// Every lesson: its title, one line about it, and then the lesson. What comes before the first sentence has to earn its
// place, so nothing else does.
export default async function LessonPage({ params }: Props) {
  const l = await find(params);
  if (!l) notFound();
  const c = l.course;
  const { Content } = l;
  const { plan, part, at } = placeOf(l);
  const next = c.lessons[l.index + 1];
  const prev = c.lessons[l.index - 1];
  const rail = railOf(plan);
  const after = next ? undefined : nextCourse(plan);
  // the lesson's own glossary; a word another lesson teaches leads there
  const words = l.words.map((id) => {
    const t = TERMS.find((x) => x.id === id);
    if (!t) throw new Error(`${l.slug}: "${id}" isn't in lib/glossary.ts`);
    return { ...t, href: t.lesson && t.lesson !== l.slug ? lessonBySlug(t.lesson)?.href : undefined };
  });
  return (
    <>
      <SkipLink to="#rd-article">{t.skip}</SkipLink>
      <Header />
      <Reader
        key={l.slug}
        data={{
          current: l.slug,
          title: l.short,
          part: { title: part.title, href: `${plan.href}#${part.id}` },
          prev: prev && { title: prev.short, href: prev.href },
          next: next && { title: next.short, href: next.href },
        }}
        sidebar={
          <>
            <Curriculum rail={rail} current={l.slug} />
            <PhoneTools />
          </>
        }
        head={
          <header className="rd-head">
            <p>
              <Link href={`${plan.href}#${part.id}`}>{part.title}</Link> <span>{fill(t.place, { n: at + 1, of: part.lessons.length })}</span>
            </p>
            <h1 id="lesson-title">{l.title}</h1>
            <p className="sub">{l.line}</p>
            <Picture lesson={l} />
          </header>
        }
      >
        <article id="rd-article" className="rd-article" aria-labelledby="lesson-title">
          <Content components={lessonBlocks(l.slug, l.words)} />
          <Words terms={words} />
        </article>
        <nav className="rd-end" aria-label="After this lesson">
          {next ? (
            <Link href={next.href} data-soon>
              <small>
                {t.next} <span>{fill(t.minutes, { n: next.minutes })}</span>
              </small>
              <b>{next.title}</b>
              <span>{next.line}</span>
            </Link>
          ) : (
            <Link href={after?.href ?? c.href}>
              <small>
                {plan.ready === plan.total ? t.last : t.lastYet} {after ? t.nextCourse : null}
              </small>
              <b>{after?.title ?? t.course}</b>
              {after ? <span>{after.tagline}</span> : null}
            </Link>
          )}
          <p>
            {fill(t.updated, { day: day(l.updated ?? l.published) })}. {t.wrong} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`${copy.about.subject}: ${l.title}`)}`}>{t.tell}</a>.
          </p>
        </nav>
      </Reader>
      <JsonLd
        data={graph(
          lessonData(l),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
            { name: c.title, path: c.href },
            { name: l.title, path: l.href },
          ]),
        )}
      />
    </>
  );
}
