import type { Metadata } from "next";
import WordList from "@/components/site/WordList";
import JsonLd from "@/components/JsonLd";
import copy from "@/content/words.json";
import { lessonBySlug } from "@/lib/courses";
import { TERMS } from "@/lib/glossary";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Glossary: AI and tech words in plain English",
  description:
    "Tokens, DNS, idempotent, prompt injection and more: the words that get thrown around in AI and software, each defined in one plain sentence.",
  alternates: { canonical: "/glossary" },
};

export default function Words() {
  const words = TERMS.map((t) => {
    const l = t.lesson ? lessonBySlug(t.lesson) : undefined;
    return { ...t, to: l && { href: l.href, title: l.short } };
  });
  return (
    <>
      <section className="wrap top glossary">
        <h1>{copy.words.title}</h1>
        <p className="lead">{copy.words.lead}</p>
        <WordList words={words} />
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
