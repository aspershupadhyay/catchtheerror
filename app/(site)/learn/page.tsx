import type { Metadata } from "next";
import { Scene } from "@/components/dig/Pictures";
import { Edge } from "@/components/dig/Rock";
import JsonLd from "@/components/JsonLd";
import { CourseBand, CourseRows } from "@/components/library/Course";
import copy from "@/content/dig.json";
import { FIELDS, OPEN, PLANS } from "@/lib/plan";
import { breadcrumbs, courseList, graph } from "@/lib/seo";

// Every course there is or will be, by subject. A course you can start gets a band, one that's planned gets a line.

const t = copy.library;

export const metadata: Metadata = {
  title: t.meta,
  description: `${t.lead} Ready now: ${OPEN.map((p) => p.title).join(" and ")}.`,
  alternates: { canonical: "/learn" },
};

export default function LearnPage() {
  let band = 0;
  return (
    <>
      <section className="sky">
        <Scene name="library" dinos={PLANS.map((p) => p.dino)} />
        <div>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </div>
      </section>
      <nav className="jump" aria-label={t.jump}>
        <ul>
          {FIELDS.map((f) => (
            <li key={f.slug}>
              <a href={`#${f.slug}`}>{f.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      {FIELDS.map((f, n) => {
        const [open, planned] = [f.courses.filter((c) => c.open), f.courses.filter((c) => !c.open)];
        return (
          <section key={f.slug} id={f.slug} className="subject" aria-labelledby={`${f.slug}-h`}>
            {/* the ground comes back over a course's rock the way the rock came up over it */}
            {n && FIELDS[n - 1].courses.every((c) => c.open) ? <Edge i={n + 1} /> : null}
            <h2 id={`${f.slug}-h`} className="band-h">
              {f.title}
            </h2>
            <p className="lede">{f.blurb}</p>
            {open.map((c) => (
              <CourseBand key={c.slug} plan={c} i={band++} field={false} />
            ))}
            {planned.length ? <CourseRows plans={planned} /> : null}
          </section>
        );
      })}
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
