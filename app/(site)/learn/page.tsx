import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Bones, Scene } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { COURSES } from "@/lib/courses";
import { fill } from "@/lib/dig/words";
import { planOf } from "@/lib/plan";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

// Every course with something in it to read, each as a hole you can climb into: its colours top to bottom, and the
// first skeleton you'd meet.

export const metadata: Metadata = {
  title: "Every course",
  description: `Free courses on how AI and the web work: ${COURSES.map((c) => c.title).join(", ")}. Every lesson is one question, answered in plain words.`,
  alternates: { canonical: "/learn" },
};

export default function LearnPage() {
  const t = copy.library;
  return (
    <>
      <section className="sky">
        <Scene name="library" />
        <div>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </div>
      </section>
      <ol className="holes">
        {COURSES.map((c, i) => {
          const plan = planOf(c.slug);
          // each course borrows the rock of a different layer, so no two bands are the same colour
          const rock = plan.layers[Math.min(i * 2, plan.layers.length - 1)].rock;
          const first = plan.layers[0];
          return (
            <li key={c.slug} style={rockVars(rock)} className="layer">
              <Edge i={i} />
              <div className="cave">
                <div>
                  <h2>{c.title}</h2>
                  <div className="strip" aria-hidden="true">
                    {plan.layers.map((l) => (
                      <i key={l.id} style={{ "--c": l.rock.bg } as CSSProperties} />
                    ))}
                  </div>
                  <p className="why">
                    {c.tagline} {fill(t.ready, { ready: plan.ready, total: plan.total })}
                  </p>
                  <Link className="go" href={c.href}>
                    {t.go}
                  </Link>
                </div>
                <figure>
                  <Bones rock={rock} dino={first.dino} lessons={first.lessons.map((x) => x.slug)} />
                </figure>
              </div>
            </li>
          );
        })}
      </ol>
      <JsonLd
        data={graph(
          { "@type": "ItemList", name: "Courses", itemListElement: COURSES.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(c.href), name: c.title })) },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Courses", path: "/learn" },
          ]),
        )}
      />
    </>
  );
}
