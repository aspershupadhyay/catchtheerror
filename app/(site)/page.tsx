import "@/styles/kit.css";
import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { PLAY_LINKS } from "@/components/dig/links";
import { Scene, Talker } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import JsonLd from "@/components/JsonLd";
import { CourseBand, CourseRows } from "@/components/library/Course";
import Goals from "@/components/library/Goals";
import NameForm from "@/components/library/NameForm";
import { Guess } from "@/components/mdx/kit/Guess";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { LESSONS, lessonBySlug } from "@/lib/courses";
import { NAMES } from "@/lib/dig/names";
import { CORE, INK } from "@/lib/dig/strata";
import { cap, count, fill } from "@/lib/dig/words";
import { lessonPart } from "@/lib/lesson-part";
import { GOALS, OPEN, PLANNED, PLANS } from "@/lib/plan";
import { courseList, graph } from "@/lib/seo";
import { SITE } from "@/lib/site";

// The home page: what this is, the courses, where they lead, what a lesson is like, and a first one to try. Everything
// on it comes from content/: add a course or a goal there and it's here too.

const t = copy.home;

export const metadata: Metadata = {
  title: { absolute: `${t.meta} · ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const first = OPEN[0].first!;
  const sample = lessonBySlug(t.sample);
  if (!sample) throw new Error(`content/dig.json: home.sample is "${t.sample}", which isn't a lesson`);
  const played = LESSONS.filter((l) => l.play);
  return (
    <>
      <section className="sky hero">
        <Scene name="home" dinos={PLANS.map((p) => p.dino)} />
        <div>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
          <p className="go-row">
            <a className="go" href="#courses">
              {t.go}
            </a>
            <Link className="quiet" href={first.href!}>
              {t.first}
            </Link>
          </p>
        </div>
      </section>

      <section id="courses" className="shelf" aria-labelledby="courses-h">
        <h2 id="courses-h" className="band-h">
          {fill(t.open, { n: cap(count(OPEN.length)) })}
        </h2>
        {OPEN.map((p, i) => (
          <CourseBand key={p.slug} plan={p} i={i} />
        ))}
      </section>

      {PLANNED.length ? (
        <section className="soon" aria-labelledby="soon-h">
          <Edge i={2} />
          <h2 id="soon-h" className="band-h">
            {t.soon}
          </h2>
          <p className="lede">{t.soonText}</p>
          <CourseRows plans={PLANNED} field />
          <Link className="quiet" href="/learn">
            {t.all}
          </Link>
        </section>
      ) : null}

      <section className="ends" aria-labelledby="goals-h">
        <h2 id="goals-h" className="band-h">
          {t.goals}
        </h2>
        <p className="lede">{t.goalsText}</p>
        <Goals goals={GOALS} />
      </section>

      <section className="sample" aria-labelledby="how-h">
        <Edge i={1} />
        <div>
          <h2 id="how-h" className="band-h">
            {t.how}
          </h2>
          <ol>
            {t.steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p>{fill(t.howText, { title: sample.title })}</p>
          <Guess {...lessonPart<ComponentProps<typeof Guess>>(sample.slug, "Guess")} />
          <Link className="go" href={sample.href}>
            {t.whole}
          </Link>
        </div>
      </section>

      <section className="bottom first" style={rockVars({ bg: CORE, fg: INK })} aria-labelledby="try-h">
        <Edge />
        <Talker />
        <h2 id="try-h" className="band-h">
          {fill(t.try.title, { n: played.reduce((n, l) => n + l.minutes, 0) })}
        </h2>
        <p>{fill(t.try.text, { names: NAMES.length.toLocaleString("en") })}</p>
        <NameForm to={PLAY_LINKS.letters} go={t.try.go} />
      </section>
      <JsonLd data={graph(courseList())} />
    </>
  );
}
