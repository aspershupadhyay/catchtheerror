import type { Metadata } from "next";
import GlossaryList from "@/components/GlossaryList";
import JsonLd from "@/components/JsonLd";
import { lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Glossary: tech terms in plain language",
  description:
    "Tokens, DNS, idempotent, prompt injection and more: the words that get thrown around in AI and software, each defined in one plain sentence.",
  alternates: { canonical: "/glossary" },
};

export default function Glossary() {
  const rows = TERMS.map((t) => {
    const l = t.lesson ? lessonBySlug(t.lesson) : undefined;
    return { ...t, lessonHref: l?.href, lessonTitle: l?.short };
  });
  return (
    <>
      <section className="wrap pb-10 pt-12 md:pt-20">
        <p className="label">glossary · {TERMS.length} terms</p>
        <h1 className="head mt-8 max-w-[15ch] text-hero">The words, without the fog.</h1>
        <p className="mt-8 max-w-[52ch] text-lede text-ink-2">
          One plain sentence for each term, a second when it needs one, and a link to the lesson that explains it properly.
        </p>
      </section>
      <section className="wrap">
        <GlossaryList terms={rows} />
      </section>
      <JsonLd
        data={graph(
          {
            "@type": "DefinedTermSet",
            "@id": absolute("/glossary#terms"),
            name: "Catch the Error glossary",
            url: absolute("/glossary"),
            hasDefinedTerm: TERMS.map((t) => ({
              "@type": "DefinedTerm",
              name: t.term,
              ...(t.also ? { alternateName: t.also } : {}),
              description: t.def,
              url: absolute(`/glossary#${t.id}`),
              inDefinedTermSet: { "@id": absolute("/glossary#terms") },
            })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Glossary", path: "/glossary" },
          ]),
        )}
      />
    </>
  );
}
