import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import Layers, { Next } from "@/components/dig/Layers";
import { Scene } from "@/components/dig/Pictures";
import { Bottom, Edge, rockVars } from "@/components/dig/Rock";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { COURSES, courseBySlug } from "@/lib/courses";
import { cap, count, fill } from "@/lib/dig/words";
import { planOf, wayDown } from "@/lib/plan";
import { CORE, INK } from "@/lib/dig/strata";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

// A course, as a hole in the ground: the grass at the top, then a layer for each part with its skeleton and lessons,
// ready or not. The course whose AI has something to say in every layer also gets the talking dinosaur at the bottom.

type Props = { params: Promise<{ course: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = courseBySlug((await params).course);
  if (!c) return {};
  return {
    title: `${c.title}: a free course`,
    description: c.description,
    alternates: { canonical: c.href },
    openGraph: { title: c.title, description: c.description, url: c.href },
  };
}

export default async function CoursePage({ params }: Props) {
  const c = courseBySlug((await params).course);
  if (!c) notFound();
  const t = copy.course;
  const plan = planOf(c.slug);
  const speaks = plan.layers.every((l) => l.says);
  const others = COURSES.filter((x) => x.slug !== c.slug);
  const key: [string, string][] = [
    ["var(--color-sticky)", fill(t.key.ready, { n: plan.ready })],
    ["var(--color-bone)", t.key.done],
    ["color-mix(in srgb, var(--color-desk), var(--color-paper-ink) 24%)", t.key.planned],
  ];
  const next = (
    <p>
      {t.others}{" "}
      {others.map((x, i) => (
        <span key={x.slug}>
          {i ? ", " : ""}
          <Link href={x.href}>{x.title}</Link>
        </span>
      ))}
    </p>
  );

  return (
    <>
      <section className="sky">
        <Scene name="course" />
        <div>
          <h1>{speaks ? fill(t.title, { n: cap(count(wayDown(plan).length)) }) : c.title}</h1>
          <p>{c.tagline}</p>
          <Next lessons={c.lessons.map((l) => ({ slug: l.slug, title: l.title, href: l.href }))} />
        </div>
      </section>
      <section className="hole" aria-label={c.title}>
        <div className="how">
          <p>{t.how}</p>
          {speaks ? <p>{t.says}</p> : null}
          <ul>
            {key.map(([colour, words]) => (
              <li key={words}>
                <i style={{ "--key": colour } as CSSProperties} />
                {words}
              </li>
            ))}
          </ul>
        </div>
        <Layers layers={plan.layers} />
      </section>
      {speaks ? (
        <Bottom>
          <p>{t.bottom}</p>
          <Link className="go" href="/">
            {t.home}
          </Link>
          {next}
        </Bottom>
      ) : (
        <section className="bottom" style={rockVars({ bg: CORE, fg: INK })}>
          <Edge />
          <h2 className="band-h">{t.bottomTitle}</h2>
          {next}
        </section>
      )}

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
