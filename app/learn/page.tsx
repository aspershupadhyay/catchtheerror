import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { LESSONS } from "@/lib/lessons";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Learn: lessons that start at the mistake",
  description:
    "Free, short lessons on AI and software. Each one is built around the mistake most people make: tokens, benchmarks, AI agents, prompt injection.",
  alternates: { canonical: "/learn" },
};

const HOW = [
  ["start at the mistake", "Every lesson opens with the thing most people get wrong, and why it's so easy to get wrong."],
  ["try it", "Calculators and code you can run. You'll feel the idea before you memorise it."],
  ["check yourself", "One question at the end. If you can answer it, you've got it. If not, the explanation tells you why."],
];

export default function Learn() {
  return (
    <>
      <section className="page-head surface-paper" data-hud="learn">
        <div className="container">
          <p className="eyebrow mono">learn / {LESSONS.length} lessons · free</p>
          <h1 className="page-title">
            Learn by
            <br />
            the <em>error</em>.
          </h1>
          <p className="page-lede">
            The fastest way to understand a technology is to understand how it fails. Each lesson takes one common
            mistake, shows you why it happens, and leaves you with the fix.
          </p>
        </div>
      </section>

      <section className="section surface-paper course" aria-label="Lessons" style={{ paddingTop: 0 }}>
        <div className="container">
          <ol className="course-list">
            {LESSONS.map((l, k) => (
              <li key={l.slug} className="reveal">
                <Link href={`/learn/${l.slug}`} className="course-card">
                  <span className="course-n mono">{String(k + 1).padStart(2, "0")}</span>
                  <span className="course-body">
                    <span className="course-meta mono">
                      {l.minutes} min · {l.level}
                    </span>
                    <span className="course-title">{l.title}</span>
                    <span className="course-desc">{l.description}</span>
                    <span className="course-mistake">
                      <span className="mono">common error</span>
                      <s>{l.mistake}</s>
                    </span>
                  </span>
                  <span className="course-go">
                    Start <Icon name="arrow" size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section surface-ink how" data-surface="dark" data-hud="how lessons work" aria-labelledby="how-h">
        <div className="container">
          <h2 id="how-h" className="section-title how-title">
            How a lesson <em>works</em>.
          </h2>
          <ol className="how-list">
            {HOW.map(([t, b], i) => (
              <li key={t}>
                <span className="mono how-n">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <JsonLd
        data={graph(
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
          ]),
          {
            "@type": "ItemList",
            name: `${SITE.name} lessons`,
            itemListElement: LESSONS.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`/learn/${l.slug}`), name: l.title })),
          },
        )}
      />
    </>
  );
}
