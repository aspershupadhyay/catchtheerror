import type { CSSProperties } from "react";
import { Animal, WordAnimal } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import type { Plan } from "@/lib/plan";

// A course wherever courses are listed (the home page and /learn). One you can start gets a band of its own rock with
// its animal in it; one that's still a plan gets a line. Both come straight from the course's file in content/courses.

const t = copy.library;
const SHOWN = 4;

/** How many of its lessons can be read today. */
const readyOf = (p: Plan) => fill(p.ready === p.total ? t.all : t.ready, { ready: p.ready, total: p.total });

/**
 * The parts of a course as a strip of its rock, top to bottom, with a yellow mark for every lesson that's ready. A
 * finished course has nothing to tell apart, so its strip is only the rock.
 */
export function Strip({ plan }: { plan: Plan }) {
  const marks = plan.ready < plan.total;
  return (
    <div className="strip" aria-hidden="true">
      {plan.layers.map((l) => (
        <i key={l.id} style={{ "--c": l.rock.bg } as CSSProperties}>
          {marks ? l.lessons.map((x) => (x.href ? <b key={x.title} /> : null)) : null}
        </i>
      ))}
    </div>
  );
}

export function CourseBand({ plan: p, i = 0, field = true }: { plan: Plan; i?: number; /** say which subject it’s in */ field?: boolean }) {
  const more = p.outcomes.length - SHOWN;
  return (
    <article className="layer course" style={rockVars(p.rock)} aria-labelledby={`c-${p.slug}`}>
      <Edge i={i} />
      <div className="cave">
        <div>
          {field ? <p className="turn">{p.field.title}</p> : null}
          <h3 id={`c-${p.slug}`}>{p.title}</h3>
          <p className="why">{p.tagline}</p>
          <p className="can">{t.can}</p>
          <ul className="ticks">
            {p.outcomes.slice(0, SHOWN).map((o) => (
              <li key={o}>{o}</li>
            ))}
            {more > 0 ? <li className="more">{fill(t.more, { n: more })}</li> : null}
          </ul>
          <p className="go-row">
            <Link className="go" href={p.href}>
              {t.go}
              <span className="sr-only">: {p.title}</span>
            </Link>
            {p.first?.href ? (
              <Link className="quiet" href={p.first.href}>
                {t.lesson}
                <span className="sr-only">: {p.title}</span>
              </Link>
            ) : null}
          </p>
        </div>
        <figure>
          <Animal name={p.dino} />
          <Strip plan={p} />
          <figcaption>{readyOf(p)}</figcaption>
        </figure>
      </div>
    </article>
  );
}

export function CourseRows({ plans, field = false }: { plans: readonly Plan[]; /** say which subject each is in */ field?: boolean }) {
  return (
    <ul className="rows">
      {plans.map((p) => (
        <li key={p.slug}>
          <WordAnimal word={p.dino} />
          <div>
            {field ? <p className="turn">{p.field.title}</p> : null}
            <h3>
              <Link href={p.href}>{p.title}</Link>
            </h3>
            <p>{p.tagline}</p>
          </div>
          <p className="n">{p.open ? readyOf(p) : fill(t.planned, { total: p.total })}</p>
        </li>
      ))}
    </ul>
  );
}
