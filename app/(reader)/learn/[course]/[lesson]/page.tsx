import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { PLAY_LINKS, PLAY_SLUGS } from "@/components/dig/links";
import { Bones } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import Stage from "@/components/dig/Stage";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Curriculum from "@/components/learn/Curriculum";
import { EMAIL } from "@/components/Legal";
import Reader from "@/components/reader/Reader";
import SiteChrome, { SkipLink } from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import { PhoneTools } from "@/components/ThemeSwitch";
import copy from "@/content/dig.json";
import { toneVars } from "@/lib/color";
import { courseBySlug, LESSONS, type Lesson } from "@/lib/courses";
import { CREAM } from "@/lib/dig/strata";
import { fill } from "@/lib/dig/words";
import { day, isoDay } from "@/lib/format";
import { playedLessons } from "@/lib/nav";
import { placeOf } from "@/lib/plan";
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

// Every lesson. One with a game (meta.play) is the game's stage with its notes underneath; the rest are for reading.
export default async function LessonPage({ params }: Props) {
  const l = await find(params);
  if (!l) notFound();
  return (
    <>
      {l.play ? <Played l={l} game={l.play} /> : <Chapter key={l.slug} l={l} />}
      <LessonData l={l} />
    </>
  );
}

const t = copy.lesson;
const dated = (l: Lesson) => (l.updated ? fill(t.updated, { day: day(l.updated) }) : fill(t.written, { day: day(l.published) }));

/** where to go after a lesson: the next one that's written, or the layer under this one */
function after(l: Lesson) {
  const next = l.course.lessons[l.index + 1];
  if (next) return { href: next.href, label: fill(t.next, { title: next.title }) };
  const { plan, layer } = placeOf(l);
  const under = plan.layers[plan.layers.indexOf(layer) + 1];
  return under ? { href: `${plan.href}#${under.id}`, label: t.under } : { href: plan.href, label: t.whole };
}

function Wrong({ l }: { l: Lesson }) {
  return (
    <>
      {t.wrong} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`${copy.about.subject}: ${l.title}`)}`}>{t.tell}</a>
    </>
  );
}

function Played({ l, game }: { l: Lesson; game: NonNullable<Lesson["play"]> }) {
  const { Content } = l;
  const next = after(l);
  return (
    <SiteChrome>
      <Stage key={l.slug} scene={game} links={PLAY_LINKS} lessons={PLAY_SLUGS} />
      <article id="notes" className="paper" aria-label={l.title}>
        <Content />
        <p className="small">
          <span>
            {dated(l)}. <Wrong l={l} />
          </span>
        </p>
        <Link className="go next" href={next.href}>
          {next.label}
        </Link>
      </article>
    </SiteChrome>
  );
}

function Chapter({ l }: { l: Lesson }) {
  const c = l.course;
  const { Content } = l;
  const { plan, layer, bone } = placeOf(l);
  const next = after(l);
  // on dark rock the logo's red mistake turns yellow, or nobody would see it
  const band = { ...rockVars(layer.rock), ...(layer.rock.fg === CREAM ? { "--color-red": "var(--color-glow)" } : {}) } as CSSProperties;
  const rail = plan.layers
    .map((x) => ({
      id: x.id,
      title: x.title,
      href: `${plan.href}#${x.id}`,
      lessons: x.lessons.flatMap((y) => (y.slug ? [{ slug: y.slug, short: c.lessons.find((z) => z.slug === y.slug)!.short, href: y.href! }] : [])),
    }))
    .filter((x) => x.lessons.length);
  return (
    <>
      <SkipLink to="#rd-article">Skip to the lesson</SkipLink>
      <div className="on-rock" style={band}>
        <Header played={playedLessons()} />
      </div>
      <Reader
        data={{ current: l.slug, title: l.title }}
        style={toneVars(c.tone)}
        sidebar={
          <>
            <Curriculum title={c.title} href={c.href} layers={rail} current={l.slug} />
            <PhoneTools />
          </>
        }
        band={
          <header className="rd-band" style={band}>
            <div>
              <p className="turn">
                <Link href={`${plan.href}#${layer.id}`}>{layer.title}</Link>
              </p>
              <h1 id="lesson-title">{l.title}</h1>
              <p className="sub">{l.question}</p>
            </div>
            <Bones rock={layer.rock} dino={layer.dino} lessons={layer.lessons.map((x) => x.slug)} hot={bone} />
            <Edge i={bone} />
          </header>
        }
      >
        <article id="rd-article" className="rd-article" aria-labelledby="lesson-title">
          <Content />
          <nav className="rd-end" aria-label="After this lesson">
            <p>
              {dated(l)}. <Wrong l={l} />
            </p>
            <Link href={next.href} className="go">
              {next.label}
            </Link>
          </nav>
        </article>
      </Reader>
    </>
  );
}

function LessonData({ l }: { l: Lesson }) {
  const c = l.course;
  return (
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
  );
}
