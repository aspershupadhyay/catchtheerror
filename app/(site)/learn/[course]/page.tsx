import type { Metadata } from "next";
import { Fragment } from "react";
import JsonLd from "@/components/JsonLd";
import Sketch from "@/components/Sketch";
import Go from "@/components/site/Go";
import LessonRows from "@/components/site/Parts";
import Peek from "@/components/site/Peek";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { ALL_PLANS, OPEN, planOf, stopsOf, type PlanPart } from "@/lib/plan";
import { breadcrumbs, courseData, graph, SHARED } from "@/lib/seo";
import { fill, two } from "@/lib/words";

// A course: its name, one line, one button, and everything in it. A course that's still a plan has the same page; it says
// so first, and stays out of search until there's something to read.

/** "5 lessons · 37 min": how much there is in a part, and how much of it is ready */
function sizeOf(p: PlanPart) {
  const t = copy.course;
  const n = p.lessons.length + p.also.length;
  const ready = p.ready + p.also.length;
  const size = fill(!ready ? t.waiting : ready < n ? t.part : n === 1 ? t.one : t.size, { n, ready, minutes: p.minutes });
  return p.side ? `${size} · ${t.optional}` : size;
}

/** a sentence about what to know first, with every open course it names leading there */
function Named({ text, but }: { text: string; but: string }) {
  const open = OPEN.filter((p) => p.slug !== but && text.includes(p.title));
  if (!open.length) return text;
  const at = new RegExp(`(${open.map((p) => p.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return text.split(at).map((bit, i) => {
    const p = open.find((x) => x.title === bit);
    return p ? (
      <Link key={i} href={p.href}>
        {bit}
      </Link>
    ) : (
      <Fragment key={i}>{bit}</Fragment>
    );
  });
}

type Props = { params: Promise<{ course: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ALL_PLANS.map((p) => ({ course: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = planOf((await params).course);
  return {
    title: `${p.title}: a free course`,
    description: p.description,
    alternates: { canonical: p.href },
    openGraph: { ...SHARED, type: "website", title: `${p.title}: a free course`, description: p.description, url: p.href },
    ...(p.open && !p.archived ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CoursePage({ params }: Props) {
  const plan = planOf((await params).course);
  const t = copy.course;
  return (
    <>
      <section className="wrap top course-top">
        <div>
          <h1>{plan.title}</h1>
          <p className="lead">{plan.tagline}</p>
          <p className="first-take">
            {t.needs} <Named text={plan.start} but={plan.slug} />
          </p>
          {plan.archived ? (
            <p className="first-take">
              {t.archived} <Link href="/learn">{t.all}</Link>
            </p>
          ) : null}
          {plan.open ? (
            <Go lessons={stopsOf(plan)} />
          ) : (
            <p className="go-row">
              <span>{t.soon}</span>
              <Link className="quiet" href={OPEN[0].href}>
                {t.meanwhile}
              </Link>
            </p>
          )}
        </div>
        <Sketch name={plan.sketch} className="now" />
      </section>

      <Peek className="wrap toc">
        {plan.parts.map((p) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-h`}>
            <header>
              {p.sketch ? <Sketch name={p.sketch} /> : null}
              <p className="n">{two(p.n)}</p>
              <h2 id={`${p.id}-h`}>{p.title}</h2>
              <p>{p.blurb}</p>
              <p className="n">{sizeOf(p)}</p>
            </header>
            <LessonRows lessons={[...p.lessons, ...p.also]} part={two(p.n)} />
          </section>
        ))}
      </Peek>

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
