import type { Metadata } from "next";
import { Scene } from "@/components/dig/Pictures";
import { Edge, rockVars } from "@/components/dig/Rock";
import { SlipLine } from "@/components/dig/SlipLine";
import JsonLd from "@/components/JsonLd";
import { EMAIL } from "@/components/Legal";
import copy from "@/content/dig.json";
import { rockAt } from "@/lib/dig/strata";
import { fill } from "@/lib/dig/words";
import { mainPlan } from "@/lib/plan";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About: how we teach",
  description: "You learn more from a wrong answer you fixed yourself. What you can hold every lesson to, and how to tell us when we got something wrong.",
  alternates: { canonical: "/about" },
};

export default function About() {
  const t = copy.about;
  const { ready, total } = mainPlan();
  return (
    <>
      <section className="sky far">
        <Scene name="about" />
        <div>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </div>
      </section>
      <section className="vow" id="how">
        <h2 className="band-h">{t.vows}</h2>
        <ul>
          {t.list.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{fill(text, { ready, total })}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="oops" id="corrections" style={rockVars(rockAt(4))}>
        <Edge />
        <h2 className="band-h">{t.mistake}</h2>
        <SlipLine says={t.slip} />
        <p>{t.tell}</p>
        <div>
          <a className="go" href={`mailto:${EMAIL}?subject=${encodeURIComponent(t.subject)}`}>
            {EMAIL}
          </a>
          <a href={SITE.instagram.href} target="_blank" rel="noopener noreferrer">
            {t.message}
          </a>
        </div>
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
