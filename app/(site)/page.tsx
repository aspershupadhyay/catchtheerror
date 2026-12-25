import { preload } from "react-dom";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Sketch from "@/components/Sketch";
import { BuildFirst, Builds } from "@/components/site/Builds";
import Go from "@/components/site/Go";
import NextWord from "@/components/site/NextWord";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { mainField, mainPlan, OPEN, progressOf, stopsOf } from "@/lib/plan";
import { courseList, graph } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { fill } from "@/lib/words";

// The home page: what we teach, shown working, and the courses in the order to take them. All of it comes from content/:
// add a course there and it's here too.

const t = copy.home;

export const metadata: Metadata = {
  title: { absolute: `${t.meta} · ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  // the drawing on the first screen is written in this, and a late font would move it
  preload("/fonts/excalifont-v1.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  const field = mainField();
  const others = OPEN.filter((p) => p.field.slug !== field.slug);
  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>{t.title}</h1>
          <p className="lead">{fill(t.lead, { n: field.ready })}</p>
          <Go lessons={stopsOf(mainPlan())} />
          <BuildFirst />
        </div>
        <NextWord />
      </section>

      <Builds />

      <section className="wrap band" aria-labelledby="parts-h">
        <h2 id="parts-h">{t.parts}</h2>
        <ol className="chapters">
          {field.courses.map((p) => (
            <li key={p.slug}>
              <Sketch name={p.sketch} />
              <div>
                <h3>
                  <Link href={p.href}>{p.title}</Link>
                </h3>
                <p>{p.tagline}</p>
                <p className="fact">{progressOf(p)}</p>
              </div>
            </li>
          ))}
        </ol>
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
                <p className="fact">{progressOf(p)}</p>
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
