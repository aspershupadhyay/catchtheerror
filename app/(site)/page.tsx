import { preload } from "react-dom";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Sketch from "@/components/Sketch";
import Go from "@/components/site/Go";
import NextWord from "@/components/site/NextWord";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { mainPlan, OPEN, stopsOf } from "@/lib/plan";
import { courseList, graph } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { fill, many } from "@/lib/words";

// The home page: what we teach, shown working, and everything in the course. All of it comes from content/: add a part to
// the course there and it's here too.

const t = copy.home;

export const metadata: Metadata = {
  title: { absolute: `${t.meta} · ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  // the drawing on the first screen is written in this, and a late font would move it
  preload("/fonts/excalifont-v1.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  const course = mainPlan();
  const others = OPEN.filter((p) => p.slug !== course.slug);
  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>{t.title}</h1>
          <p className="lead">{fill(t.lead, { n: course.ready })}</p>
          <Go lessons={stopsOf(course)} />
        </div>
        <NextWord />
      </section>

      <section className="wrap band" aria-labelledby="parts-h">
        <h2 id="parts-h">{t.parts}</h2>
        <ol className="chapters">
          {course.parts.map((p) => (
            <li key={p.id}>
              <Sketch name={p.sketch ?? course.sketch} />
              <div>
                <h3>
                  <Link href={`${course.href}#${p.id}`}>{p.title}</Link>
                </h3>
                <p>{p.blurb}</p>
                <p className="fact">
                  {many(p.lessons.length, "lesson")}
                  {p.side ? `, ${copy.course.optional.toLowerCase()}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p>
          <Link className="quiet" href={course.href}>
            {fill(t.whole, { n: course.total })}
          </Link>
        </p>
      </section>

      {others.length ? (
        <section className="wrap band" aria-labelledby="more-h">
          <h2 id="more-h">{t.more}</h2>
          <ul className="courses">
            {others.map((p) => (
              <li key={p.slug}>
                <Sketch name={p.sketch} />
                <div>
                  <h3>
                    <Link href={p.href}>{p.title}</Link>
                  </h3>
                  <p>{p.tagline}</p>
                </div>
                <p className="fact">{p.ready === p.total ? fill(copy.library.all, { total: p.total }) : fill(copy.library.ready, { ready: p.ready, total: p.total })}</p>
              </li>
            ))}
          </ul>
          <p>
            <Link className="quiet" href="/learn">
              {t.all}
            </Link>
          </p>
        </section>
      ) : null}
      <JsonLd data={graph(courseList())} />
    </>
  );
}
