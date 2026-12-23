import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { EMAIL } from "@/components/Legal";
import copy from "@/content/words.json";
import { TOTALS } from "@/lib/plan";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";
import { fill } from "@/lib/words";

export const metadata: Metadata = {
  title: "About: how we teach",
  description: "Who this is for, how the lessons are made, what you can expect from every one of them, and how to tell us when we got something wrong.",
  alternates: { canonical: "/about" },
};

export default function About() {
  const t = copy.about;
  return (
    <>
      <section className="wrap top">
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <section className="wrap band first" id="how" aria-labelledby="how-h">
        <h2 id="how-h">{t.vows}</h2>
        <dl className="ways">
          {t.list.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>
                <p>{fill(text, TOTALS)}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="wrap band" id="corrections" aria-labelledby="wrong-h">
        <h2 id="wrong-h">{t.mistake}</h2>
        <p className="say">{t.tell}</p>
        <p className="go-row">
          <a className="go" href={`mailto:${EMAIL}?subject=${encodeURIComponent(t.subject)}`}>
            {EMAIL}
          </a>
          <a className="quiet" href={SITE.instagram.href} target="_blank" rel="noopener noreferrer">
            {t.message}
          </a>
        </p>
        <p className="fact">{t.data}</p>
      </section>
      <JsonLd
        data={graph(
          { "@type": "AboutPage", "@id": absolute("/about#page"), url: absolute("/about"), name: "About Catch the Error", about: { "@id": absolute("/#org") } },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        )}
      />
    </>
  );
}
