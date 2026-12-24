import type { Metadata } from "next";
import { Fragment } from "react";
import JsonLd from "@/components/JsonLd";
import Sketch from "@/components/Sketch";
import Go from "@/components/site/Go";
import LessonRows from "@/components/site/Parts";
import Peek from "@/components/site/Peek";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { OPEN, planOf, PLANS, stopsOf } from "@/lib/plan";
import { breadcrumbs, courseData, graph } from "@/lib/seo";

// A course: its name, one line, one button, and everything in it. A course that's still a plan has the same page; it says
// so first, and stays out of search until there's something to read.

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
  return (
    <>
      <section className="wrap top course-top">
        <div>
          <h1>{plan.title}</h1>
          <p className="lead">{plan.tagline}</p>
          <p className="first-take">
            {t.needs} <Named text={plan.start} but={plan.slug} />
          </p>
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
              <h2 id={`${p.id}-h`}>{p.title}</h2>
              <p>{p.blurb}</p>
              {p.side ? <p className="fact">{t.optional}</p> : null}
            </header>
            <LessonRows lessons={p.lessons} from={p.from} />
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
