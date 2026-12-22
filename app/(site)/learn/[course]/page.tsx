import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CourseRows } from "@/components/library/Course";
import Layers, { Next, Parts } from "@/components/dig/Layers";
import { Scene } from "@/components/dig/Pictures";
import { Bottom, Edge, rockVars } from "@/components/dig/Rock";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { courseBySlug } from "@/lib/courses";
import { CORE, INK } from "@/lib/dig/strata";
import { fill } from "@/lib/dig/words";
import { OPEN, planOf, PLANS } from "@/lib/plan";
import { breadcrumbs, courseData, graph } from "@/lib/seo";

// A course: what you'll be able to do, what you need first, and then everything in it as a hole in the ground, a layer
// for each part with its skeleton and lessons, ready or not. Every course in the library has this page, the ones that
// are still a plan too; those say so first, and stay out of search until there's something to read.

// a course this long gets a list of its parts at the top
const LONG = 6;

type Props = { params: Promise<{ course: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PLANS.map((p) => ({ course: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = planOf((await params).course);
  return {
    title: `${p.title}: a free course`,
    description: p.description,
    alternates: { canonical: p.href },
    openGraph: { title: p.title, description: p.description, url: p.href },
    ...(p.open ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CoursePage({ params }: Props) {
  const plan = planOf((await params).course);
  const t = copy.course;
  const lessons = courseBySlug(plan.slug)?.lessons ?? [];
  const played = plan.layers.some((l) => l.lessons.some((x) => x.play));
  const speaks = plan.layers.every((l) => l.says);
  const others = (plan.open ? PLANS : OPEN).filter((p) => p.slug !== plan.slug);
  const whole = plan.ready === plan.total;
  const key: [string, string][] = [
    ["var(--color-sticky)", fill(t.key.ready, { n: plan.ready })],
    ["var(--color-bone)", t.key.done],
    ...(whole ? [] : [["color-mix(in srgb, var(--color-desk), var(--color-paper-ink) 24%)", t.key.planned] as [string, string]]),
  ];
  const size = fill(whole ? t.sizeAll : plan.open ? t.size : t.sizePlanned, {
    parts: plan.layers.length,
    total: plan.total,
    ready: plan.ready,
    hours: Math.max(1, Math.round(lessons.reduce((n, l) => n + l.minutes, 0) / 60)),
  });

  return (
    <>
      <section className="sky">
        {/* the course you play your way into is yours; every other one has its own animal */}
        <Scene name="course" dinos={played ? [] : [plan.dino]} />
        <div>
          <p className="turn">
            <Link href={`/learn#${plan.field.slug}`}>{plan.field.title}</Link>
          </p>
          <h1>{plan.title}</h1>
          <p>{plan.tagline}</p>
          {plan.open ? (
            <Next lessons={lessons.map((l) => ({ slug: l.slug, title: l.title, href: l.href }))} />
          ) : (
            <Link className="go" href={OPEN[0].href}>
              {t.meanwhile}
            </Link>
          )}
        </div>
      </section>

      <section className="hole" aria-label={plan.title}>
        <div className="how">
          {plan.open ? null : <p className="note">{t.soon}</p>}
          <div className="brief">
            <div>
              <h2>{t.can}</h2>
              <ul className="ticks">
                {plan.outcomes.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2>{t.need}</h2>
              <p>{plan.start}</p>
              <h2>{t.order}</h2>
              <p>
                {size}. {t.how}
              </p>
              {speaks ? <p>{t.says}</p> : null}
              {plan.open ? (
                <ul className="key">
                  {key.map(([colour, words]) => (
                    <li key={words}>
                      <i style={{ "--key": colour } as CSSProperties} />
                      {words}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
          {plan.layers.length >= LONG ? <Parts layers={plan.layers} /> : null}
        </div>
        <Layers layers={plan.layers} rope={played} />
      </section>

      {speaks ? (
        <Bottom>
          <p>{t.bottom}</p>
          <Link className="go" href="/learn">
            {t.home}
          </Link>
        </Bottom>
      ) : (
        <section className="bottom" style={rockVars({ bg: CORE, fg: INK })}>
          <Edge />
          <h2 className="band-h">{t.bottomTitle}</h2>
          <Link className="go" href="/learn">
            {t.home}
          </Link>
        </section>
      )}
      <section className="soon" aria-labelledby="others-h">
        <h2 id="others-h" className="band-h">
          {t.others}
        </h2>
        <CourseRows plans={others.slice(0, 3)} field />
      </section>
      <JsonLd
        data={graph(
          courseData(plan),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
            { name: plan.title, path: plan.href },
          ]),
        )}
      />
    </>
  );
}
