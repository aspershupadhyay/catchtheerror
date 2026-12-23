import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Sketch from "@/components/Sketch";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { GOALS, OPEN, PLANNED, type Plan } from "@/lib/plan";
import { breadcrumbs, courseList, graph } from "@/lib/seo";
import { fill } from "@/lib/words";

// Every course there is or will be: the ones you can start, the ones that are a plan, and which to take for what.

const t = copy.library;

export const metadata: Metadata = {
  title: t.meta,
  description: `${t.lead} Ready now: ${OPEN.map((p) => p.title).join(" and ")}.`,
  alternates: { canonical: "/learn" },
};

const Rows = ({ plans }: { plans: readonly Plan[] }) => (
  <ul className="courses">
    {plans.map((p) => (
      <li key={p.slug} id={p.slug}>
        <Sketch name={p.sketch} />
        <div>
          <h3>
            <Link href={p.href}>{p.title}</Link>
          </h3>
          <p>{p.tagline}</p>
        </div>
        <p className="fact">{!p.open ? fill(t.plan, { total: p.total }) : p.ready === p.total ? fill(t.all, { total: p.total }) : fill(t.ready, { ready: p.ready, total: p.total })}</p>
      </li>
    ))}
  </ul>
);

export default function LearnPage() {
  return (
    <>
      <section className="wrap top">
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <section className="wrap band first" aria-labelledby="open-h">
        <h2 id="open-h">{t.open}</h2>
        <Rows plans={OPEN} />
      </section>
      {PLANNED.length ? (
        <section className="wrap band" aria-labelledby="planned-h">
          <h2 id="planned-h">{t.planned}</h2>
          <Rows plans={PLANNED} />
        </section>
      ) : null}
      {GOALS.length ? (
        <section className="wrap band" aria-labelledby="goals-h">
          <h2 id="goals-h">{t.goals}</h2>
          <dl className="ways">
            {GOALS.map((g) => (
              <div key={g.slug}>
                <dt>{g.title}</dt>
                <dd>
                  <p>{g.text}</p>
                  <ol>
                    {g.courses.map((c) => (
                      <li key={c.slug}>
                        <Link href={c.href}>{c.title}</Link>
                      </li>
                    ))}
                  </ol>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <JsonLd
        data={graph(
          courseList(),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
          ]),
        )}
      />
    </>
  );
}
